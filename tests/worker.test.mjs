import test from 'node:test';
import {runInNewContext} from 'node:vm';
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
 assert.ok(html.includes('/age-notice.js?v=20261211-single'));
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
 assert.match(age,/ytboob-age-notice-v3/);
 assert.match(age,/notice.hidden = true/);
 assert.doesNotMatch(age,/ad-frame|mountAdvertising|bauval\.org/);
 assert.match(home,/id="age-accept" type="button">ENTER</);
 assert.doesNotMatch(home,/age-accept-no-ads|Enter without site ads/);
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
  assert.equal(r.status,path==='/directory'?503:path==='/'?200:301);
  assert.doesNotMatch(r.headers.get('Content-Security-Policy')||'',/ads\.ytboob\.net|tybacogytygogi|unsafe-inline/);
 }
 const e=env(async()=>Response.json({rows:[],total:0,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED="true";
 const r=await worker.fetch(request('/directory'),e);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js\/;/);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js\/;/);
 assert.doesNotMatch(r.headers.get('Content-Security-Policy'),/unsafe-inline/);
 assert.match(r.headers.get('Content-Security-Policy'),/frame-src https:\/\/www\.youtube\.com https:\/\/www\.youtube-nocookie\.com https:\/\/tybacogytygogi\.com(?:;|$)/);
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
 assert.match(html,/class="video-feed" aria-labelledby="browse-videos"/);assert.equal((html.match(/data-play-video/g)||[]).length,24);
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


test('TrafficStars preserves native positions and counts mounts and observed fills',()=>{
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.doesNotMatch(js,/createElement\(["']iframe|\/ad-frame\/|ads\.ytboob|window\.open/);
 for(const [columns,count,mode] of [[2,24,'ads'],[3,24,'ads'],[4,24,'ads'],[2,4,'ads'],[3,2,'ads'],[2,24,'ads']]){
  const notice={hidden:false},children=[],after=[],events=[],observers=[];
  const cards=Array.from({length:count},(_,i)=>({after(el){el.isConnected=true;children.push(el);after.push(i)}}));
  const feed={querySelectorAll:()=>cards};let acknowledge;
  const document={querySelector:()=>({dataset:{adFormats:'native,rectangle'},querySelector:()=>feed}),getElementById:()=>notice,addEventListener:(ev,cb)=>{assert.equal(ev,'ytboob:acknowledged');acknowledge=cb},createElement:tag=>({tag,dataset:{},children:[],append(el){this.children.push(el)},setAttribute(){},addEventListener(){},removeEventListener(){},querySelector(){return this.image}})};
  class MutationObserver{constructor(cb){this.cb=cb;observers.push(this)}observe(){}disconnect(){}}
  runInNewContext(js,{document,window:{getComputedStyle:()=>({getPropertyValue:()=>String(columns)})},requestAnimationFrame:fn=>fn(),location:{search:mode==='ad-free'?'?view=ad-free':''},URLSearchParams,MutationObserver,setTimeout:()=>0,fetch:(_u,init)=>{events.push(JSON.parse(init.body).kind);return Promise.resolve()}});
  assert.equal(children.length,0);notice.hidden=true;acknowledge({detail:{mode}});acknowledge({detail:{mode}});
  const secondRow=columns<=2?2:3;
  const expected=count<=columns?[]:count>secondRow*columns?[columns-1,secondRow*columns-1]:[columns-1];
  assert.deepEqual(after,expected);assert.equal(events.filter(e=>e==='adRequest').length,expected.length);
  const tags=children.map(el=>el.children.find(c=>c.tag==='script'));
  assert.deepEqual(tags.map(c=>c.dataset.tsSpot),['eb6a84516c254c2297d622c8050dfa9c','80145ad65c77449f840df93bf96c05cf'].slice(0,expected.length));
  children.forEach((unit,i)=>{unit.image={complete:true,naturalWidth:300,getClientRects:()=>[{}]};observers[i].cb();observers[i].cb()});
  assert.equal(events.filter(e=>e==='adFilled').length,expected.length);
 }
});

test('production prioritizes the two registered native placement positions',async()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.vars.DIRECTORY_AD_FORMATS,"native,rectangle,additional");
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED="true";e.DIRECTORY_AD_FORMATS="native,rectangle,popunder,social,banner,shortRail,native";
 const html=await (await worker.fetch(request('/directory'),e)).text();
 assert.match(html,/data-ad-formats="native,rectangle"/);
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.ok(js.includes('!enabled.has(format)'));
});


test('canonical HTML survives temporarily as usable unindexed outage response', async()=>{
  for (const e of [outage, {}]) for (const path of ['/directory','/directory?category=Yoga','/directory?page=2']){
    const result=await worker.fetch(request(path),e);
    assert.equal(result.status,503);
    assert.equal(result.headers.get('Retry-After'),'120');
    assert.equal(result.headers.get('Cache-Control'),'no-store');
    const html=await result.text();
    assert.match(html,/class="feed-card"/);
    assert.doesNotMatch(html,/noindex/i);
    const head=await worker.fetch(request(path,{method:'HEAD'}),e);
    assert.equal(head.status,503);
    assert.equal(head.headers.get('Retry-After'),'120');
    assert.equal(await head.text(),'');
  }
  const search=await worker.fetch(request('/directory?q=a'),outage);
  assert.equal(search.status,200);
  assert.match(await search.text(),/noindex,follow/);
});
test('healthy directory and useful categories are crawlable beneath the adult notice', async()=>{
  const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
  const response=await worker.fetch(request('/directory?category=Yoga'),e);
  const html=await response.text();
  assert.equal(response.status,200);
  assert.match(html,/<link rel="canonical" href="https:\/\/ytboob\.net\/directory\?category=Yoga">/);
  assert.match(html,/<meta name="rating" content="adult">/);
  assert.match(html,/<section id="age-notice" role="dialog" aria-modal="true"/);
  assert.match(html,/<div class="feed-shell feed-videos-first" inert data-age-gated/);
  assert.match(html,/<img[^>]+ data-preview-src="https:\/\/i\.ytimg\.com/);
  assert.doesNotMatch(html,/<img[^>]+\ssrc="https:\/\/i\.ytimg\.com|<meta name="robots" content="noindex/);
  const sitemap=readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8');
  for(const slug of ['Yoga','Bikini%20haul','Skirt%20haul']) assert.ok(sitemap.includes('/directory?category='+slug+'</loc>'));
});
function simulateGate({pathname='/directory',search='',accepted=null,approved=true}={}){
 const js=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
 const notice={tagName:'SECTION',hidden:false},shell={tagName:'MAIN',inert:true,removeAttribute(){this.inert=false}};
 const callbacks={},events=[],historyCalls=[];let focused=false,saved=null,redirected=null;
 const document={body:{children:[notice,shell]},getElementById:id=>id==='age-notice'?notice:id.startsWith('age-accept')?{focus(){focused=true},addEventListener:(_,fn)=>{callbacks[id]=fn}}:null,querySelector:sel=>sel==='[data-age-gated]'?shell:approved&&sel.includes('data-ads-approved')?shell:null,querySelectorAll:()=>[],dispatchEvent(){}};
 const storage={getItem:()=>accepted,setItem:(_key,value)=>{saved=JSON.parse(value)}};
 const location={pathname,search,hash:'#submit-video',href:origin+pathname+search+'#submit-video',replace(to){redirected=to}};
 runInNewContext(js,{document,location,URL,URLSearchParams,window:{localStorage:storage,sessionStorage:storage},history:{replaceState(...args){historyCalls.push(args[2])}},CustomEvent:class{},fetch:(_u,init)=>{events.push(JSON.parse(init.body).kind);return Promise.resolve()}});
 return {notice,shell,callbacks,events,historyCalls,get saved(){return saved},get redirected(){return redirected},get focused(){return focused}};
}
test('overlay persists acknowledgment and counts approved views only',()=>{
 const manual=simulateGate();assert.ok(manual.shell.inert);assert.ok(manual.focused);assert.deepEqual(manual.events,[]);
 manual.callbacks['age-accept']();assert.equal(manual.shell.inert,false);assert.equal(manual.notice.hidden,true);assert.deepEqual(manual.events,['eligible']);assert.ok(manual.saved.expires>Date.now()+29*86400000);
 const cached=simulateGate({accepted:JSON.stringify({mode:'ads',expires:Date.now()+86400000})});assert.equal(cached.notice.hidden,true);assert.deepEqual(cached.events,['eligible']);
 const disabled=simulateGate({approved:false});disabled.callbacks['age-accept']();assert.deepEqual(disabled.events,[]);
 const expired=simulateGate({accepted:JSON.stringify({mode:'ads',expires:Date.now()-1000})});assert.equal(expired.notice.hidden,false);
});

test('single monetized route removes donation and alternate navigation, preserving filters', async()=>{
 const rows=[{id:'abcdefghijk',title:'Example',category:'Yoga'}];
 const e={...env(async()=>Response.json({rows,total:48,page:1,leaders:[]})),DIRECTORY_ADS_ENABLED:'true',DIRECTORY_SUPPORT_URL:'https://www.paypal.com/ncp/payment/EXAMPLE123'};
 for (const [path,target] of [['/directory?category=Yoga&view=ad-free&page=2','/directory?category=Yoga&page=2'],['/?view=ad-free','/'],['/directory?view=ads&q=example','/directory?q=example']]) {
  const r=await worker.fetch(request(path),e);
  assert.equal(r.status,301);assert.equal(r.headers.get('Location'),origin+target);
 }
 const html=await (await worker.fetch(request('/directory?category=Yoga'),e)).text();
 assert.match(html,/data-ads-approved="true"/);
 assert.match(html,/feed-ad-engine\.js/);
 assert.match(html,/id="age-accept" type="button">ENTER</);
 assert.doesNotMatch(html,/age-accept-no-ads|PayPal|view=ad-free|Viewing options/);
 assert.match(html,/at least 18 years old/);
});
test('previous acknowledgment from retired mode migrates to standard view',()=>{
 const old=simulateGate({accepted:JSON.stringify({mode:'ad-free',expires:Date.now()+86400000})});
 assert.equal(old.notice.hidden,true);assert.equal(old.saved.mode,'ads');assert.deepEqual(old.events,['eligible']);
 const home=simulateGate({pathname:'/'});home.callbacks['age-accept']();assert.equal(home.notice.hidden,true);assert.equal(home.saved.mode,'ads');
});

test('player defers thumbnails until acknowledgment and supports both click targets',()=>{
 const js=readFileSync(new URL('../public/directory-player.js',import.meta.url),'utf8');
 for(const entered of [false,true]){
  const notice={hidden:entered},callbacks={};
  const image={dataset:{previewSrc:'preview.jpg'},removeAttribute(){delete this.dataset.previewSrc}};
  const cards=['first','second'].map(id=>{const button={hidden:false},player={hidden:true,dataset:{clickSrc:id},removeAttribute(){delete this.src}},card={querySelector:s=>s==='[data-play-video]'?button:player};const trigger={closest:s=>s==='.feed-card'?card:trigger};return {button,player,trigger}});
  const document={getElementById:id=>id==="age-notice"?notice:null,querySelectorAll:()=>image.dataset.previewSrc?[image]:[],addEventListener:(ev,fn)=>{callbacks[ev]=fn}};
  runInNewContext(js,{document});const play=i=>callbacks.click({target:cards[i].trigger});
  if(!entered){play(0);assert.equal(image.src,undefined);assert.equal(cards[0].player.src,undefined);notice.hidden=true;callbacks['ytboob:acknowledged']()}
  assert.equal(image.src,'preview.jpg');play(0);assert.equal(cards[0].player.src,'first');assert.equal(cards[0].button.hidden,true);play(1);assert.equal(cards[0].player.src,undefined);assert.equal(cards[0].button.hidden,false);assert.equal(cards[1].player.src,'second');
 }
});
test('funnel events increment daily aggregates',async()=>{
 const db=new DatabaseSync(':memory:');
 const sql={exec(query,...args){const stmt=db.prepare(query);const rows=stmt.columns().length?stmt.all(...args):(stmt.run(...args),[]);return {toArray:()=>rows,one:()=>rows[0]}}};
 const counter=new Counter({storage:{sql,transactionSync:fn=>fn()}},{});
 const send=event=>counter.fetch(new Request('https://internal/',{method:'POST',body:JSON.stringify(event)}));
 try{for(const kind of ['eligible','adFree','adRequest','adRequest','adFilled'])assert.equal((await send({kind,minimal:true})).status,204);
 const totals=await (await send({kind:'read'})).json();assert.equal(totals.eligibleToday,1);assert.equal(totals.adFreeToday,1);assert.equal(totals.adRequestsToday,2);assert.equal(totals.adFilledToday,1)}finally{db.close()}
});
test('canonical aliases permanently redirect',async()=>{
 for(const [path,destination] of [['/index','/'],['/index.html','/'],['/directory/','/directory']]){
 const r=await worker.fetch(request(path),{});assert.equal(r.status,301);assert.equal(r.headers.get('Location'),origin+destination)}
});

test('Cloudflare analytics beacon is permitted when ads are disabled',async()=>{
 const e={...env(async()=>Response.json({rows:[],total:0,page:1,leaders:[]})),DIRECTORY_ADS_ENABLED:'true'};
 e.DIRECTORY_ADS_ENABLED='false';
 const r=await worker.fetch(request('/directory'),e);
 const csp=r.headers.get('Content-Security-Policy');
 assert.match(csp,/https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js/);
 assert.match(csp,/script-src-attr 'none'/);
 assert.match(csp,/object-src 'none'/);
 assert.doesNotMatch(csp,/tybacogytygogi|unsafe-inline|unsafe-eval/);
});


test('category SEO uses unique descriptive titles and visible editorial guidance',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Documentary'}],total:1,page:1,leaders:[]}));
 const r=await worker.fetch(request('/directory?category=Documentary'),e);const html=await r.text();
 assert.match(html,/<title>Documentary Videos and Original Creators/);
 assert.match(html,/How to use this collection/);
 assert.match(html,/href="\/browse-guide"/);
 assert.match(html,/rel="canonical" href="https:\/\/ytboob\.net\/directory\?category=Documentary"/);
 const sitemap=readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8');assert.match(sitemap,/\/browse-guide<\/loc>/);
});

test('OneTag is gated by both flags, excluded from JSON, and does not broaden frame policy', async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Documentary'}],total:1,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED='true';e.ONETAG_ENABLED='true';
 const r=await worker.fetch(request('/directory'),e);
 const html=await r.text();
 assert.match(html,/onetag-loader[.]js/);
 assert.match(r.headers.get('Content-Security-Policy'),/https:\/\/cdn[.]fozekikikiminu[.]com\/sdk\/v1\/dd[.]onetag[.]js/);
 assert.match(r.headers.get('Content-Security-Policy'),/frame-src https:\/\/www[.]youtube[.]com https:\/\/www[.]youtube-nocookie[.]com$/);
 const json=await worker.fetch(request('/directory?format=json'),e);
 assert.doesNotMatch(json.headers.get('Content-Security-Policy'),/fozekikikiminu/);
 for(const flags of [{DIRECTORY_ADS_ENABLED:'false',ONETAG_ENABLED:'true'},{DIRECTORY_ADS_ENABLED:'true',ONETAG_ENABLED:'false'}]){
   const off=await worker.fetch(request('/directory'),{...e,...flags});
   assert.doesNotMatch(await off.text(),/onetag-loader[.]js/);
   assert.doesNotMatch(off.headers.get('Content-Security-Policy'),/fozekikikiminu/);
 }
});
test('OneTag loads only once, after age acknowledgment, and respects explicit ad denial',()=>{
 const js=readFileSync(new URL('../public/onetag-loader.js',import.meta.url),'utf8');
 for(const denied of [false,true]){
  const notice={hidden:false},listeners={},scripts=[];
  const document={documentElement:{dataset:denied?{adConsent:'denied'}:{}},getElementById:id=>id==='age-notice'?notice:scripts.find(s=>s.id===id),createElement:()=>({dataset:{},setAttribute(){},addEventListener(){}}),head:{append:s=>scripts.push(s)},addEventListener:(name,fn)=>{listeners[name]=fn}};
  runInNewContext(js,{document,location:{pathname:'/directory'}});
  assert.equal(scripts.length,0);notice.hidden=true;listeners['ytboob:acknowledged']();listeners['ytboob:acknowledged']();
  assert.equal(scripts.length,denied?0:1);
  if(!denied)assert.equal(scripts[0].dataset.tsSpot,'40e34f9af1f84ab1a890e3dee4aaff41');
 }
});

test('Custom Native 5222262 mounts once on mobile and desktop',()=>{
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 for(const width of [375,728,1024]){
  const units=[],callbacks={},notice={hidden:false};
  const cards=Array.from({length:24},()=>({after(el){units.push(el)}}));
  const feed={clientWidth:width,querySelectorAll:()=>cards};
  const document={querySelector:()=>({dataset:{adFormats:'native,rectangle,additional'},querySelector:()=>feed}),getElementById:()=>notice,addEventListener:(ev,fn)=>{callbacks[ev]=fn},createElement:tag=>({tag,dataset:{},children:[],append(el){this.children.push(el)},setAttribute(){},addEventListener(){},removeEventListener(){}})};
  class MutationObserver{observe(){}disconnect(){}}
  runInNewContext(js,{document,window:{getComputedStyle:()=>({getPropertyValue:()=>'4'})},MutationObserver,setTimeout:()=>0,requestAnimationFrame:fn=>fn(),fetch:()=>Promise.resolve()});
  assert.equal(units.length,0);notice.hidden=true;callbacks['ytboob:acknowledged']({detail:{mode:'ads'}});callbacks['ytboob:acknowledged']({detail:{mode:'ads'}});
  const scripts=units.map(el=>el.children.find(c=>c.tag==='script'));
  const extra=scripts.filter(c=>c.dataset.tsSpot==='4bcd722c0cbf403f946d0a0a7afd2e94');
  assert.equal(extra.length,1);
  if(extra.length)assert.equal(extra[0].dataset.tsNativeResponsive,"true");
 }
});

test('desktop leaderboard 5222260 requires both switches and is excluded from JSON',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED='true';e.HEADER_BANNER_ENABLED='true';
 const html=await (await worker.fetch(request('/directory'),e)).text();
 assert.match(html,/data-ts-header-banner/);assert.match(html,/header-banner[.]js/);
 for(const flags of [{DIRECTORY_ADS_ENABLED:'false'},{HEADER_BANNER_ENABLED:'false'}]){
  assert.doesNotMatch(await (await worker.fetch(request('/directory'),{...e,...flags})).text(),/data-ts-header-banner|header-banner[.]js/);
 }
 assert.doesNotMatch(await (await worker.fetch(request('/directory?format=json'),e)).text(),/header-banner[.]js/);
});
test('desktop leaderboard requests once after age acknowledgment and only where it fits',()=>{
 const js=readFileSync(new URL('../public/header-banner.js',import.meta.url),'utf8');
 for(const [width,desktop,denied] of [[375,false,false],[700,true,false],[900,true,false],[900,true,true]]){
  const scripts=[],events=[],callbacks={},gate={hidden:false};
  const creative={append:el=>scripts.push(el)};
  const slot={hidden:true,dataset:{},parentElement:{clientWidth:width},querySelector:()=>creative};
  const document={querySelector:()=>slot,getElementById:()=>gate,documentElement:{dataset:denied?{adConsent:'denied'}:{}},createElement:()=>({dataset:{},setAttribute(){},addEventListener(){}}),addEventListener:(name,fn)=>callbacks[name]=fn};
  const window={matchMedia:()=>({matches:desktop}),addEventListener(){},removeEventListener(){}};
  runInNewContext(js,{document,window,setTimeout:()=>0,fetch:(_u,init)=>{events.push(JSON.parse(init.body).kind);return Promise.resolve()}});
  assert.equal(scripts.length,0);gate.hidden=true;callbacks['ytboob:acknowledged']();callbacks['ytboob:acknowledged']();
  const count=desktop&&width>=728&&!denied?1:0;
  assert.equal(scripts.length,count);assert.equal(events.length,count);
  if(count){assert.equal(scripts[0].dataset.tsSpot,'68b90fef7ac5493c84c140ff63db2156');assert.equal(slot.hidden,false);}
 }
});


test('directory content headings follow the main title and cards have level-two headings',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Skirt haul'}],total:1,page:1,leaders:[]}));
 const html=await (await worker.fetch(request('/directory?category=Skirt%20haul'),e)).text();
 assert.ok(html.indexOf('id="browse-videos"') < html.indexOf('id="contest-heading"'));
 assert.match(html,/<div class="feed-meta"><h2>/);
 assert.match(html,/fit, sizing and fabric/);
});


test('recovery configuration disables intrusive OneTag while retaining ordinary display',()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.vars.ONETAG_ENABLED,'false');
 assert.equal(config.vars.DIRECTORY_ADS_ENABLED,'true');
 assert.equal(config.vars.HEADER_BANNER_ENABLED,'true');
});
test('degraded catalog does not approve display ads',async()=>{
 const html=await (await worker.fetch(request('/directory'),{...outage,DIRECTORY_ADS_ENABLED:'true',ONETAG_ENABLED:'true',HEADER_BANNER_ENABLED:'true'})).text();
 assert.doesNotMatch(html,/data-ads-approved="true"|onetag-loader[.]js|header-banner[.]js/);
});

test('directory canonical aliases redirect without changing valid page content',async()=>{
 for(const [path,dest] of [
  ['/directory?category=Figure+drawing','/directory?category=Figure%20drawing'],
  ['/directory?page=1','/directory'],
  ['/directory?page=02&category=Yoga','/directory?category=Yoga&page=2'],
  ['/directory?category=&page=1','/directory']
 ]){
  const r=await worker.fetch(request(path),{});assert.equal(r.status,301);assert.equal(r.headers.get('Location'),origin+dest);
 }
});
test('tracking aliases remain indexable with clean canonical; search and excluded collections stay noindex',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 const r=await worker.fetch(request('/directory?category=Yoga&utm_source=newsletter&gclid=example'),e);
 const html=await r.text();assert.equal(r.status,200);assert.doesNotMatch(html,/<meta name="robots" content="noindex/);
 assert.ok(html.includes('rel="canonical" href="https://ytboob.net/directory?category=Yoga"'));
 for(const query of ['q=test','sort=recent','submission=added','category=Other','category=unknown','page=abc','page=0','category=Yoga&category=Film','unrecognized=1']){
  const a=await worker.fetch(request('/directory?'+query),e);assert.match(await a.text(),/noindex,follow/);
 }
 const json=await worker.fetch(request('/directory?format=json'),e);assert.equal(json.headers.get('X-Robots-Tag'),'noindex');
});

test('CSP permits exact and versioned Cloudflare Analytics beacon with or without ads',async()=>{
 for(const enabled of ['true','false']){
  const e={...env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]})),DIRECTORY_ADS_ENABLED:enabled};
  const r=await worker.fetch(request('/directory'),e);
  const policy=r.headers.get('Content-Security-Policy');
  const sources=policy.split(';').find(s=>s.trim().startsWith('script-src ')).trim().split(/\s+/).slice(1);
  assert.ok(sources.includes('https://static.cloudflareinsights.com/beacon.min.js'));
  assert.ok(sources.includes('https://static.cloudflareinsights.com/beacon.min.js/'));
  assert.ok(!sources.includes('https://static.cloudflareinsights.com'));
  assert.ok(!sources.includes('*'));
  assert.ok(!sources.includes("'unsafe-inline'"));
 }
});

test('stable navigation connects home, directory and relevant category collections',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Documentary'}],total:1,page:1,leaders:[]}));
 const html=await (await worker.fetch(request('/directory?category=Documentary'),e)).text();
 assert.match(html,/<a class="brand" href="\/" aria-label="YTBOOB home">/);
 assert.match(html,/<nav aria-label="Directory navigation"><a href="\/">YTBOOB home<\/a> · <a href="\/directory">All video collections<\/a>/);
 assert.match(html,/Related collections: <a href="\/directory\?category=Film">Film<\/a> · <a href="\/directory\?category=Photography">Photography<\/a>/);
 const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.match(home,/<nav aria-label="Main navigation"><a href="\/directory">Video directory<\/a>/);
 const main=await (await worker.fetch(request('/directory'),e)).text();
 assert.match(main,/Browse by topic to narrow the directory/);
});

test('topic guides use stable canonical paths and substantive source links',async()=>{
 for(const [path,cat] of [['/yoga/beginner-practice','Yoga'],['/yoga/morning-mobility','Yoga'],['/film/classic-cinema-scenes','Film']]){
  const response=await worker.fetch(request(path),{});
  assert.equal(response.status,200);const html=await response.text();
  assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'));
  assert.match(html,/BreadcrumbList/);assert.match(html,/id="age-notice"/);assert.match(html,/data-age-gated inert/);
  assert.ok(html.includes('/directory?category='+cat));assert.match(html,/Selected original sources/);
  assert.doesNotMatch(html,/noindex|feed-ad-engine[.]js|onetag-loader[.]js/);
  const parent=await worker.fetch(request('/directory?category='+cat),env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:cat}],total:1,page:1,leaders:[]})));
  assert.ok((await parent.text()).includes('href="'+path+'"'));
  const sitemap=readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8');assert.ok(sitemap.includes(origin+path+'</loc>'));
 }
});

test('publisher-attributed CSV subset is rendered with real source details and home links to topic guides',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'QR26ZzodW68',title:"The FBI's Most Targeted Band | Insane Clown Posse | Music Documentary",category:'Documentary'}],total:1,page:1,leaders:[]}));
 const html=await (await worker.fetch(request('/directory?category=Documentary'),e)).text();
 assert.match(html,/Inside The Music · YouTube upload 2025/);
 assert.match(html,/QR26ZzodW68/);
 const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 for(const path of ['/yoga/beginner-practice','/yoga/morning-mobility','/film/classic-cinema-scenes'])assert.ok(home.includes('href="'+path+'"'));
});

test('bulk import publishes valid same-origin records directly and accepts common JSON shapes',async()=>{
 const e=env(async(_url,init)=>{
  const event=JSON.parse(init.body);
  if(event.kind==="importPublishStatus")return Response.json({published:12,status:"live"});
  assert.equal(event.kind,"importPublishBatch");
  assert.equal(event.rows.length,3);
  assert.equal(event.rows[0].title,"Beginner yoga lesson");
  assert.equal(event.rows[1].id,"lmnopqrst");
  assert.match(event.rows[2].title,/Community video/);
  assert.equal(event.duplicates,1);
  assert.equal(event.rejected,1);
  return Response.json({published:3,duplicates:event.duplicates,rejected:event.rejected,status:"live"});
 });
 const good={video_id:"abcdefghijk",youtube_url:"https://www.youtube.com/watch?v=abcdefghijk",youtube_title:"Beginner yoga lesson"};
 const common={url:"https://youtu.be/lmnopqrst",title:"Music documentary"};
 const idOnly={id:"ABCDEFGHIJK"};
 const bad={url:"https://example.com/not-youtube",title:"Bad"};
 const post=(body,site=origin)=>request("/api/import-review",{method:"POST",headers:{Origin:site,"Content-Type":"application/json"},body:JSON.stringify(body)});
 assert.equal((await worker.fetch(post([good],"https://example.com"),e)).status,403);
 const published=await (await worker.fetch(post({videos:[good,good,common,idOnly,bad]}),e)).json();
 assert.deepEqual(published,{published:3,duplicates:1,rejected:1,status:"live"});
 const count=await (await worker.fetch(request("/api/import-review"),e)).json();assert.deepEqual(count,{published:12,status:"live"});
 const html=readFileSync(new URL('../public/import-review.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/select-all|pending review|Nothing published/);
 assert.match(html,/Publish uploaded records/);
});

test('universal import preview shows uploaded metadata before direct publication',()=>{
 const html=readFileSync(new URL('../public/import-review.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/import-review.js',import.meta.url),'utf8');
 assert.match(html,/id="show-all"/);assert.match(html,/id="all-records" hidden/);
 assert.match(js,/function unwrap/);assert.match(js,/flatMap/);assert.match(js,/td\.textContent=/);assert.match(js,/showAll\.addEventListener/);
});


test('v2 navigation preserves real routes and canonical directory rendering',async()=>{
 const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1,leaders:[]}));
 const html=await(await worker.fetch(request('/directory?category=Yoga'),e)).text();
 const home=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 for(const page of [html,home]){
  assert.match(page,/id="v2-sidebar"/);
  assert.match(page,/aria-label="Toggle navigation" aria-controls="v2-sidebar"/);
  assert.match(page,/href="\/directory\?sort=recent"/);
  assert.match(page,/href="\/directory#submit-video"/);
  assert.match(page,/v2-layout\.css/);
  assert.match(page,/v2-navigation\.js/);
  assert.match(page,/id="age-notice"/);
 }
 assert.match(html,/<link rel="canonical" href="https:\/\/ytboob\.net\/directory\?category=Yoga">/);
 assert.match(html,/class="feed-card"/);
});
test('v2 menu toggles, persists only desktop UI state and closes mobile navigation on Escape',()=>{
 const js=readFileSync(new URL('../public/v2-navigation.js',import.meta.url),'utf8');
 const callbacks={},attrs={},values={};let focused=false;
 const menu={hidden:true,setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,fn)=>callbacks[k]=fn,focus:()=>focused=true};
 const sidebar={hidden:false,querySelectorAll:()=>[],addEventListener:(k,fn)=>callbacks[k]=fn};
 const media={matches:false,addEventListener:(k,fn)=>callbacks[k]=fn};
 runInNewContext(js,{document:{querySelector:()=>menu,getElementById:()=>sidebar},window:{matchMedia:()=>media},localStorage:{getItem:k=>values[k],setItem:(k,v)=>values[k]=v},URL,location:{origin:'https://ytboob.net',pathname:'/directory',search:''}});
 assert.equal(menu.hidden,false);assert.equal(sidebar.hidden,false);assert.equal(attrs['aria-expanded'],'true');
 callbacks.click();assert.equal(sidebar.hidden,true);assert.equal(values['ytboob-sidebar-collapsed'],'1');
 media.matches=true;callbacks.change();assert.equal(sidebar.hidden,true);
 callbacks.click();assert.equal(sidebar.hidden,false);
 callbacks.keydown({key:'Escape'});assert.equal(sidebar.hidden,true);assert.equal(focused,true);
 assert.equal(values['ytboob-sidebar-collapsed'],'1');
});
