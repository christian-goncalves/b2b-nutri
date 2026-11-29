const { chromium } = require('/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright');
const fs=require('node:fs'); const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:'/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});
const evidence=path.resolve('docs/reestruturacao-categorias-biblioteca-artigos/evidencias');
const base=process.env.FILTER_TEST_ORIGIN||'http://localhost:3100';
const context=await browser.newContext();const page=await context.newPage();const results=[];
try{
for(const width of [320,390,425,768,1131,1271,1440,1920]){
await page.setViewportSize({width,height:914});await page.goto(base+'/ebooks',{waitUntil:'networkidle'});
const bar=page.locator('.category-filter');const buttons=bar.locator('button');
const metrics=await bar.evaluate(el=>({width:el.clientWidth,scrollWidth:el.scrollWidth,scrollLeft:el.scrollLeft,wrap:getComputedStyle(el).flexWrap,overflow:getComputedStyle(el).overflowX,scrollbarWidth:getComputedStyle(el).scrollbarWidth,scrollbarDisplay:getComputedStyle(el,'::-webkit-scrollbar').display,buttons:[...el.children].map(b=>{const r=b.getBoundingClientRect();return{y:r.y,height:r.height,width:r.width,fontSize:getComputedStyle(b).fontSize,scrollWidth:b.scrollWidth,clientWidth:b.clientWidth};}),pageOverflow:document.documentElement.scrollWidth>innerWidth}));
assert.equal(metrics.wrap,'nowrap');assert.equal(metrics.overflow,'auto');assert.equal(metrics.scrollbarWidth,'none');assert.equal(metrics.scrollbarDisplay,'none');assert.equal(metrics.pageOverflow,false);assert.equal(new Set(metrics.buttons.map(b=>b.y)).size,1);assert.ok(metrics.buttons.every(b=>b.scrollWidth<=b.clientWidth));assert.ok(metrics.buttons.every(b=>b.height===32 && b.fontSize==='11px'));
assert.equal(await buttons.count(),7);await buttons.first().focus();for(let i=0;i<6;i++)await page.keyboard.press('Tab');
assert.equal(await buttons.last().evaluate(el=>el===document.activeElement),true);
await page.waitForFunction(()=>{const el=document.querySelector('.category-filter button:last-child'),r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.width>p.width || (r.left>=p.left-1&&r.right<=p.right+1);});const focus=await buttons.last().evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect(),s=getComputedStyle(el);return{left:r.left,right:r.right,parentLeft:p.left,parentRight:p.right,outline:s.outlineStyle,outlineWidth:s.outlineWidth,scrollLeft:el.parentElement.scrollLeft};});
assert.ok(focus.right>focus.parentLeft && focus.left<focus.parentRight);if(focus.right-focus.left<=focus.parentRight-focus.parentLeft)assert.ok(focus.left>=focus.parentLeft-1&&focus.right<=focus.parentRight+1);assert.notEqual(focus.outline,'none');await page.keyboard.press('Space');assert.equal(await buttons.last().getAttribute('aria-pressed'),'true');assert.match(await page.locator('.catalog-browser__empty').innerText(),/Ainda não há materiais/);
await buttons.first().focus();await page.keyboard.press('Space');assert.equal(await page.locator('.book-card').count(),7);
if(metrics.scrollWidth>metrics.width){const box=await bar.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(500,0);await page.waitForFunction(()=>document.querySelector('.category-filter').scrollLeft>0);}
await bar.evaluate(el=>el.scrollLeft=0);
if([390,768,1131,1440,1920].includes(width))await page.screenshot({path:path.join(evidence,`cp-cat-04-filtros-${width}.png`)});
results.push({viewportWidth:width,...metrics,focus,keyboard:'Tab e Space: último filtro e retorno a Todos',wheel:metrics.scrollWidth>metrics.width?'rolagem interna confirmada':'todos os filtros cabem'});
}
const touchContext=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});const touchPage=await touchContext.newPage();await touchPage.goto(base+'/ebooks',{waitUntil:'networkidle'});
const touchBar=touchPage.locator('.category-filter');const box=await touchBar.boundingBox();const cdp=await touchContext.newCDPSession(touchPage);
const startX=box.x+box.width-35,y=box.y+box.height/2;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y}]});
for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:startX-i*30,y}]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touchPage.waitForFunction(()=>document.querySelector('.category-filter').scrollLeft>0);
const touch=await touchBar.evaluate(el=>({scrollLeft:el.scrollLeft,pageOverflow:document.documentElement.scrollWidth>innerWidth,active:el.querySelector('[aria-pressed="true"]').textContent}));assert.equal(touch.pageOverflow,false);assert.equal(touch.active.trim(),'Todos');
fs.writeFileSync(path.join(evidence,'cp-cat-04-filter-scroll.json'),JSON.stringify({base,results,touch},null,2)+'\n');console.log(JSON.stringify({widths:results.map(r=>r.viewportWidth),touch,singleRow:true,noPageOverflow:true,keyboard:true},null,2));
}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
