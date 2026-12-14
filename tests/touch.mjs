import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const b=await chromium.launch({channel:'msedge'}),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),cdp=await p.context().newCDPSession(p);
try{
await p.goto('http://127.0.0.1:4173/');await p.locator('.stage').waitFor();
const box=await p.locator('.stage').boundingBox(),y=box.y+box.height/2;
const first=await p.locator('#counter').textContent();
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:310,y}]});
for(let x=300;x>=30;x-=15)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(350);
assert.notEqual(first,await p.locator('#counter').textContent());assert.equal(new URL(p.url()).hash,'');
await p.getByText('MOBA',{exact:true}).first().click();await p.locator('#forward').click();await p.waitForTimeout(900);assert(await p.locator('.frame').first().isVisible());
writeFileSync('evidence/touch.json',JSON.stringify({touchSwipe:true,dragWithoutNavigation:true,singleGameFilter:true}));
}finally{await b.close()}
