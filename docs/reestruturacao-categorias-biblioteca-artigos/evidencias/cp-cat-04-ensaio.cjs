// Run from the repository root. All article copies and compiled modules stay in /tmp.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const root = process.cwd();
const web = path.join(root, 'web');
const evidence = path.join(root, 'docs/reestruturacao-categorias-biblioteca-artigos/evidencias');
const req = createRequire(path.join(web, 'package.json'));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-cat-04-'));
const hash = value => createHash('sha256').update(value).digest('hex');
const result = { temporaryRoot: temp, parser: '@mdx-js/mdx evaluateSync, format mdx', invalid: [], products: [], moves: [], batch: [] };
(async () => {
  const Module = require('node:module');
  const originalResolve = Module._resolveFilename;
  try {
    const out = path.join(temp, 'compiled');
    const config = path.join(temp, 'tsconfig.json');
    fs.writeFileSync(config, JSON.stringify({ compilerOptions: {
      target: 'ES2022', module: 'commonjs', moduleResolution: 'node', lib: ['ES2022','DOM'],
      esModuleInterop: true, skipLibCheck: true, strict: true, types: ['node'],
      typeRoots: [path.join(web, 'node_modules/@types')], baseUrl: web, paths: {'@/*':['./*']},
      rootDir: root, outDir: out,
    }, files: ['data/content-taxonomy.ts','lib/content-classification.ts','data/home-books.ts',
      'data/library/articles.ts','app/sitemap.ts','lib/seo.ts','types/mdx.d.ts','next-env.d.ts'].map(p => path.join(web,p)) }));
    execFileSync(process.execPath, [req.resolve('typescript/bin/tsc'), '-p', config], {stdio:'inherit'});
    fs.symlinkSync(path.join(web,'public'),path.join(out,'web/public'),'dir');
    fs.symlinkSync(path.join(root,'editorial'),path.join(out,'editorial'),'dir');
    Module._resolveFilename = function(request,...args) {
      return originalResolve.call(this,request.startsWith('@/') ? path.join(out,'web',request.slice(2)) : request,...args);
    };
    const {evaluateSync} = await import(pathToFileURL(req.resolve('@mdx-js/mdx')).href);
    const runtime = req('react/jsx-runtime');
    require.extensions['.png'] = (m,f) => {m.exports={src:f,width:1200,height:900};};
    const parse = text => evaluateSync(text,{...runtime,format:'mdx'});
    require.extensions['.md'] = (m,f) => {m.exports=parse(fs.readFileSync(f,'utf8'));};
    const {contentTaxonomy:taxonomy} = require(path.join(out,'web/data/content-taxonomy.js'));
    const {validateContentClassification:validate} = require(path.join(out,'web/lib/content-classification.js'));
    const books = require(path.join(out,'web/data/home-books.js'));
    const registry = require(path.join(out,'web/data/library/articles.js'));
    const inventory = JSON.parse(fs.readFileSync(path.join(evidence,'cp-cat-01-acervo.json')));
    const source = path.join(root,inventory[0].after);
    const original = fs.readFileSync(source);
    const text = original.toString();
    const metadata = parse(text).editorial;
    const body = text.replace(/^export const editorial = \{[\s\S]*?\};\r?\n\r?\n/,'');
    assert.match(body,/^# /);
    function classify(filename) {
      const editorial = parse(fs.readFileSync(filename,'utf8')).editorial;
      validate(editorial);
      assert.equal(path.basename(path.dirname(filename)),editorial.category,'Pasta diverge do export');
      return editorial;
    }
    const sandbox = path.join(temp,'editorial');
    for(const state of ['pendentes','publicados']) for(const {id} of taxonomy) fs.mkdirSync(path.join(sandbox,state,id),{recursive:true});
    const pending = path.join(sandbox,'pendentes',metadata.category,inventory[0].slug+'.md');
    fs.copyFileSync(source,pending);
    assert.deepEqual(classify(pending),metadata);
    const React = req('react');
    const html = req('react-dom/server').renderToStaticMarkup(React.createElement(parse(text).default));
    assert.doesNotMatch(html,/export const editorial|subcategories/);
    result.original={path:inventory[0].after,sha256:hash(original),id:inventory[0].id,slug:inventory[0].slug,bodySha256:hash(body)};
    const variants = [
      ['export ausente',undefined,/Classificação editorial ausente/],
      ['categoria desconhecida',{category:'inexistente',subcategories:['vitaminas']},/Categoria editorial desconhecida/],
      ['lista vazia',{...metadata,subcategories:[]},/Subcategorias obrigatórias/],
      ['repetição',{...metadata,subcategories:['vitaminas','vitaminas']},/Subcategoria repetida/],
      ['subcategoria de outro pai',{...metadata,subcategories:['pre-atendimento']},/Subcategoria inválida/],
    ];
    for(const [name,value,message] of variants) {
      fs.writeFileSync(pending,(value ? 'export const editorial = '+JSON.stringify(value)+';\n\n' : '')+body);
      assert.throws(()=>classify(pending),message);
      result.invalid.push({name,rejected:true});
    }
    fs.writeFileSync(pending,original);
    const wrong = path.join(sandbox,'pendentes','comportamento-alimentar',inventory[0].slug+'.md');
    fs.copyFileSync(source,wrong);
    assert.throws(()=>classify(wrong),/Pasta diverge/);
    fs.unlinkSync(wrong);result.invalid.push({name:'divergência pasta/export',rejected:true});
    const article = registry.getApprovedArticle(inventory[0].slug);
    const product = article.primaryProductSlug;
    for(const slug of ['', 'produto-inexistente', 'produto-nao-publicado']) {
      if(slug==='produto-nao-publicado') books.homeBooks.push({...books.homeBooks[0],slug,published:false});
      try {
        article.primaryProductSlug=slug;
        assert.throws(()=>registry.getApprovedArticles(),/Associação com e-book inexistente/);
        result.products.push({slug,rejected:true});
      } finally {article.primaryProductSlug=product;if(slug==='produto-nao-publicado')books.homeBooks.pop();}
    }
    assert.ok(books.ebooks.find(b=>b.slug===product&&b.published));
    assert.equal(registry.getApprovedArticles().length,8);
    result.products.push({slug:product,accepted:true,editorialAffinity:'revisão de conteúdo exigida pela skill; não automatizada'});
    const destination = path.join(sandbox,'publicados',metadata.category,path.basename(source));
    fs.renameSync(pending,destination);
    assert.deepEqual(classify(destination),metadata);assert.equal(hash(fs.readFileSync(destination)),hash(original));
    result.moves.push({from:pending,to:destination,sha256:hash(original),classificationPreserved:true});
    // Recover an isolated failure after moving, then continue a different existing article.
    const secondSource = path.join(root,inventory[1].after);
    const secondBytes = fs.readFileSync(secondSource);
    const second = path.join(sandbox,'pendentes',inventory[1].category,inventory[1].slug+'.md');
    fs.renameSync(destination,pending);fs.copyFileSync(secondSource,second);
    const queue=[pending,second].sort();assert.equal(queue.length,2);
    const late=path.join(sandbox,'pendentes',metadata.category,'fora-do-inventario.md');
    fs.copyFileSync(source,late);
    const temporaryRegistry = path.join(temp,'registry.json');
    const baseline={preexisting:{id:article.id,slug:article.slug}};
    fs.writeFileSync(temporaryRegistry,JSON.stringify(baseline));
    for(const filename of queue) {
      const bytes=fs.readFileSync(filename),item=inventory.find(i=>filename.endsWith(i.slug+'.md'));
      const target=path.join(sandbox,'publicados',item.category,path.basename(item.after));
      const before=fs.readFileSync(temporaryRegistry);
      try {
        const editorial=classify(filename);
        fs.writeFileSync(temporaryRegistry,JSON.stringify({...JSON.parse(before),provisional:{id:item.id,slug:item.slug,path:target,editorial}}));
        fs.renameSync(filename,target);classify(target);
        if(filename===queue[0]) throw new Error('Falha individual injetada após movimentação');
        assert.equal(hash(fs.readFileSync(target)),hash(bytes));
        result.batch.push({slug:item.slug,status:'concluído no sandbox',sha256:hash(bytes)});
      } catch(error) {
        if(fs.existsSync(target))fs.renameSync(target,filename);
        fs.writeFileSync(temporaryRegistry,before);
        assert.equal(hash(fs.readFileSync(filename)),hash(bytes));
        assert.deepEqual(JSON.parse(fs.readFileSync(temporaryRegistry)),JSON.parse(before));
        result.batch.push({slug:item.slug,status:'pendente recuperado',reason:error.message,registryRecovered:true,sha256:hash(bytes)});
      }
    }
    assert.ok(result.batch.some(i=>i.status==='pendente recuperado'));
    assert.ok(result.batch.some(i=>i.status==='concluído no sandbox'));
    assert.ok(fs.existsSync(late));result.lateExcluded=!queue.includes(late);
    // Shared parser failure prevents dependent items from being attempted.
    let attempted=0;let sharedBlocked=false;
    for(const item of queue) {try{parse('export const editorial = {');attempted++;}catch(error){sharedBlocked=true;result.sharedFailure=error.message.split('\n')[0];break;}}
    assert.equal(attempted,0);assert.equal(sharedBlocked,true);result.sharedBlock={attempted,stopped:true};
    assert.equal(hash(fs.readFileSync(source)),hash(original));assert.equal(hash(fs.readFileSync(secondSource)),hash(secondBytes));
    result.realRegistryCount=registry.getApprovedArticles().length;
    result.realSourcesPreserved=true;
    const seo=require(path.join(out,'web/lib/seo.js'));
    const sitemap=require(path.join(out,'web/app/sitemap.js')).default;
    const saved={VERCEL_ENV:process.env.VERCEL_ENV,VERCEL_URL:process.env.VERCEL_URL};
    result.seo=[];
    try {
      for(const mode of ['local','preview','production']) {
        delete process.env.VERCEL_URL;
        if(mode==='local')delete process.env.VERCEL_ENV;
        else process.env.VERCEL_ENV=mode;
        if(mode==='preview')process.env.VERCEL_URL='cp-cat-04.example.invalid';
        const origin=mode==='production'?'https://b2bnutris.com':mode==='preview'?'https://cp-cat-04.example.invalid':'http://localhost:3000';
        const metadata=seo.createPageMetadata({title:'Biblioteca',description:'Conferência local',path:'/biblioteca/artigos'});
        assert.equal(seo.absoluteSiteUrl(metadata.alternates.canonical),origin+'/biblioteca/artigos');
        assert.equal(metadata.robots.index,mode==='production');
        const rows=sitemap();assert.equal(rows.length,mode==='production'?25:0);
        if(mode==='production')assert.ok(rows.some(row=>row.url===origin+'/biblioteca/artigos'));
        result.seo.push({mode,canonical:seo.absoluteSiteUrl(metadata.alternates.canonical),index:metadata.robots.index,sitemapUrls:rows.length,scope:'processo isolado, sem servidor indexável ou requisição externa'});
      }
    } finally {
      for(const [key,value] of Object.entries(saved)) {if(value===undefined)delete process.env[key];else process.env[key]=value;}
    }
    result.scope='Mecânica temporária de arquivos e registro JSON; não executa skill, cadastro real ou publicação de teste.';
  } finally {
    Module._resolveFilename=originalResolve;
    fs.rmSync(temp,{recursive:true,force:true});
    result.temporaryRootRemoved=!fs.existsSync(temp);
  }
  fs.writeFileSync(path.join(evidence,'cp-cat-04-ensaio.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
