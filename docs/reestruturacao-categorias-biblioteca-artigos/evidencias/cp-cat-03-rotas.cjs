const { chromium } = require('/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const base = 'http://localhost:3100';
  const evidence = path.resolve('docs/reestruturacao-categorias-biblioteca-artigos/evidencias');
  fs.mkdirSync(evidence, { recursive: true });
  const inventory = JSON.parse(fs.readFileSync(path.join(evidence,'cp-cat-01-acervo.json'), 'utf8'));
  const bookSlugs = [...fs.readFileSync('web/data/home-books.ts','utf8').matchAll(/^    slug: "([^"]+)"/gm)].map(m=>m[1]);
  const categories = [
    ['comportamento-alimentar', 'Comportamento alimentar', 2, 2],
    ['nutrientes-e-metabolismo', 'Nutrientes e metabolismo', 2, 2],
    ['suplementacao-nutricional', 'Suplementação nutricional', 1, 2],
    ['pratica-e-raciocinio-clinico', 'Prática e raciocínio clínico', 2, 2],
    ['nutricao-e-condicoes-de-saude', 'Nutrição e condições de saúde', 0, 0],
    ['gestao-e-desenvolvimento-profissional', 'Gestão e desenvolvimento profissional', 0, 0],
  ];
  const browser = await chromium.launch({ executablePath:'/opt/google/chrome/chrome', headless:true, args:['--no-sandbox'] });
  const context = await browser.newContext({ reducedMotion:'reduce' });
  const page = await context.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const results={ base, widths:[390,768,1440], routes:[], filters:[], redirects:[], errors };
  try {
    for(const width of results.widths) {
      await page.setViewportSize({width,height:1000});
      const routes=['/','/ebooks','/biblioteca','/biblioteca/artigos', ...bookSlugs.map(s=>'/ebooks/'+s), ...inventory.map(i=>'/biblioteca/artigos/'+i.slug), ...categories.map(c=>'/biblioteca/'+c[0])];
      for(const route of routes) {
        const response=await page.goto(base+route,{waitUntil:'networkidle'});
        assert.equal(response.status(),200,route);
        await page.locator('main').waitFor();
        const info=await page.evaluate(()=>({h1:document.querySelector('main h1')?.textContent, overflow:document.documentElement.scrollWidth>innerWidth, canonical:document.querySelector('link[rel="canonical"]')?.href, robots:document.querySelector('meta[name="robots"]')?.content,text:document.querySelector('main').innerText}));
        assert.equal(info.overflow,false,`${width} ${route} overflow`);
        assert.doesNotMatch(info.text,/Ferritina e ferro: interpretação na prática clínica|export const editorial|subcategories|nutrientes-e-metabolismo|pratica-e-raciocinio-clinico|gestao-e-desenvolvimento-profissional/);
        assert.match(info.robots,/noindex/);
        assert.equal(info.canonical,'http://localhost:3000'+route);
        if(route.startsWith('/biblioteca/artigos/')) {
          const article=inventory.find(i=>route.endsWith(i.slug));
          assert.ok(info.text.includes(categories.find(c=>c[0]===article.category)[1]));
          assert.equal(await page.locator('.scientific-article__header .content-subcategories li').count(),article.subcategories.length);
          assert.equal(await page.locator('.scientific-article__body h1').count(),0);
          assert.match(await page.locator('.scientific-article__body').innerText(),/Referências/);
          assert.equal(await page.locator('.scientific-article__header h1').count(),1);
        }
        const category=categories.find(c=>route==='/biblioteca/'+c[0]);
        if(category){
          assert.equal(info.h1,category[1]);
          assert.equal(await page.locator('.library-article-card').count(),category[3]);
          if(!category[3]) assert.match(info.text,/Ainda não há artigos aprovados/);
          assert.equal(await page.locator('.library-article-card .content-subcategories').count(),category[3]);
        }
        if(route==='/biblioteca') { assert.equal(await page.locator('.library-category-card').count(),6); assert.equal(await page.locator('.library-category-card .content-subcategories').count(),0); assert.equal(await page.getByRole('link',{name:'Visualizar todos os artigos',exact:true}).getAttribute('href'),'/biblioteca/artigos'); assert.equal(await page.getByText('Ou pesquise por categoria',{exact:true}).count(),1); }
        assert.equal(await page.locator('.book-card .content-subcategories').count(),0);
        if(route==='/ebooks/guia-visual-das-vitaminas') assert.equal(info.h1,'Vitaminas');
        results.routes.push({width,route,status:response.status(),h1:info.h1,overflow:info.overflow,canonical:info.canonical,robots:info.robots});
        if([390,768,1440].includes(width) && ['/biblioteca','/biblioteca/artigos','/ebooks/minerais','/ebooks/o-olhar-comportamental-na-consulta-nutricional','/biblioteca/nutrientes-e-metabolismo','/biblioteca/nutricao-e-condicoes-de-saude','/biblioteca/gestao-e-desenvolvimento-profissional','/biblioteca/artigos/interpretacao-do-magnesio-serico-na-avaliacao-clinica'].includes(route)){
          await page.evaluate(async()=>{document.querySelectorAll('main img').forEach(img=>img.loading='eager');await Promise.all([...document.querySelectorAll('main img')].map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;})));});
          assert.equal(await page.locator('main img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
          const name=route.split('/').filter(Boolean).join('-');
          await page.screenshot({path:path.join(evidence,`cp-cat-03-${name}-${width}.png`),fullPage:true});
        }
      }
      await page.goto(base+'/ebooks',{waitUntil:'networkidle'});
      assert.equal(await page.getByRole('button',{name:'Todos',exact:true}).count(),1);
      assert.equal(await page.locator('.category-filter__button').count(),7);
      for(const [id,name,count] of categories) {
        const button=page.getByRole('button',{name,exact:true});
        await button.focus();await page.keyboard.press('Space');
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(await page.locator('.book-card').count(),count);
        if(count) assert.deepEqual(await page.locator('.book-card .card__eyebrow').allTextContents(),Array(count).fill(name));
        else assert.match(await page.locator('.catalog-browser__empty').innerText(),/Ainda não há materiais/);
        assert.equal(await page.locator('[role="status"]').getAttribute('aria-live'),'polite');
        results.filters.push({width,id,name,count,keyboard:'Space',pressed:true});
      }
      await page.getByRole('button',{name:'Todos',exact:true}).click();
      assert.equal(await page.locator('.book-card').count(),7);
    }
    for(const [source,destination] of [['micronutrientes','nutrientes-e-metabolismo'],['suplementacao','suplementacao-nutricional'],['pratica-clinica','pratica-e-raciocinio-clinico']]) {
      const response=await context.request.get(base+'/biblioteca/'+source,{maxRedirects:0});
      assert.equal(response.status(),308);assert.equal(response.headers().location,'/biblioteca/'+destination);
      const dest=await context.request.get(base+response.headers().location,{maxRedirects:0});assert.equal(dest.status(),200);
      await page.goto(base+'/biblioteca/'+source,{waitUntil:'networkidle'});assert.equal(page.url(),base+'/biblioteca/'+destination);
      results.redirects.push({source:'/biblioteca/'+source,destination:response.headers().location,status:response.status(),destinationStatus:dest.status()});
    }
    results.samples=[];
    for(const slug of bookSlugs){const response=await page.goto(base+'/ebooks/'+slug+'/amostra',{waitUntil:'networkidle'});assert.equal(response.status(),200);results.samples.push({route:'/ebooks/'+slug+'/amostra',status:response.status()});}
    results.notFound=[];
    for(const route of ['/biblioteca/artigos/nao-existe','/ebooks/nao-existe','/biblioteca/nao-existe','/biblioteca/artigos/library-article-fake']){
      const response=await page.goto(base+route);assert.equal(response.status(),404);results.notFound.push({route,status:response.status()});
    }
    const sitemap=await context.request.get(base+'/sitemap.xml');assert.equal(sitemap.status(),200);assert.doesNotMatch(await sitemap.text(),/<loc>/);results.localSitemap='200, sem URLs';
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(evidence,'cp-cat-03-browser.json'),JSON.stringify(results,null,2)+'\n');
    console.log(JSON.stringify({routes:results.routes.length,filters:results.filters.length,redirects:results.redirects,samples:results.samples.length,notFound:results.notFound,errors},null,2));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
