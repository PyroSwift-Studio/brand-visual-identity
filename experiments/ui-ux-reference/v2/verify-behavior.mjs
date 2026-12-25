import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless:true, ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {}) });
let external = 0, errors = [], checks = [];
const page = await browser.newPage({viewport:{width:1280,height:800}});
await page.route(/^https?:/,route=>{external++;return route.abort()});
page.on('pageerror',e=>errors.push(e.message));
const mark=(label,condition)=>{assert.ok(condition,label);checks.push(label)};
try {
  await page.goto(pathToFileURL(resolve('behavior-proof.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  const baseline=await page.locator('#gui .steps').innerText();
  mark('same explicit interrupted and not-started states',baseline.includes('Result unknown')&&baseline.includes('Not started'));
  for (const mode of ['light','dark']) {
    await page.locator(`button[data-theme="${mode}"]`).click();
    mark(`${mode} keeps identical workflow state`,await page.locator('#gui .steps').innerText()===baseline);
    const metrics=await page.evaluate(()=>{
      const c=getComputedStyle(document.documentElement);const rgb=k=>c.getPropertyValue(k).trim();
      function l(hex){const q=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);return .2126*q[0]+.7152*q[1]+.0722*q[2]}
      function r(a,b){const x=l(rgb(a)),y=l(rgb(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
      return {text:r('--ink','--panel'),quiet:r('--quiet','--panel'),receipt:r('--evidence','--muted'),cta:r('--action-ink','--action'),focusNeutral:r('--focus','--panel'),edgeNeutral:r('--edge','--muted'),offset:getComputedStyle(document.querySelector('#inspect')).outlineOffset};
    });
    mark(`${mode} text, quiet text, receipt and CTA token contrast >=4.5:1`,[metrics.text,metrics.quiet,metrics.receipt,metrics.cta].every(x=>x>=4.5));
    mark(`${mode} focus/evidence against neutral >=3:1`,metrics.focusNeutral>=3&&metrics.edgeNeutral>=3);
    await page.locator('#inspect').focus();await page.keyboard.press('Enter');mark(`${mode} keyboard Inspect reveals actual unknown receipt`,!(await page.locator('#inspection').isHidden())&&(await page.locator('#inspection').innerText()).includes('No result was recorded'));
    const focus=await page.locator('#inspect').evaluate(el=>{const c=getComputedStyle(el);return {offset:c.outlineOffset,width:c.outlineWidth,shadow:c.boxShadow}});mark(`${mode} keyboard focus visible with neutral offset`,parseInt(focus.offset)>=2&&parseInt(focus.width)>=2&&focus.shadow!=='none');
    await page.keyboard.press('Space');mark(`${mode} keyboard Inspect collapses`,await page.locator('#inspection').isHidden());
    await page.locator('button[data-view="tui"]').click();mark(`${mode} terminal preserves same interrupted state`,(await page.locator('#terminal pre').innerText()).includes('Result unknown')&&(await page.locator('#terminal pre').innerText()).includes('Not started'));
    await page.locator('#mono').click();mark(`${mode} terminal monochrome leaves labels and equal text color`,await page.locator('#terminal').evaluate(el=>el.classList.contains('mono')&&getComputedStyle(el.querySelector('.current')).color===getComputedStyle(el.querySelector('.measured')).color));await page.locator('#mono').click();
    await page.locator('#inspect-tui').click();mark(`${mode} terminal inspection works`,!(await page.locator('#tui-result').isHidden()));await page.locator('#inspect-tui').click();
    await page.locator('button[data-view="chat"]').click();mark(`${mode} 3 named Free calendars and pending choice`,(await page.locator('.free').count())===3&&(await page.locator('#decision').innerText()).includes('Waiting'));
    await page.locator('#move').click();mark(`${mode} explicit local-only meeting move`,(await page.locator('#decision').innerText()).includes('No calendar was changed'));
    await page.locator('#reset').click();await page.locator('#keep').click();mark(`${mode} keep original`,(await page.locator('#decision').innerText()).includes('original kept'));await page.locator('#reset').click();
    await page.locator('button[data-view="gui"]').click();
  }
  for(const width of [320,375,768,1280]){
    await page.setViewportSize({width,height:800});
    for(const mode of ['light','dark']){await page.locator(`button[data-theme="${mode}"]`).click();for(const view of ['gui','tui','chat']){await page.locator(`button[data-view="${view}"]`).click();mark(`${width}px ${mode} ${view} no horizontal overflow`,await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));}}
  }
  mark('zero external HTTP(S) requests',external===0);mark('zero uncaught page errors',errors.length===0);
  console.log(JSON.stringify({status:'pass',checks,external,errors},null,2));
}finally{await browser.close()}
