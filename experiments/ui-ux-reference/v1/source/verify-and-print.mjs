// Isolated Chromium CDP pipe: local-only artifact checks, no external network or GUI focus.
// Usage: node verify-and-print.mjs /path/to/chrome book.html book.pdf qa.json
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const [chrome,file,pdf,qa]=process.argv.slice(2);assert(chrome&&file&&pdf&&qa);
const profile=await mkdtemp(join(tmpdir(),'pyroswift-reference-'));
const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-extensions','--disable-sync','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let serial=0,pending=new Map(),requests=[],buffer='',sessionId;
proc.stdio[4].setEncoding('utf8');proc.stdio[4].on('data',chunk=>{buffer+=chunk;let k;while((k=buffer.indexOf('\0'))>=0){const m=JSON.parse(buffer.slice(0,k));buffer=buffer.slice(k+1);if(m.id){const cb=pending.get(m.id);pending.delete(m.id);if(m.error)cb.reject(m.error);else cb.resolve(m.result)}if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url)}});
proc.on('exit',c=>{for(const cb of pending.values())cb.reject(new Error('Chrome exit '+c));});
const send=(method,params={},browser=false)=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});proc.stdio[3].write(JSON.stringify({id,method,params,...(!browser&&sessionId?{sessionId}:{})})+'\0')});
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;}
const targets=await send('Target.getTargets',{},true);const target=targets.targetInfos.find(p=>p.type==='page');sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
const version=await send('Browser.getVersion',{},true);await send('Page.enable');await send('Network.enable');await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
await send('Page.navigate',{url:pathToFileURL(file).href});
for(let i=0;i<100;i++){if(await evaluate('document.readyState==="complete"&&document.title.includes("Product interface reference")'))break;await new Promise(r=>setTimeout(r,100))}
const assets=await evaluate(`(async()=>{const tests=['400 24px Display','700 24px Display','400 20px InterUI','600 20px InterUI','400 20px Mono'],loaded=[];for(const name of tests){const faces=await document.fonts.load(name,'PyroSwift 123');loaded.push({name,count:faces.length,statuses:faces.map(f=>f.status)})}await document.fonts.ready;return {fonts:loaded,faces:document.fonts.size,images:[...document.images].map(i=>({loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight})),spreads:document.querySelectorAll('.spread').length,silent:document.querySelectorAll('audio,video,iframe,object,embed').length===0,anchors:[...document.querySelectorAll('article[aria-labelledby]')].every(a=>Boolean(document.getElementById(a.getAttribute('aria-labelledby'))))}})()`);
assert.equal(assets.faces,5);assert.equal(assets.spreads,24);assert(assets.images.every(i=>i.loaded));assert(assets.silent&&assets.anchors);assert(assets.fonts.every(f=>f.count===1&&f.statuses[0]==='loaded'));
const layouts=[];
for(const width of [320,375,768,1280]){await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});const row=await evaluate('({viewport:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth})');layouts.push(row)};
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
const motion=await evaluate(`(async()=>{const t=document.getElementById('motionToggle'),a=document.getElementById('demoArea'),p=document.getElementById('demoPanel'),r=document.getElementById('reduceMotion');t.click();await new Promise(x=>setTimeout(x,420));const open=t.getAttribute('aria-expanded')==='true'&&!p.hidden&&a.classList.contains('open');r.checked=true;r.dispatchEvent(new Event('change'));t.click();const closed=t.getAttribute('aria-expanded')==='false'&&p.hidden;return {open,closed,instantClass:a.classList.contains('reduced')}})()`);
assert(motion.open&&motion.closed&&motion.instantClass);
await send('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const reduced=await evaluate(`(()=>{const p=document.getElementById('demoPanel');return {transition:getComputedStyle(p).transitionDuration,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}})()`);
assert(reduced.reduced);assert(reduced.transition.split(',').every(a=>parseFloat(a)===0));
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});await send('Emulation.setEmulatedMedia',{media:'print'});
const metrics=await evaluate(`([...document.querySelectorAll('.spread')].map((a,i)=>{const b=a.getBoundingClientRect(),c=a.querySelector('.bodycontent').getBoundingClientRect(),f=a.querySelector('.page-foot').getBoundingClientRect();return {page:i+1,width:b.width,height:b.height,contentBottom:Math.round(c.bottom-b.top),footerTop:Math.round(f.top-b.top),gap:Math.round(f.top-c.bottom),scroll:a.scrollHeight}}))`);
const external=requests.filter(u=>/^https?:/i.test(u));assert.equal(external.length,0);
const printed=await send('Page.printToPDF',{printBackground:true,displayHeaderFooter:false,preferCSSPageSize:true,marginTop:0,marginBottom:0,marginLeft:0,marginRight:0});await writeFile(pdf,Buffer.from(printed.data,'base64'));
const record={engine:version.product,offline:true,externalRequests:external.length,assets,layouts,motion,reduced,printMetrics:metrics,overflow:metrics.filter(x=>x.gap<4||x.scroll>x.height),reflowOverflow:layouts.filter(x=>x.scroll>x.viewport||x.body>x.viewport)};
await writeFile(qa,JSON.stringify(record,null,2)+'\n');console.log(JSON.stringify({engine:record.engine,faces:assets.faces,images:assets.images.length,spreads:assets.spreads,overflow:record.overflow,reflowOverflow:record.reflowOverflow,externalRequests:record.externalRequests,motion,reduced}));
const exited=new Promise(r=>proc.once('exit',r)); await send('Browser.close',{},true);await exited;await rm(profile,{recursive:true,force:true});
