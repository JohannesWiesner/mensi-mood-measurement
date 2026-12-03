const {test,expect}=require('@playwright/test');
const nav=(page,name)=>page.locator('[data-tab="'+name+'"]').click();
const answer=(page,id,code)=>page.locator('[data-item="'+id+'"][data-code="'+code+'"]');
const stored=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('mmm-v1')));
test.beforeEach(async({page})=>{await page.goto('/')});
test('fresh install and required defaults',async({page})=>{
 await expect(page.locator('#app article')).toHaveCount(14);
 await nav(page,'Einstellungen');await page.locator('[data-act=edit]').click();
 const flags=page.locator('input[type=checkbox]');await expect(flags).toHaveCount(14);
 for(const flag of await flags.all())await expect(flag).toBeChecked();
});
test('required answer, persistence, optional toggle in existing draft',async({page})=>{
 await answer(page,'i0',0).click();await answer(page,'i0',0).click();
 await expect(answer(page,'i0',0)).toHaveAttribute('aria-pressed','true');
 await page.reload();await expect(answer(page,'i0',0)).toHaveAttribute('aria-pressed','true');
 await nav(page,'Einstellungen');await page.locator('[data-act=edit]').click();
 await page.locator('[data-field="0,required"]').uncheck();await page.locator('[data-act=saveform]').click();
 await nav(page,'Heute');await answer(page,'i0',0).click();
 await expect(answer(page,'i0',0)).toHaveAttribute('aria-pressed','false');
 expect((await stored(page)).records[0].answers).not.toHaveProperty('i0');
});
test('completion requires all mandatory items',async({page})=>{
 await answer(page,'i0',0).click();
 page.once('dialog',d=>d.accept());await page.locator('[data-act=finish]').click();
 await expect(page.locator('[data-act=finish]')).toBeVisible();
 for(let i=1;i<14;i++)await page.locator('[data-item="i'+i+'"]').first().click();
 await page.locator('[data-act=finish]').click();await expect(page.locator('[data-date]')).toHaveCount(1);
 expect((await stored(page)).records[0].complete).toBe(true);
});
test('new questionnaire and optional item',async({page})=>{
 await nav(page,'Einstellungen');await page.locator('[data-act=new]').click();
 await page.locator('#ename').fill('Testfragebogen');await page.locator('[data-act=additem]').click();
 await page.locator('[data-field="0,name"]').fill('Testitem');await page.locator('[data-field="0,variable"]').fill('test_item');
 await expect(page.locator('[data-field="0,required"]')).toBeChecked();
 await page.locator('[data-field="0,required"]').uncheck();await page.locator('[data-act=saveform]').click();
 await nav(page,'Heute');const b=page.locator('[data-item]').first();await b.click();await b.click();await expect(b).toHaveAttribute('aria-pressed','false');
});
test('statistics filters, observed dates and connected points',async({page})=>{
 await page.locator('#day').fill('2020-01-01');await answer(page,'i0',0).click();
 await page.locator('#day').fill('2020-01-05');await answer(page,'i0',2).click();
 await nav(page,'Statistik');await expect(page.locator('[data-point]')).toHaveCount(2);
 await expect(page.locator('svg line[stroke="#a77b94"]')).toHaveCount(1);
 await expect(page.locator('.calendar-ticks text')).toHaveText(['01.01.20','05.01.20']);
 await page.locator('[data-point]').first().locator('circle').last().click();
 await expect(page.locator('.point-detail')).toContainText('Keine (0)');
 await page.locator('#stat-range').selectOption('7');await expect(page.locator('[data-point]')).toHaveCount(0);
});
test('JSON backup round trip',async({page})=>{
 await answer(page,'i0',2).click();await nav(page,'Einstellungen');
 const pending=page.waitForEvent('download');await page.locator('[data-act=json]').click();
 const download=await pending;const path=await download.path();
 await page.evaluate(()=>localStorage.removeItem('mmm-v1'));await page.reload();await nav(page,'Einstellungen');
 page.once('dialog',d=>d.accept());await page.locator('#import').setInputFiles(path);
 await expect.poll(async()=> (await stored(page))?.records?.[0]?.answers?.i0).toBe(2);
});
test('responsive answer fields have equal heights and no horizontal overflow',async({page})=>{
 const result=await page.locator('.choices').evaluateAll(rows=>rows.every(row=>{
 const boxes=[...row.querySelectorAll('.answer-box')].map(b=>b.getBoundingClientRect());
 return boxes.every(b=>Math.abs(b.height-boxes[0].height)<1)&&row.scrollWidth<=row.clientWidth+1;
 }));expect(result).toBe(true);
});
test('offline reload retains and saves answers',async({page,context,browserName})=>{
 test.skip(browserName==='firefox','Offline coverage via real server shutdown below');
 // WebKit offline emulation fails with service-worker navigation in our pinned Playwright version.
 // https://github.com/microsoft/playwright/issues/42775 — revisit when upgrading Playwright.
 test.skip(browserName==='webkit','Known WebKit setOffline navigation issue #42775; real server shutdown test remains required');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await page.reload();await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await answer(page,'i0',1).click();await context.setOffline(true);
 await page.reload();await expect(answer(page,'i0',1)).toHaveAttribute('aria-pressed','true');
 await answer(page,'i0',2).click();await expect(answer(page,'i0',2)).toHaveAttribute('aria-pressed','true');
});

test('offline navigation with real server shutdown',async({page,context})=>{
 const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
 const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
 const server=http.createServer(async(req,res)=>{
  try{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(!['index.html','app.js','sw.js','manifest.json','icon.png','icon512.png'].includes(name)){res.writeHead(404).end();return}
   const data=await fs.readFile(path.join(process.cwd(),name));res.writeHead(200,{'Content-Type':types[path.extname(name)],'Cache-Control':'no-store'});res.end(data);
  }catch{res.writeHead(500).end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 try{
  await page.goto(origin+'/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  const cached=await page.evaluate(async()=>Promise.all(['./','./index.html','./app.js','./manifest.json','./icon.png','./icon512.png'].map(async p=>!!(await caches.match(new URL(p,location.href))))));
  expect(cached).toEqual([true,true,true,true,true,true]);
  await answer(page,'i0',1).click();
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  await expect(fetch(origin+'/')).rejects.toThrow();
  await page.reload();
  await expect(answer(page,'i0',1)).toHaveAttribute('aria-pressed','true');
  await answer(page,'i0',2).click();
  await page.reload();
  await expect(answer(page,'i0',2)).toHaveAttribute('aria-pressed','true');
 }finally{if(server.listening){await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})}}
});
