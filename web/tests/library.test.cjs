const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { pathToFileURL } = require('node:url');
const { renderToStaticMarkup } = require('react-dom/server');
const React = require('react');

const build = process.env.LIBRARY_TEST_BUILD;
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(build, request.slice(2)) : request, ...args);
};
// Static images are a Next.js build concern; tests load only the local catalog data.
require.extensions['.png'] = (module, filename) => { module.exports = { src: filename, width: 1200, height: 900 }; };
let articles, books, taxonomy, validate, sitemap, browser;
const loadedMarkdown = new Map();
before(async () => {
  const { evaluateSync } = await import(pathToFileURL(require.resolve('@mdx-js/mdx')).href);
  const runtime = require('react/jsx-runtime');
  require.extensions['.md'] = (module, filename) => {
    module.exports = evaluateSync(fs.readFileSync(filename, 'utf8'), { ...runtime, format: 'mdx' });
    loadedMarkdown.set(filename, module.exports);
  };
  taxonomy = require(path.join(build, 'data/content-taxonomy.js')).contentTaxonomy;
  validate = require(path.join(build, 'lib/content-classification.js')).validateContentClassification;
  books = require(path.join(build, 'data/home-books.js'));
  articles = require(path.join(build, 'data/library/articles.js'));
  sitemap = require(path.join(build, 'app/sitemap.js')).default;
  browser = require(path.join(build, 'lib/library-browser.js'));
});

const expectedSlugs = [
  'vitamina-b1-sinais-deficiencia-fatores-risco',
  'como-transformar-queixa-alimentar-em-perguntas-investigacao-clinica',
  'creatina-quando-considerar-suplementacao',
  'investigar-o-que-acontece-depois-de-comer',
  'interpretacao-do-magnesio-serico-na-avaliacao-clinica',
  'como-priorizar-a-conduta-nutricional-quando-ha-varias-necessidades',
  'como-usar-respostas-de-pre-atendimento-para-preparar-a-consulta',
  'probioticos-e-prebioticos-como-avaliar-o-uso-na-pratica-nutricional',
];

test('valida todas as classificações oficiais, incluindo mais de uma subcategoria', () => {
  for (const category of taxonomy) {
    assert.doesNotThrow(() => validate({ category: category.id, subcategories: category.subcategories.map(({ id }) => id) }));
  }
});
for (const [name, value] of [
  ['categoria desconhecida', { category: 'micronutrientes', subcategories: ['vitaminas'] }],
  ['subcategoria de outro pai', { category: 'nutrientes-e-metabolismo', subcategories: ['pre-atendimento'] }],
  ['lista vazia', { category: 'nutrientes-e-metabolismo', subcategories: [] }],
  ['item repetido', { category: 'nutrientes-e-metabolismo', subcategories: ['vitaminas', 'vitaminas'] }],
  ['subcategoria inexistente', { category: 'nutrientes-e-metabolismo', subcategories: ['inventada'] }],
  ['metadados ausentes', undefined],
  ['lista inválida', { category: 'nutrientes-e-metabolismo', subcategories: 'vitaminas' }],
]) test(`rejeita ${name}`, () => assert.throws(() => validate(value)));

test('catálogo e biblioteca preservam a ordem oficial e incluem as categorias vazias', () => {
  const categories = require(path.join(build, 'data/library/categories.js')).libraryCategories;
  assert.equal(categories.length, 6);
  assert.equal(new Set(taxonomy.flatMap(({ subcategories }) => subcategories.map(({ id }) => id))).size, 30);
  assert.deepEqual(books.ebookCategories, taxonomy.map(({ id }) => id));
  assert.deepEqual(categories.map(({ slug, title }) => [slug, title]), taxonomy.map(({ id, name }) => [id, name]));
  for (const { id } of taxonomy.slice(-2)) {
    assert.equal(books.ebooks.filter((book) => book.category === id).length, 0);
    assert.deepEqual(articles.getArticlesForCategory(id), []);
  }
  for (const state of ['pendentes', 'publicados']) {
    for (const { id } of taxonomy) assert.ok(fs.statSync(path.resolve(root, '../editorial', state, id)).isDirectory());
  }
});

test('os sete e-books têm classificação válida e Vitaminas mantém slug e amostra', () => {
  assert.equal(books.ebooks.length, 7);
  for (const book of books.homeBooks) validate(book);
  const vitamins = books.ebooks.find(({ slug }) => slug === 'guia-visual-das-vitaminas');
  assert.equal(vitamins.title, 'Vitaminas');
  assert.equal(vitamins.heroTitle, 'Vitaminas');
  assert.deepEqual(vitamins.samplePdf, { path: '/samples/guia-visual-das-vitaminas.pdf', authorized: true });
});

test('o cadastro preserva os oito slugs originais e vínculos com e-books existentes', () => {
  const approved = articles.getApprovedArticles();
  for (const slug of expectedSlugs) assert.ok(approved.some((article) => article.slug === slug));
  assert.equal(new Set(approved.map(({ slug }) => slug)).size, approved.length);
  assert.equal(loadedMarkdown.size, approved.length);
  for (const article of approved) {
    validate({ category: article.primaryCategory, subcategories: article.subcategories });
    assert.ok(books.ebooks.some(({ slug }) => slug === article.primaryProductSlug));
    assert.equal(article.editorialStatus, 'approved');
  }
  assert.equal(articles.getApprovedArticle('library-article-fake'), undefined);
  assert.equal(articles.getApprovedArticle('artigo-pendente'), undefined);
});

test('o cadastro recusa classificação inválida antes de listar artigos', () => {
  const article = articles.getApprovedArticles()[0];
  const original = article.subcategories;
  try {
    article.subcategories = ['pre-atendimento'];
    assert.throws(() => articles.getApprovedArticles(), /Subcategoria inválida/);
  } finally { article.subcategories = original; }
});

test('cada Markdown exporta a classificação da sua pasta sem exibir o export no corpo', () => {
  for (const [filename, module] of loadedMarkdown) {
    validate(module.editorial);
    assert.equal(path.basename(path.dirname(filename)), module.editorial.category);
    const html = renderToStaticMarkup(React.createElement(module.default));
    assert.match(html, /<h1>/);
    assert.match(html, /Referências/);
    assert.doesNotMatch(html, /export const editorial|subcategories|category:/);
  }
});

test('a classificação pode diferir da categoria do e-book principal sem perder o vínculo', () => {
  const article = articles.getApprovedArticles()[0];
  const original = { primaryCategory: article.primaryCategory, subcategories: article.subcategories };
  try {
    article.primaryCategory = 'comportamento-alimentar';
    article.subcategories = ['aplicacao-clinica'];
    assert.ok(articles.getArticlesForCategory('comportamento-alimentar').includes(article));
    assert.equal(article.primaryProductSlug, 'guia-visual-das-vitaminas');
  } finally { Object.assign(article, original); }
});

test('sitemap local vazio e sitemap de produção simulado contêm somente rotas aprovadas', () => {
  const previous = process.env.VERCEL_ENV;
  try {
    delete process.env.VERCEL_ENV;
    assert.deepEqual(sitemap(), []);
    process.env.VERCEL_ENV = 'production';
    const rows = sitemap();
    const urls = rows.map(({ url }) => url);
    assert.equal(urls.length, 4 + books.ebooks.length + taxonomy.length + articles.getApprovedArticles().length);
    for (const { id } of taxonomy) assert.ok(urls.includes(`https://b2bnutris.com/biblioteca/${id}`));
    for (const slug of expectedSlugs) assert.ok(urls.includes(`https://b2bnutris.com/biblioteca/artigos/${slug}`));
    assert.equal(urls.some((url) => /\/biblioteca\/(micronutrientes|suplementacao|pratica-clinica)$|fixture|pendente|fake/.test(url)), false);
    assert.equal(urls.includes('https://b2bnutris.com/biblioteca/artigos'), true);
  } finally {
    if (previous === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previous;
  }
});

function presentation(overrides = {}) {
  return {
    id: 'cenario', slug: 'cenario', title: 'Água', summary: 'Janela de investigação clínica',
    primaryCategory: 'nutrientes-e-metabolismo', subcategories: ['minerais'], tags: ['termoexclusivo'],
    publishedAt: '2026-11-10', updatedAt: '2026-11-29', ...overrides,
  };
}

test('a projeção serializável exclui MDX e referências de execução sem alterar o cadastro', () => {
  for (const article of articles.getApprovedArticles()) {
    const row = browser.getArticlePresentation(article);
    assert.deepEqual(Object.keys(row).sort(), ['id','slug','title','summary','primaryCategory','subcategories','tags','publishedAt','updatedAt'].sort());
    assert.deepEqual(JSON.parse(JSON.stringify(row)), row);
    assert.notEqual(row.subcategories, article.subcategories);
    assert.notEqual(row.tags, article.tags);
    assert.equal(row.publishedAt, article.publishedAt);
  }
});

test('busca ignora caixa, acentos e espaços externos no acervo aprovado', () => {
  const rows = articles.getApprovedArticles().map(browser.getArticlePresentation);
  const filters = browser.createLibraryFilters();
  for (const query of ['magnesio','MAGNÉSIO','  magnésio  ']) {
    assert.deepEqual(browser.browseLibraryArticles(rows,{...filters,query}).map(a=>a.slug), ['interpretacao-do-magnesio-serico-na-avaliacao-clinica']);
  }
  assert.deepEqual(browser.browseLibraryArticles(rows,{...filters,query:'magnesio creatina'}), []);
});

test('busca em título, resumo e tags exige todos os termos no mesmo artigo', () => {
  const row = presentation();
  const filters = browser.createLibraryFilters();
  for (const query of ['agua', 'janela', 'termoexclusivo', ' ÁGUA  janela   TERMOEXCLUSIVO ']) {
    assert.equal(browser.browseLibraryArticles([row],{...filters,query}).length,1);
  }
  assert.deepEqual(browser.browseLibraryArticles([row],{...filters,query:'janela ausente'}),[]);
  assert.equal(browser.browseLibraryArticles([row],{...filters,query:'   '}).length,1);
});

test('busca, categoria e subcategoria combinam por interseção sem escapar do recorte fixo', () => {
  const rows = articles.getApprovedArticles().map(browser.getArticlePresentation);
  const filters = {...browser.createLibraryFilters(), category:'nutrientes-e-metabolismo',subcategory:'minerais',query:'creatina'};
  assert.deepEqual(browser.browseLibraryArticles(rows,filters),[]);
  const result=browser.browseLibraryArticles(rows,{...filters,query:'',category:'suplementacao-nutricional'},'nutrientes-e-metabolismo');
  assert.deepEqual(result.map(a=>a.slug),['interpretacao-do-magnesio-serico-na-avaliacao-clinica']);
  assert.deepEqual(browser.browseLibraryArticles(rows,{...filters,query:'',subcategory:'aplicacao-clinica'},'nutrientes-e-metabolismo'),[]);
});

test('troca de categoria limpa somente a subcategoria incompatível e preserva busca e ordem', () => {
  const filters={...browser.createLibraryFilters(),category:'nutrientes-e-metabolismo',subcategory:'minerais',query:'magnesio',sort:'title'};
  assert.equal(browser.changeLibraryCategory(filters,'nutrientes-e-metabolismo').subcategory,'minerais');
  const changed=browser.changeLibraryCategory(filters,'comportamento-alimentar');
  assert.deepEqual(changed,{...filters,category:'comportamento-alimentar',subcategory:''});
  assert.equal(browser.changeLibraryCategory(filters,'').subcategory,'');
  assert.equal(filters.subcategory,'minerais');
  assert.deepEqual(browser.createLibraryFilters(),{query:'',category:'',subcategory:'',sort:'recent'});
  assert.deepEqual(browser.createLibraryFilters('nutrientes-e-metabolismo'),{query:'',category:'nutrientes-e-metabolismo',subcategory:'',sort:'recent'});
});

test('opções de subcategoria dependem do pai e do acervo, sem opções sem categoria ou nos temas vazios', () => {
  const rows=articles.getApprovedArticles().map(browser.getArticlePresentation);
  assert.deepEqual(browser.getAvailableArticleSubcategories(rows,''),[]);
  assert.deepEqual(browser.getAvailableArticleSubcategories(rows,'nutrientes-e-metabolismo').map(s=>s.id),['vitaminas','minerais']);
  for(const category of taxonomy.slice(-2)) {
    assert.deepEqual(browser.getAvailableArticleSubcategories(rows,category.id),[]);
    assert.deepEqual(browser.browseLibraryArticles(rows,{...browser.createLibraryFilters(),category:category.id}),[]);
  }
});

test('mais recentes usa publicação com desempate por título e slug sem mutar os dados', () => {
  const rows=Object.freeze([
    presentation({slug:'agua-z',updatedAt:'2026-12-25'}),
    presentation({slug:'omega',title:'Ômega',publishedAt:'2026-11-11',primaryCategory:'pratica-e-raciocinio-clinico',subcategories:['anamnese']}),
    presentation({slug:'agua-a',updatedAt:'2026-01-01'}),
    presentation({slug:'banana',title:'Banana',publishedAt:'2026-11-12',primaryCategory:'comportamento-alimentar',subcategories:['aplicacao-clinica']}),
  ]);
  const before=JSON.stringify(rows);
  assert.deepEqual(browser.browseLibraryArticles(rows,browser.createLibraryFilters()).map(a=>a.slug),['banana','omega','agua-a','agua-z']);
  assert.deepEqual(browser.browseLibraryArticles(rows,{...browser.createLibraryFilters(),sort:'title'}).map(a=>a.slug),['agua-a','agua-z','banana','omega']);
  assert.deepEqual(browser.browseLibraryArticles(rows,{...browser.createLibraryFilters(),sort:'category'}).map(a=>a.slug),['banana','agua-a','agua-z','omega']);
  assert.equal(JSON.stringify(rows),before);
});

test('empates de publicação ordenam títulos com acentos e coleções vazias são válidas', () => {
  const rows=[presentation({slug:'omega',title:'Ômega'}),presentation({slug:'banana',title:'Banana'}),presentation({slug:'agua',title:'Água'})];
  assert.deepEqual(browser.browseLibraryArticles(rows,browser.createLibraryFilters()).map(a=>a.slug),['agua','banana','omega']);
  for(const sort of ['recent','title','category']) assert.deepEqual(browser.browseLibraryArticles([],{...browser.createLibraryFilters(),sort}),[]);
});

test('artigo com múltiplas subcategorias aparece em cada filtro do seu tema sem duplicação', () => {
  const row=presentation({subcategories:['vitaminas','minerais']});
  const category='nutrientes-e-metabolismo';
  assert.deepEqual(browser.getAvailableArticleSubcategories([row],category).map(s=>s.id),['vitaminas','minerais']);
  for(const subcategory of ['vitaminas','minerais']) {
    assert.deepEqual(browser.browseLibraryArticles([row],{...browser.createLibraryFilters(category),subcategory},category),[row]);
  }
  assert.deepEqual(browser.browseLibraryArticles([row],browser.createLibraryFilters('comportamento-alimentar'),'comportamento-alimentar'),[]);
});
