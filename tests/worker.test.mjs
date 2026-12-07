import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';

const source = readFileSync(new URL('../src/worker.js', import.meta.url), 'utf8')
  .replace('import { DurableObject } from "cloudflare:workers";', 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }');
const {default: worker, Counter} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const origin = 'https://ytboob.net';
const request = (path, init) => new Request(origin + path, init);
const env = fetch => ({COUNTER:{idFromName:n=>n,get:()=>({fetch})},ASSETS:{fetch:()=>new Response('asset')}});
const outage = env(async()=>{throw Error('simulated storage outage')});
const stats = {total:4,today:2,uniqueToday:1};
const healthy = env(async()=>Response.json(stats));

test('stats storage outage is explicit, uncached 503', async()=>{
  const r=await worker.fetch(request('/api/stats'),outage);
  assert.equal(r.status,503);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal((await r.json()).error,'Statistics temporarily unavailable');
});
test('stats GET and HEAD', async()=>{
  const r=await worker.fetch(request('/api/stats'),healthy);
  assert.deepEqual(await r.json(),stats);
  const head=await worker.fetch(request('/api/stats',{method:'HEAD'}),healthy);
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
});
test('invalid counter response fails closed', async()=>{
  assert.equal((await worker.fetch(request('/api/stats'),env(async()=>Response.json({total:0})))).status,503);
});
test('malformed, oversized and wrong-origin stats submissions', async()=>{
  const post=(body,site=origin)=>request('/api/stats',{method:'POST',headers:{Origin:site,'Content-Type':'application/json'},body});
  assert.equal((await worker.fetch(post('{'),healthy)).status,400);
  assert.equal((await worker.fetch(post('x'.repeat(513)),healthy)).status,413);
  assert.equal((await worker.fetch(post('{"kind":"view"}','https://example.com'),healthy)).status,403);
  assert.equal((await worker.fetch(post('{"kind":"view"}'),healthy)).status,200);
});
test('directory storage outage preserves nonempty fallback, including missing binding', async()=>{
  for(const e of [outage,{}]){
    const r=await worker.fetch(request('/directory?format=json'),e);
    assert.equal(r.status,200);
    const data=await r.json();
    assert.equal(data.degraded,true);
    assert.ok(data.total>0);
    assert.ok(data.videos.length>0);
    for(const v of data.videos) assert.match(v.id,/^[\w-]{11}$/);
    const head=await worker.fetch(request('/directory?format=json',{method:'HEAD'}),e);
    assert.equal(await head.text(),'');
  }
});
test('failed submission cannot masquerade as a successful directory GET', async()=>{
  const r=await worker.fetch(request('/directory',{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:'video=invalid'}),{});
  assert.equal(r.status,503);
  assert.equal((await worker.fetch(request('/directory',{method:'PUT'}),{})).status,405);
});
test('stats Durable Object counts views and unique browsers', async()=>{
  const db=new DatabaseSync(':memory:');
  const sql={exec(query,...args){const stmt=db.prepare(query);const rows=stmt.columns().length?stmt.all(...args):(stmt.run(...args),[]);return {toArray:()=>rows,one:()=>rows[0]};}};
  const storage={sql,transactionSync(fn){db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e;}}};
  const counter=new Counter({storage},{});
  const send=async event=>(await counter.fetch(new Request('https://counter.internal/',{method:'POST',body:JSON.stringify(event)}))).json();
  try{
    await send({kind:'view',id:'same',source:'google'});
    await send({kind:'view',id:'same'});
    await send({kind:'view',id:'different'});
    await send({kind:'play'});
    const r=await send({kind:'read'});
    assert.equal(r.total,3);
    assert.equal(r.today,3);
    assert.equal(r.uniqueToday,2);
    assert.equal(r.sourcesToday.google,1);
    assert.equal(r.sourcesToday.unknown,2);
    assert.equal(r.embeddedPlayClicks,1);
  }finally{db.close();}
});

test('archive sitemap and links use canonical paths',()=>{
  const read=p=>readFileSync(new URL('../public/'+p, import.meta.url),'utf8');
  const sitemap=read('sitemap.xml'), home=read('index.html');
  for(const path of ['fails','animals','work','sports','weird']){
    assert.ok(sitemap.includes('<loc>https://ytboob.net/'+path+'</loc>'));
    assert.ok(home.includes('href="/'+path+'"'));
    assert.ok(read(path+'.html').includes('property="og:url" content="https://ytboob.net/'+path+'"'));
  }
});

test('existing unique counts migrate once and persist across object restarts', async()=>{
  const db=new DatabaseSync(':memory:');
  const day=new Date().toISOString().slice(0,10);
  db.exec('CREATE TABLE totals (key TEXT PRIMARY KEY, n INTEGER NOT NULL); CREATE TABLE seen (day TEXT, id TEXT, PRIMARY KEY(day,id));');
  db.prepare('INSERT INTO totals VALUES (?,?)').run('views',30);
  db.prepare('INSERT INTO totals VALUES (?,?)').run('views:'+day,5);
  for(const id of ['old1','old2']) db.prepare('INSERT INTO seen VALUES (?,?)').run(day,id);
  let scans=0;
  const sql={exec(query,...args){if(/SELECT COUNT\(\*\).*FROM seen/i.test(query))scans++;const stmt=db.prepare(query);const rows=stmt.columns().length?stmt.all(...args):(stmt.run(...args),[]);return {toArray:()=>rows,one:()=>rows[0]};}};
  const storage={sql,transactionSync(fn){db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e;}}};
  let counter=new Counter({storage},{});
  const send=async event=>(await counter.fetch(new Request('https://counter.internal/',{method:'POST',body:JSON.stringify(event)}))).json();
  try{
    assert.equal((await send({kind:'read'})).uniqueToday,2);
    assert.equal((await send({kind:'view',id:'old1'})).uniqueToday,2);
    assert.equal((await send({kind:'view',id:'new1'})).uniqueToday,3);
    for(let i=0;i<100;i++) await send({kind:'read'});
    counter=new Counter({storage},{});
    const r=await send({kind:'play'});
    assert.equal(r.uniqueToday,3);
    assert.equal(r.total,32);
    assert.equal(r.today,7);
    assert.equal(r.embeddedPlayClicks,1);
    assert.equal(scans,1);
  }finally{db.close();}
});

test('minimal click telemetry returns 204 without changing legacy stats',async()=>{
  const response=await worker.fetch(request('/api/stats',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({kind:'play',minimal:true})}),env(async(_url,init)=>{assert.equal(JSON.parse(init.body).minimal,true);return new Response(null,{status:204});}));
  assert.equal(response.status,204);
  assert.equal(await response.text(),'');
});
test('fitness resource page is linked and listed',()=>{
  const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
  assert.ok(read('sitemap.xml').includes('https://ytboob.net/fitness'));
  assert.ok(read('index.html').includes('href="/fitness"'));
  assert.ok(read('fitness.html').includes('rel="canonical" href="https://ytboob.net/fitness"'));
});

test('minimal interaction skips aggregate reads in the Durable Object',async()=>{
  const db=new DatabaseSync(':memory:');
  let reads=0;
  const sql={exec(query,...args){if(/^SELECT key,n FROM totals/.test(query))reads++;const stmt=db.prepare(query);const rows=stmt.columns().length?stmt.all(...args):(stmt.run(...args),[]);return {toArray:()=>rows,one:()=>rows[0]};}};
  const storage={sql,transactionSync(fn){db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e;}}};
  const counter=new Counter({storage},{});
  const send=event=>counter.fetch(new Request('https://counter.internal/',{method:'POST',body:JSON.stringify(event)}));
  try{
    const r=await send({kind:'play',minimal:true});
    assert.equal(r.status,204);assert.equal(reads,0);
    const stats=await (await send({kind:'read'})).json();
    assert.equal(stats.embeddedPlayClicks,1);assert.equal(reads,1);
  }finally{db.close();}
});

test('homepage has no mounted advertisements during suspension',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/data-native-slot|data-ad-src|abscloud\.org|bauval\.org/);
 assert.ok(html.includes('/age-notice.js?v=20261206-entry'));
});
test('directory preserves playback and blocks third-party scripts',async()=>{
 const r=await worker.fetch(request('/directory'),env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]})));
 const html=await r.text();
 assert.equal(r.status,200);
 assert.match(html,/data-play-video/);
 assert.doesNotMatch(html,/data-native-slot|data-ad-src|abscloud\.org|bauval\.org/);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self'/);
 assert.equal(r.headers.get('Cache-Control'),'no-store');
});

test('new catalog batch contains unique source IDs accessible through fallback',async()=>{
  const expected=["AFrWtw7YNlA","IHkpIh7nj3M","vPgfotShE5s","d7pxa4A5kX8","VEPOOMwpu4g","vOjzbNAaNaU","BB9dJrLazBQ","lHwYuOWiGBI","gYYk16l6FmE","mMd9CGIhqDY","5_5q_vIgPkA","3kou4Oilgc4","an4YPhQKrw0","yilBM-v5lho","fBRd9-PoVDU","mcOVayjqVFE","xDr-czC0PE4","aJKN6lg9pHA","nCHgh0HfFC0","bsuMjccUA4A","ZR9AlxBkpHg","2A0fxH7AqAU","BIdiMg7r7S4","tmkZmRcmhhQ","qmI_ygVOoLU","cl5--sM3yAQ","AXu8klNl7aw","6JTyRzegq1k","sPueBjDLRq8","cNMCZGBquzI","FTo07ejsYoQ","LLDhuUNTQbw","nlUbK7uUnd4","COyq-InVLWA","6Mvm3g9PV8Q","SZUf4PYXjUg","Q1oJy3pWTyA","n4tQ6eN3k5E","BPobdbmzY9o","RiDhzDhsQU8","a83LhW_CX4g","rgeTSarKZ8c","ypbT6ctKdZI","tL5xfikyJgI","HtSSMx-LbQ4","aKsu112bzHE","FvaE0KofQEA","y2RcYo36boM","dF2dXejdKHM","TbYkJXqdUP0","ywzZXO-A7Pg","fTDtVGmJ_Jc","WCnuqnEkPfM","QALjeAXxDbY","guedmbnJAZM"];
  assert.equal(new Set(expected).size,expected.length);
  for(const id of expected){assert.match(id,/^[\w-]{11}$/);assert.ok(source.includes('"'+id+'"'));}
  const r=await worker.fetch(request('/directory?format=json&sort=recent'),{});
  const data=await r.json();assert.equal(r.status,200);assert.ok(data.total>=expected.length);
});

test('owner-supplied batch is deduplicated and labeled unverified',()=>{
  const block=source.match(/const ownerSubmittedIds = \[([\s\S]*?)\];/);
  assert.ok(block);
  const ids=[...block[1].matchAll(/"([\w-]{11})"/g)].map(m=>m[1]);
  assert.equal(ids.length,102);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(source.includes('Unverified community video · '));
});

test('entry notice requires renewed acknowledgment without mounting third-party ads',()=>{
 const age=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
 const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.match(age,/ytboob-age-notice-v2/);
 assert.match(age,/notice.hidden = true/);
 assert.doesNotMatch(age,/ad-frame|mountAdvertising|bauval\.org/);
 assert.match(home,/id="age-accept" type="button">ENTER</);
 assert.match(home,/at least 18 years old/);
 assert.match(home,/do not independently verify/);
 assert.match(source,/id="age-accept" type="button">ENTER</);
});
test('directory renders five playable buttons without ads',async()=>{
 const rows=Array.from({length:5},(_,i)=>({id:'abcdefghij'+i,title:'Example '+i,category:'Yoga'}));
 const r=await worker.fetch(request('/directory'),env(async()=>Response.json({rows,total:5,page:1,leaders:[]})));
 const html=await r.text();
 assert.equal(r.status,200);
 assert.doesNotMatch(html,/\/ad-frame\/|data-desktop-ads|data-native-slot/);
 assert.equal((html.match(/data-play-video/g)||[]).length,5);
});

test('legacy wrappers are retired and only the enabled directory can load TrafficStars',async()=>{
 for(const host of ['https://ads.ytboob.net','https://ytboob.net','https://ytboob.chrisdauksza.workers.dev']){
  for(const format of ['native','rectangle','banner','popunder']){
   const r=await worker.fetch(new Request(host+'/ad-frame/'+format),{});
   assert.equal(r.status,410);
   assert.equal(r.headers.get('Cache-Control'),'no-store');
   assert.doesNotMatch(await r.text(),/<script/);
  }
 }
 for(const path of ['/','/index','/index.html','/directory']){
  const r=await worker.fetch(request(path),outage);
  assert.equal(r.status,200);
  assert.doesNotMatch(r.headers.get('Content-Security-Policy'),/ads\.ytboob\.net|tybacogytygogi|unsafe-inline/);
 }
 const e=env(async()=>Response.json({rows:[],total:0,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED="true";
 const r=await worker.fetch(request('/directory'),e);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com;/);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src-elem 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com 'unsafe-inline'; script-src-attr 'none';/);
 assert.doesNotMatch(r.headers.get('Content-Security-Policy'),/ads\.ytboob\.net|unsafe-eval/);
 assert.doesNotMatch(await r.text(),/cdn\.tybacogytygogi\.com|data-ts-spot/);
});

 test('eligible pageview telemetry is accepted and minimal',async()=>{
 const response=await worker.fetch(request('/api/stats',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({kind:'eligible',minimal:true})}),env(async(_url,init)=>{assert.equal(JSON.parse(init.body).kind,'eligible');assert.equal(JSON.parse(init.body).minimal,true);return new Response(null,{status:204});}));
 assert.equal(response.status,204);
});


test('responsive directory uses one grid and defaults to no ad approval',async()=>{
 const rows=Array.from({length:24},(_,i)=>({id:('abcdefgh'+String(i).padStart(3,'0')),title:'Example '+i,category:'Yoga'}));
 const r=await worker.fetch(request('/directory'),env(async()=>Response.json({rows,total:48,page:1,leaders:[]})));
 const html=await r.text();
 assert.match(html,/class="video-feed"/);assert.equal((html.match(/data-play-video/g)||[]).length,24);
 assert.doesNotMatch(html,/data-ads-approved="true"/);
 assert.match(html,/feed-ad-engine\.js/);
});

test('production configuration enables only the directory display ad engine',async()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.vars.DIRECTORY_ADS_ENABLED,'true');
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED='true';
 const html=await (await worker.fetch(request('/directory'),e)).text();
 assert.match(html,/data-ads-approved="true"/);
 e.DIRECTORY_ADS_ENABLED='false';
 assert.doesNotMatch(await (await worker.fetch(request('/directory'),e)).text(),/data-ads-approved="true"/);
});

test('ad loader uses only registered TrafficStars tags and no wrapper or popunders',()=>{
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.match(js,/used\.has\(format\)/);
 assert.match(js,/eb6a84516c254c2297d622c8050dfa9c/);
 assert.match(js,/17df411bb2294ede9328598b19649662/);
 assert.match(js,/cdn\.tybacogytygogi\.com\/sdk\/v1\/dd\.ms\.js/);
 assert.doesNotMatch(js,/createElement\(["']iframe|\/ad-frame\/|ads\.ytboob|window\.open|allow-popups|allow-top-navigation/);
});

test('production prioritizes historically earning native and rectangle placements',async()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.vars.DIRECTORY_AD_FORMATS,"native,rectangle");
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED="true";e.DIRECTORY_AD_FORMATS="native,rectangle,popunder,social,banner,shortRail,native";
 const html=await (await worker.fetch(request('/directory'),e)).text();
 assert.match(html,/data-ad-formats="native,rectangle"/);
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.match(js,/!enabled\.has\(format\)/);
});

test('TrafficStars scripts are appended to two directory slots only after acknowledgment',async()=>{
 const {runInNewContext}=await import('node:vm');
 const script=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 const notice={hidden:false};
 const children=[];
 const top={append:el=>children.push(el)};
 const card={after:el=>children.push(el)};
 const feed={clientWidth:360,querySelectorAll:()=>[card]};
 let acknowledge;
 const document={
   querySelector:()=>({dataset:{adFormats:'native,rectangle'},querySelector:sel=>sel==='.video-feed'?feed:top}),
   getElementById:id=>id==='age-notice'?notice:{addEventListener:(ev,cb)=>{assert.equal(ev,'click');acknowledge=cb;}},
   createElement:tag=>({tag,dataset:{},children:[],append(el){this.children.push(el);},setAttribute(){},addEventListener(){}})
 };
 runInNewContext(script,{document,requestAnimationFrame:fn=>fn(),setTimeout:()=>1});
 assert.equal(children.length,0);
 notice.hidden=true;
 acknowledge();
 acknowledge();
 assert.equal(children.length,2);
 assert.deepEqual(children.map(el=>el.children.find(c=>c.tag==='script').dataset.tsSpot),['eb6a84516c254c2297d622c8050dfa9c','17df411bb2294ede9328598b19649662']);
});

test('creative check detects an ad written into a blank-URL frame without counting empty frames',async()=>{
 const {runInNewContext}=await import('node:vm');
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.match(js,/width:100%;justify-items:stretch/);
 assert.match(js,/tsNativeResponsive="true"/);
 const detector=js.slice(js.indexOf('  function hasCreative('),js.indexOf('  function unit('));
 const hasCreative=runInNewContext(detector+'; hasCreative',{});
 const root=(...elements)=>({querySelectorAll:()=>elements});
 const box=()=>({width:300,height:250});
 const frame={tagName:'IFRAME',getBoundingClientRect:box,getAttribute:()=>null,contentDocument:root()};
 assert.equal(hasCreative(root(frame)),false);
 frame.contentDocument=root({tagName:'IMG',getBoundingClientRect:()=>({width:1,height:1}),complete:true,naturalWidth:1});
 assert.equal(hasCreative(root(frame)),false);
 frame.contentDocument=root({tagName:'IMG',getBoundingClientRect:box,complete:true,naturalWidth:300});
 assert.equal(hasCreative(root(frame)),true);
});
