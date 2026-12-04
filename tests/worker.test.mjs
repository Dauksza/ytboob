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

test('homepage native placement is visible before the archive and occurs once',()=>{
  const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
  assert.equal((home.match(/data-native-slot/g)||[]).length,1);
  assert.ok(home.indexOf('data-native-slot')<home.indexOf('class="hero catalog-hero"'));
  assert.ok(home.indexOf('data-native-slot')<home.indexOf('<details id="legacy">'));
});
test('directory native placement precedes the first video and is gated',async()=>{
  const r=await worker.fetch(request('/directory'),env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]})));
  const html=await r.text();
  assert.equal((html.match(/data-native-slot/g)||[]).length,1);
  assert.ok(html.indexOf('data-native-slot')<html.indexOf('id="video-abcdefghijk"'));
  assert.ok(html.indexOf('data-native-slot')<html.indexOf('id="submit-video"'));
  assert.match(html,/data-ad-src="https:\/\/ytboob\.chrisdauksza\.workers\.dev\/ad-frame\/native"/);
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

test('all low-yield display formats are unmounted on homepage',()=>{
  const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
  assert.equal((home.match(/\/ad-frame\/rectangle/g)||[]).length,0);
  assert.doesNotMatch(home,/id="responsive-ad"|\/ad-frame\/(shortRail|tallRail|leaderboard|banner|mobile)/);
  const age=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
  assert.equal((age.match(/bauval\.org\/14\//g)||[]).length,1);
  assert.equal((age.match(/bauval\.org\/21\//g)||[]).length,1);
});
test('directory retains native with no display rectangles or rails',async()=>{
  const rows=Array.from({length:5},(_,i)=>({id:'abcdefghij'+i,title:'Example '+i,category:'Yoga'}));
  const r=await worker.fetch(request('/directory'),env(async()=>Response.json({rows,total:5,page:1,leaders:[]})));
  const html=await r.text();
  assert.equal(r.status,200);
  assert.equal((html.match(/\/ad-frame\/rectangle/g)||[]).length,0);
  assert.equal((html.match(/\/ad-frame\/native/g)||[]).length,1);
  assert.doesNotMatch(html,/data-desktop-ads|\/ad-frame\/(shortRail|tallRail|leaderboard|banner|mobile)/);
  assert.equal((html.match(/data-play-video/g)||[]).length,5);
});

test('popunder pilot is age-gated, route-limited and locally capped',async()=>{
  const {runInNewContext}=await import('node:vm');
  const script=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
  const local=new Map();
  function visit(path,accepted,storage=local){
    const scripts=[];let click;
    const notice={hidden:false};
    const button={addEventListener(name,fn){click=fn}};
    const document={
      createElement(){return {dataset:{},setAttribute(){}}},
      body:{prepend(){},append(el){scripts.push(el.src)}},
      head:{append(el){scripts.push(el.src)}},
      getElementById(id){return id==='age-notice'?notice:id==='age-accept'?button:null},
      querySelectorAll(){return []},
      querySelector(){return null}
    };
    runInNewContext(script,{document,location:{pathname:path,hash:''},
      sessionStorage:{getItem(){return accepted?'yes':null},setItem(){}},
      localStorage:{getItem(k){return storage.get(k)},setItem(k,v){storage.set(k,v)}}
    });
    return {scripts,click};
  }
  const count=x=>x.scripts.filter(s=>s?.includes('abscloud.org/1/')).length;
  const first=visit('/',false);
  assert.equal(count(first),0);
  first.click();
  assert.equal(count(first),1);
  assert.equal(count(visit('/directory',true)),0);
  assert.equal(count(visit('/medical-education',true,new Map())),0);
  assert.equal(count(visit('/fitness',true,new Map())),0);
  local.set('ytboob-popunder-loaded-at-v1',String(Date.now()-86400001));
  assert.equal(count(visit('/directory',true)),1);
});

 test('eligible pageview telemetry is accepted and minimal',async()=>{
 const response=await worker.fetch(request('/api/stats',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({kind:'eligible',minimal:true})}),env(async(_url,init)=>{assert.equal(JSON.parse(init.body).kind,'eligible');assert.equal(JSON.parse(init.body).minimal,true);return new Response(null,{status:204});}));
 assert.equal(response.status,204);
});


test('December 4 runway additions appear in catalog fallback with accurate categories',async()=>{
 const expected=[["kCKqS97hV98","CHANEL Fall Winter 2026 Fashion Show"],["bX8UfV0MqTw","Prada Fall/Winter 2026 Womenswear Fashion Show"],["8kfJf8Or5sk","Dior Autumn Winter 2026–2027 Fashion Show"],["M5QhKDc5V4Y","CHANEL Spring Summer 2026 Haute Couture Fashion Show"],["xXgKw_SCIg4","CHANEL Fall-Winter 2025/26 Haute Couture Fashion Show"],["weNFjc2l1Hw","CHANEL Spring Summer 2027 Fashion Show"]];
 for(const [id,title] of expected){
  const params=new URLSearchParams({format:'json',category:'Fashion',q:title});
  const r=await worker.fetch(request('/directory?'+params),{});
  assert.equal(r.status,200);const data=await r.json();
  assert.ok(data.videos.some(v=>v.id===id&&v.title===title&&v.category==='Fashion'),id);
 }
});
