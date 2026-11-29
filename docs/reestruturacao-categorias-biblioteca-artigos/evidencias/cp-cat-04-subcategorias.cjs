const { chromium } = require('/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const evidence = path.resolve('docs/reestruturacao-categorias-biblioteca-artigos/evidencias');
const inventory = JSON.parse(fs.readFileSync(path.join(evidence, 'cp-cat-01-acervo.json')));
const names = Object.fromEntries([...fs.readFileSync('web/data/content-taxonomy.ts', 'utf8').matchAll(/\{ id: "([^"]+)", name: "([^"]+)" \}/g)].map(m => [m[1], m[2]]));
const categories = [...new Set(inventory.map(a => a.category))];
const bookClassification = [...fs.readFileSync('web/data/home-books.ts','utf8').matchAll(/    slug: "([^"]+)",[\s\S]*?    category: "([^"]+)",\n    subcategories: (\[[^\n]+\])/g)].map(m=>({slug:m[1],category:m[2],subcategories:JSON.parse(m[3])}));
assert.equal(bookClassification.length,7);
const base = 'http://localhost:3100';
async function noOverflow(page) { assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); }
(async () => {
  const browser = await chromium.launch({executablePath:'/opt/google/chrome/chrome', headless:true, args:['--no-sandbox']});
  const context = await browser.newContext();
  const page = await context.newPage();
  const results = {base, filters:[], articles:[], products:[], keyboard:[], layout:[]};
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  try {
    for (const width of [390,768,1440]) {
      await page.setViewportSize({width,height:914});
      for (const category of categories) {
        await page.goto(`${base}/biblioteca/${category}`, {waitUntil:'networkidle'});
        const articles = inventory.filter(a => a.category === category);
        const options = [...new Set(articles.flatMap(a => a.subcategories))];
        const select = page.getByLabel('Subcategoria', {exact:true});
        assert.deepEqual(new Set(await select.locator('option').evaluateAll(os => os.map(o => o.value))), new Set(['', ...options]));
        assert.equal(await page.locator('select').count(),1);
        assert.equal(await page.locator('input[type="search"]').count(),0);
        const label = await page.locator('main h1').innerText();
        for (const subcategory of options) {
          await select.selectOption(subcategory);
          const expected = articles.filter(a => a.subcategories.includes(subcategory));
          const cards = page.locator('.library-article-card');
          assert.equal(await cards.count(),expected.length);
          assert.deepEqual(await cards.locator('.card__eyebrow').allTextContents(), expected.map(() => label));
          assert.deepEqual(new Set(await cards.locator('h2 a').evaluateAll(as => as.map(a => a.getAttribute('href')))),new Set(expected.map(a => `/biblioteca/artigos/${a.slug}`)));
          assert.equal(await page.locator('.library-article-browser [role="status"]').innerText(),`${expected.length} ${expected.length===1?'artigo':'artigos'}`);
          for (let i=0;i<expected.length;i++) assert.deepEqual(await cards.nth(i).locator('.content-subcategories li').allTextContents(),expected[i].subcategories.map(s=>names[s]));
          await noOverflow(page);
          if (category === 'nutrientes-e-metabolismo' && subcategory === 'minerais') {
            await page.locator('.library-articles').screenshot({path:path.join(evidence,`cp-cat-04-minerais-card-${width}.png`)});
          }
          results.filters.push({width,category,subcategory,count:expected.length,fixedCategory:true,noLeak:true});
        }
        await select.focus(); await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown');
        assert.equal(await select.inputValue(),await select.locator('option').nth(1).getAttribute('value'));
        const focus = await select.evaluate(el=>({active:el===document.activeElement,outline:getComputedStyle(el).outlineStyle,shadow:getComputedStyle(el).boxShadow}));
        assert.ok(focus.active && (focus.outline!=='none'||focus.shadow!=='none'));
        await page.keyboard.press('Tab');
        assert.equal(await page.getByRole('button',{name:'Limpar filtro'}).evaluate(el=>el===document.activeElement),true);
        const resetFocus = await page.getByRole('button',{name:'Limpar filtro'}).evaluate(el=>({outline:getComputedStyle(el).outlineStyle,width:getComputedStyle(el).outlineWidth}));
        assert.notEqual(resetFocus.outline,'none');
        await page.keyboard.press('Space'); assert.equal(await select.inputValue(),'');
        assert.equal(await page.locator('.library-article-card').count(),articles.length);
        results.keyboard.push({width,category,select:focus,reset:resetFocus,restored:articles.length});
      }
      // Changing routes restores the filter while preserving each destination's fixed category.
      await page.goto(`${base}/biblioteca/nutrientes-e-metabolismo`,{waitUntil:'networkidle'});
      await page.getByLabel('Subcategoria',{exact:true}).selectOption('minerais');
      await page.getByRole('link',{name:'Biblioteca',exact:true}).first().click();
      await page.locator('.library-category-card h2 a').filter({hasText:'Comportamento alimentar'}).click();
      assert.equal(await page.getByLabel('Subcategoria',{exact:true}).inputValue(),'');
      assert.equal(await page.locator('option[value="minerais"]').count(),0);
      for (const article of inventory) {
        await page.goto(`${base}/biblioteca/artigos/${article.slug}`,{waitUntil:'networkidle'});
        assert.deepEqual(await page.locator('.scientific-article__header .content-subcategories li').allTextContents(),article.subcategories.map(s=>names[s]));
        const categoryBox = await page.locator('.scientific-article__header .section-heading__eyebrow').boundingBox();
        const subBox = await page.locator('.scientific-article__header .content-subcategories').boundingBox();
        assert.ok(subBox.y >= categoryBox.y + categoryBox.height - 1);
        assert.doesNotMatch(await page.locator('.scientific-article__body').innerText(), /export const editorial|subcategories|Ferritina e ferro: interpretação na prática clínica/);
        await noOverflow(page); results.articles.push({width,slug:article.slug,subcategories:article.subcategories.map(s=>names[s]),belowCategory:true});
      }
      for (const article of bookClassification) {
        const slug=article.slug;
        await page.goto(`${base}/ebooks/${slug}`,{waitUntil:'networkidle'});
        assert.deepEqual(await page.locator('.product-detail__content .content-subcategories li').allTextContents(),article.subcategories.map(s=>names[s]));
        const cat=await page.locator('.product-detail__content .section-heading__eyebrow').boundingBox();
        const sub=await page.locator('.product-detail__content .content-subcategories').boundingBox();
        assert.ok(sub.y>=cat.y+cat.height-1);
        const collection=page.locator('.product-detail__collection');
        if(await collection.count()) { assert.match(await collection.innerText(),/Mente Clínica/); assert.equal(await collection.locator('.content-subcategories').count(),0); }
        await noOverflow(page); results.products.push({width,slug,belowCategory:true,separateCollection:!!(await collection.count())});
      }
      // Temporary DOM-only stress scenario; no editorial data or published routes are changed.
      await page.goto(`${base}/biblioteca/nutrientes-e-metabolismo`,{waitUntil:'networkidle'});
      await page.locator('.library-article-card .content-subcategories').first().evaluate(el=>{
        for (const text of ['Vitaminas','Minerais','Bioquímica e metabolismo']) {const li=document.createElement('li');li.textContent=text;el.append(li);}
      });
      await noOverflow(page);
      const list=page.locator('.library-article-card .content-subcategories').first();
      assert.equal(await list.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
      await page.locator('.library-article-card').first().screenshot({path:path.join(evidence,`cp-cat-04-multiplas-dom-${width}.png`)});
      results.layout.push({width,multipleSubcategories:'temporary DOM only',noOverflow:true});
    }
    assert.deepEqual(errors,[]);results.errors=errors;
    fs.writeFileSync(path.join(evidence,'cp-cat-04-subcategorias.json'),JSON.stringify(results,null,2)+'\n');
    console.log(JSON.stringify({filters:results.filters.length,articles:results.articles.length,products:results.products.length,keyboard:results.keyboard.length,layout:results.layout,errors},null,2));
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
