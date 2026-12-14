import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],results=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const base=process.env.TEST_URL||'http://127.0.0.1:4173/';
async function shot(name){await page.screenshot({path:'evidence/'+name+'.png'})}
async function wait(){await page.waitForTimeout(850)}
try{
await page.goto(base);await page.locator('.frame').first().waitFor();await shot('home');
const frame=page.locator('[data-id="valorant"]'),transform=()=>frame.evaluate(e=>e.style.transform);
let before=await transform();await page.mouse.move(1300,370);await wait();assert.notEqual(await transform(),before);await page.mouse.move(10,10);await wait();results.push('鼠标区域驱动');
before=await transform();await page.mouse.move(700,370);await page.mouse.wheel(0,170);await wait();assert.notEqual(await transform(),before);
await page.mouse.down();await page.mouse.move(420,370,{steps:15});await page.mouse.up();assert.equal(new URL(page.url()).hash,'');results.push('滚轮与拖拽，无误跳转');
await page.getByRole('button',{name:'FPS / TPS',exact:true}).click();await page.locator('#enter').click();await wait();await page.locator('.poster').waitFor();await shot('detail');await page.locator('.rows a').first().click();await page.locator('article h2').first().waitFor();await page.goBack();await wait();await page.goBack();await wait();assert.equal(await page.locator('[aria-pressed="true"]').textContent(),'FPS / TPS');await page.goForward();await wait();results.push('详情、文章、历史导航和筛选恢复');
await page.locator('#compareAdd').click();await page.locator('select').last().selectOption('');assert.equal(await page.locator('table tr').count(),2);await page.locator('[data-topic="town"]').click();await page.locator('[data-dim="1"]').click();await shot('comparison');results.push('两款和三款对比、预设与维度');
await page.goto(base+'#archive');assert.equal(await page.locator('.tile').count(),22);assert.equal(await page.locator('.empty').count(),5);results.push('22 款档案及缺图提示');
await page.goto(base+'#game/dinkum');await page.locator('.poster').waitFor();await page.goto(base+'#home');await wait();await page.getByRole('button',{name:'全部',exact:true}).click();
for(const [width,height] of [[1920,1080],[1366,768],[768,1024],[390,844]]){await page.setViewportSize({width,height});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}await shot('mobile');
await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.locator('.stage').focus();await page.keyboard.press('ArrowRight');await wait();results.push('四档宽度无整页溢出，降动效模式键盘浏览');
const frames=await page.evaluate(()=>new Promise(resolve=>{const samples=[];let last=performance.now();function sample(t){samples.push(t-last);last=t;samples.length===90?resolve(samples.sort((a,b)=>a-b)[45]):requestAnimationFrame(sample)}requestAnimationFrame(sample)}));results.push('本机无头 Edge，390px、降动效模式，90 帧中位间隔 '+frames.toFixed(2)+'ms');
assert.deepEqual(errors,[]);results.push('无捕获到的 JS 异常或 HTTP 失败');
}finally{writeFileSync('evidence/report.json',JSON.stringify({results,errors},null,2));await browser.close()}
