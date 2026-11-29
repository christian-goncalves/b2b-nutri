const {chromium}=require('/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright');
const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});try{const page=await browser.newPage();for(const width of [390,768,1440]){await page.setViewportSize({width,height:914});for(const [route,selector,name] of [
['/biblioteca/artigos/interpretacao-do-magnesio-serico-na-avaliacao-clinica','.scientific-article__header','artigo-cabecalho'],
['/ebooks/minerais','.product-detail__content','ebook-identificacao']
]){const response=await page.goto('http://localhost:3100'+route,{waitUntil:'networkidle'});assert.equal(response.status(),200);await page.locator(selector).screenshot({path:path.join('docs/reestruturacao-categorias-biblioteca-artigos/evidencias',`cp-cat-02-${name}-${width}.png`)});}}console.log('Capturados cabeçalhos de artigo e e-book em 390, 768 e 1440 px.');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
