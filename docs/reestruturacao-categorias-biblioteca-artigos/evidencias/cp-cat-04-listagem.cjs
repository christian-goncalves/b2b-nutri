const {chromium}=require('/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const evidence=path.resolve('docs/reestruturacao-categorias-biblioteca-artigos/evidencias');
const inventory=JSON.parse(fs.readFileSync(path.join(evidence,'cp-cat-01-acervo.json'),'utf8'));
const base='http://localhost:3100';
const mag='interpretacao-do-magnesio-serico-na-avaliacao-clinica';
const probiotic='probioticos-e-prebioticos-como-avaliar-o-uso-na-pratica-nutricional';
const results={base,widths:[390,768,1440],scenarios:[],keyboard:[],sorting:[],errors:[]};
const collator=new Intl.Collator('pt-BR',{sensitivity:'base'});
const categories=[['comportamento-alimentar','Comportamento alimentar'],['nutrientes-e-metabolismo','Nutrientes e metabolismo'],['suplementacao-nutricional','Suplementação nutricional'],['pratica-e-raciocinio-clinico','Prática e raciocínio clínico'],['nutricao-e-condicoes-de-saude','Nutrição e condições de saúde'],['gestao-e-desenvolvimento-profissional','Gestão e desenvolvimento profissional']];
async function slugs(page){return page.locator('.library-article-card h2 a').evaluateAll(as=>as.map(a=>a.getAttribute('href').split('/').pop()));}
async function count(page,n){await page.waitForFunction(n=>document.querySelectorAll('.library-article-card').length===n,n);assert.equal(await page.locator('.library-article-browser [role="status"]').innerText(),`${n} ${n===1?'artigo':'artigos'}`);}
async function noOverflow(page){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
async function focus(page){const m=await page.evaluate(()=>{const el=document.activeElement,s=getComputedStyle(el);return{label:el.labels?.[0]?.textContent||el.textContent,outline:s.outlineStyle,shadow:s.boxShadow}});assert.ok(m.outline!=='none'||m.shadow!=='none');return m;}
(async()=>{const browser=await chromium.launch({executablePath:'/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});try{
const context=await browser.newContext();const page=await context.newPage();page.on('pageerror',e=>results.errors.push(e.message));
for(const width of results.widths){await page.setViewportSize({width,height:914});
  await page.goto(base+'/biblioteca',{waitUntil:'networkidle'});
  assert.equal(await page.locator('.library-category-card').count(),6);
  await page.getByRole('link',{name:'Visualizar todos os artigos',exact:true}).click();await page.waitForURL(base+'/biblioteca/artigos');
  const search=page.getByLabel('Buscar artigos',{exact:true}),category=page.getByLabel('Categoria',{exact:true}),sub=page.getByLabel('Subcategoria',{exact:true}),sort=page.getByLabel('Ordenar por',{exact:true}),reset=page.getByRole('button',{name:'Limpar filtros',exact:true});
  await count(page,8);assert.equal(await sort.inputValue(),'recent');assert.equal(await sub.isDisabled(),true);assert.equal(await category.locator('option').count(),7);
  const status=page.locator('.library-article-browser [role="status"]');
  assert.equal(await status.getAttribute('aria-live'),'polite');assert.equal(await status.getAttribute('aria-atomic'),'true');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'http://localhost:3000/biblioteca/artigos');assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
  await noOverflow(page);await page.screenshot({path:path.join(evidence,`cp-cat-04-listagem-${width}.png`)});
  const cards=await page.locator('.library-article-card').evaluateAll(cs=>cs.map(c=>({slug:c.querySelector('h2 a').getAttribute('href').split('/').pop(),title:c.querySelector('h2 a').textContent,category:c.querySelector('.card__eyebrow').textContent})));
  assert.deepEqual(new Set(cards.map(c=>c.slug)),new Set(inventory.map(a=>a.slug)));
  const titleOrder=[...cards].sort((a,b)=>collator.compare(a.title,b.title)||collator.compare(a.slug,b.slug)).map(a=>a.slug);
  const dateOrder=[...cards].sort((a,b)=>inventory.find(i=>i.slug===b.slug).publishedAt.localeCompare(inventory.find(i=>i.slug===a.slug).publishedAt)||collator.compare(a.title,b.title)||collator.compare(a.slug,b.slug)).map(a=>a.slug);
  const categoryOrder=[...cards].sort((a,b)=>collator.compare(a.category,b.category)||collator.compare(a.title,b.title)||collator.compare(a.slug,b.slug)).map(a=>a.slug);
  assert.deepEqual(await slugs(page),dateOrder);
  for(const [value,expected] of [['title',titleOrder],['category',categoryOrder],['recent',dateOrder]]){await sort.selectOption(value);await page.waitForFunction(expected=>JSON.stringify([...document.querySelectorAll('.library-article-card h2 a')].map(a=>a.getAttribute('href').split('/').pop()))===JSON.stringify(expected),expected);results.sorting.push({width,sort:value,slugs:await slugs(page)});}
  for(const query of ['magnesio','MAGNÉSIO','  magnésio  ','estoques corporais']){await search.fill(query);await count(page,1);assert.deepEqual(await slugs(page),[mag]);results.scenarios.push({width,query,count:1});}
  await search.fill('microbiota');await count(page,1);assert.deepEqual(await slugs(page),[probiotic]);assert.doesNotMatch(await page.locator('.library-article-card h2').innerText(),/microbiota/i);assert.doesNotMatch(await page.locator('.library-article-card .card__desc').innerText(),/microbiota/i);results.scenarios.push({width,query:'microbiota',tagOnly:true,count:1});
  await search.fill('prebioticos microbiota');await count(page,1);assert.deepEqual(await slugs(page),[probiotic]);
  await search.fill('magnesio creatina');await count(page,0);assert.match(await page.locator('.empty-state').innerText(),/Nenhum artigo encontrado/);
  await reset.click();await count(page,8);
  await category.selectOption('nutrientes-e-metabolismo');await count(page,2);assert.deepEqual(await sub.locator('option').evaluateAll(os=>os.map(o=>o.value)),['','vitaminas','minerais']);
  await sub.selectOption('minerais');await count(page,1);assert.deepEqual(await slugs(page),[mag]);
  await search.fill('creatina');await count(page,0);assert.equal(await category.inputValue(),'nutrientes-e-metabolismo');assert.equal(await sub.inputValue(),'minerais');await noOverflow(page);await page.screenshot({path:path.join(evidence,`cp-cat-04-sem-resultados-${width}.png`)});results.scenarios.push({width,query:'creatina',category:'nutrientes-e-metabolismo',subcategory:'minerais',count:0,noLeak:true});
  await category.selectOption('comportamento-alimentar');assert.equal(await sub.inputValue(),'');assert.equal(await sub.locator('option[value="minerais"]').count(),0);assert.equal(await search.inputValue(),'creatina');await count(page,0);
  await search.fill('');await count(page,2);
  await category.selectOption('');await count(page,8);assert.equal(await sub.isDisabled(),true);
  for(const [id,label] of categories){await category.selectOption(id);const expected=inventory.filter(a=>a.category===id).length;await count(page,expected);assert.deepEqual(new Set(await slugs(page)),new Set(inventory.filter(a=>a.category===id).map(a=>a.slug)));if(!expected){assert.equal(await sub.isDisabled(),true);assert.match(await page.locator('.empty-state').innerText(),/Nenhum artigo encontrado/);}await noOverflow(page);results.scenarios.push({width,category:id,label,count:expected});}
  await sort.selectOption('title');await search.fill('magnesio');await reset.click();await count(page,8);assert.equal(await search.inputValue(),'');assert.equal(await category.inputValue(),'');assert.equal(await sub.inputValue(),'');assert.equal(await sub.isDisabled(),true);assert.equal(await sort.inputValue(),'recent');assert.deepEqual(await slugs(page),dateOrder);
  await search.focus();await page.keyboard.type('magnesio');await count(page,1);const focuses=[await focus(page)];
  await page.keyboard.press('Tab');assert.equal(await category.evaluate(e=>e===document.activeElement),true);await page.keyboard.press('Home');await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');assert.equal(await category.inputValue(),'nutrientes-e-metabolismo');focuses.push(await focus(page));
  await page.keyboard.press('Tab');assert.equal(await sub.evaluate(e=>e===document.activeElement),true);await page.keyboard.press('Home');await page.keyboard.press('End');assert.equal(await sub.inputValue(),'minerais');focuses.push(await focus(page));
  await page.keyboard.press('Tab');assert.equal(await sort.evaluate(e=>e===document.activeElement),true);await page.keyboard.press('End');assert.equal(await sort.inputValue(),'category');focuses.push(await focus(page));
  await page.keyboard.press('Tab');assert.equal(await reset.evaluate(e=>e===document.activeElement),true);focuses.push(await focus(page));await page.screenshot({path:path.join(evidence,`cp-cat-04-teclado-${width}.png`)});await page.keyboard.press('Space');await count(page,8);assert.equal(await sort.inputValue(),'recent');assert.equal(await category.inputValue(),'');assert.equal(await search.inputValue(),'');await noOverflow(page);results.keyboard.push({width,focuses,clearRestoredAll:true});
  const first=page.locator('.library-article-card h2 a').first();await first.focus();await page.keyboard.press('Enter');await page.waitForURL(base+'/biblioteca/artigos/'+probiotic);assert.match(await page.locator('main h1').innerText(),/Probióticos/);assert.doesNotMatch(await page.locator('.scientific-article__body').innerText(),/export const editorial|subcategories|Ferritina e ferro: interpretação na prática clínica/);await noOverflow(page);await page.goBack({waitUntil:'networkidle'});await count(page,8);
  await page.getByRole('link',{name:'Biblioteca',exact:true}).first().click();await page.locator('.library-category-card h2 a').filter({hasText:'Nutrientes e metabolismo'}).click();assert.equal(await page.getByLabel('Buscar artigos',{exact:true}).count(),0);assert.equal(await page.getByLabel('Categoria',{exact:true}).count(),0);await page.getByLabel('Subcategoria',{exact:true}).selectOption('minerais');await count(page,1);assert.deepEqual(await slugs(page),[mag]);await page.getByRole('button',{name:'Limpar filtro',exact:true}).click();await count(page,2);
}
const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:914}});const ssr=await nojs.newPage();const response=await ssr.goto(base+'/biblioteca/artigos');assert.equal(response.status(),200);assert.equal(await ssr.locator('.library-article-card').count(),8);const initial=await slugs(ssr);assert.equal(initial[0],probiotic);assert.equal(initial.at(-1),'vitamina-b1-sinais-deficiencia-fatores-risco');results.ssr={route:'/biblioteca/artigos',width:390,javascript:false,status:200,count:8,first:initial[0],last:initial.at(-1)};
assert.deepEqual(results.errors,[]);fs.writeFileSync(path.join(evidence,'cp-cat-04-listagem.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify({scenarios:results.scenarios.length,sorting:results.sorting.length,keyboard:results.keyboard.length,ssr:results.ssr,errors:results.errors},null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
