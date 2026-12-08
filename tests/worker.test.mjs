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
 assert.ok(html.includes('/age-notice.js?v=20261208-choice1'));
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
 assert.match(home,/id="age-accept" type="button">Enter with site ads</);
 assert.match(home,/id="age-accept-no-ads" type="button">Enter without site ads</);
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
  assert.equal(r.status,path==='/directory'?503:200);
  assert.doesNotMatch(r.headers.get('Content-Security-Policy'),/ads\.ytboob\.net|tybacogytygogi|unsafe-inline/);
 }
 const e=env(async()=>Response.json({rows:[],total:0,page:1,leaders:[]}));
 e.DIRECTORY_ADS_ENABLED="true";
 const r=await worker.fetch(request('/directory'),e);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com;/);
 assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self' https:\/\/cdn\.tybacogytygogi\.com\/sdk\/v1\/ https:\/\/jssdk\.tybacogytygogi\.com;/);
 assert.doesNotMatch(r.headers.get('Content-Security-Policy'),/unsafe-inline|frame-src[^;]*tybacogytygogi/);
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


test('TrafficStars inserts its two native tags only after complete video rows',async()=>{
 const {runInNewContext}=await import('node:vm');
 const js=readFileSync(new URL('../public/feed-ad-engine.js',import.meta.url),'utf8');
 assert.doesNotMatch(js,/createElement\(["']iframe|\/ad-frame\/|ads\.ytboob|window\.open|setTimeout|clientWidth/);
 for(const [columns,count] of [[2,24],[3,24],[4,24],[2,4],[3,2]]){
   const notice={hidden:false}, children=[], after=[];
   const cards=Array.from({length:count},(_,i)=>({after:el=>{children.push(el); after.push(i);}}));
   const feed={querySelectorAll:()=>cards};
   let acknowledge;
   const document={
     querySelector:()=>({dataset:{adFormats:'native,rectangle'},querySelector:()=>feed}),
     getElementById:id=>id==='age-notice'?notice:{addEventListener:(ev,cb)=>{assert.equal(ev,'click');acknowledge=cb;}},
     createElement:tag=>({tag,dataset:{},children:[],append(el){this.children.push(el);},setAttribute(){},addEventListener(){}})
   };
   runInNewContext(js,{document,window:{getComputedStyle:()=>({getPropertyValue:()=>String(columns)})},requestAnimationFrame:fn=>fn()});
   assert.equal(children.length,0);
   notice.hidden=true; acknowledge(); acknowledge();
   const expected=count<=columns?[]:count>3*columns?[columns-1,3*columns-1]:[columns-1];
   assert.equal(children.length,expected.length);
   assert.deepEqual(after,expected);
   const tags=children.map(el=>el.children.find(c=>c.tag==='script'));
   assert.deepEqual(tags.map(c=>c.dataset.tsSpot),['eb6a84516c254c2297d622c8050dfa9c','80145ad65c77449f840df93bf96c05cf'].slice(0,expected.length));
   for(const tag of tags){
     assert.equal(tag.dataset.tsNativeResponsive,'true');
     assert.equal(tag.src,'https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js');
   }
 }
});

test('production prioritizes the two registered native placement positions',async()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.vars.DIRECTORY_AD_FORMATS,"native,rectangle");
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
test('overlay starts inert and unlocks only with existing acknowledgment or Enter', async()=>{
  const {runInNewContext}=await import('node:vm');
  const js=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
  for(const accepted of [false,true]){
    const notice={hidden:false};
    let inert=true, focused=false, enter, saved=false, telemetry=0;
    const shell={removeAttribute(name){assert.equal(name,'inert'); inert=false}};
    const button={focus(){focused=true},addEventListener(event,fn){assert.equal(event,'click');enter=fn}};
    const document={
      getElementById:id=>id==='age-notice'?notice:id==='age-accept'?button:null,
      querySelector:s=>s==='[data-age-gated]'?shell:null,
      querySelectorAll:()=>[]
    };
    runInNewContext(js,{document,location:{pathname:'/directory',search:'',hash:''},
      sessionStorage:{getItem:()=>accepted?'yes':null,setItem(){saved=true}},
      fetch:()=>{telemetry++;return Promise.resolve()}});
    if(!accepted){
      assert.ok(inert); assert.ok(!notice.hidden); assert.ok(focused);assert.equal(telemetry,0);
      enter(); assert.ok(saved);
    }
    assert.ok(!inert); assert.ok(notice.hidden); assert.equal(telemetry,1);
  }
});

test('optional PayPal mode keeps default ads and strips all site ad code in the alternate view', async()=>{
  const rows=[{id:'abcdefghijk',title:'Example',category:'Yoga'}];
  const e={...env(async()=>Response.json({rows,total:48,page:1,leaders:[]})),DIRECTORY_ADS_ENABLED:'true',
    DIRECTORY_SUPPORT_URL:'https://www.paypal.com/donate?hosted_button_id=EXAMPLE123'};
  const standard=await worker.fetch(request('/directory?category=Yoga'),e);
  const html=await standard.text();
  assert.match(html,/data-ads-approved="true"/);
  assert.match(html,/feed-ad-engine\.js/);
  assert.match(html,/src="\/directory-player\.js\?v=1"/);
  assert.match(html,/category=Yoga&amp;view=ad-free/);
  assert.doesNotMatch(html,/Support with PayPal/);
  const alternate=await worker.fetch(request('/directory?category=Yoga&view=ad-free'),e);
  const preview=await alternate.text();
  assert.equal(alternate.status,200);
  assert.match(preview,/class="feed-card"/);
  assert.match(preview,/src="\/directory-player\.js\?v=1"/);
  assert.match(preview,/data-click-src="https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?autoplay=1"/);
  assert.match(preview,/inert data-age-gated/);
  assert.match(preview,/https:\/\/www\.paypal\.com\/donate\?hosted_button_id=EXAMPLE123/);
  assert.match(preview,/name="view" value="ad-free"/);
  assert.match(preview,/page=2&amp;view=ad-free/);
  assert.match(preview,/rel="canonical" href="https:\/\/ytboob\.net\/directory\?category=Yoga"/);
  assert.match(preview,/name="robots" content="noindex,follow"/);
  assert.doesNotMatch(preview,/data-ads-approved|directory-ads\.js|feed-ad-engine\.js/);
  assert.doesNotMatch(alternate.headers.get('content-security-policy') || '',/tybacogytygogi/);
  assert.match(preview,/action="\/directory\?view=ad-free"/);
});
test('ad-free switch is disabled for missing or invalid support link', async()=>{
  const e={...env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1})),DIRECTORY_ADS_ENABLED:'true'};
  for (const url of [undefined,'http://www.paypal.com/donate?hosted_button_id=EXAMPLE123','https://www.paypal.com.evil.example/donate?hosted_button_id=EXAMPLE123','https://www.paypal.com/donate?business=example@example.com']) {
    const r=await worker.fetch(request('/directory?view=ad-free'),{...e,DIRECTORY_SUPPORT_URL:url});
    const body=await r.text();
    assert.match(body,/data-ads-approved="true"/);
    assert.doesNotMatch(body,/Support with PayPal|Viewing options/);
  }
});

test('ad-free support accepts a current PayPal payment link and drops tracking parameters', async()=>{
  const e={...env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1})),DIRECTORY_ADS_ENABLED:'true'};
  const r=await worker.fetch(request('/directory?view=ad-free'),{...e,DIRECTORY_SUPPORT_URL:'https://www.paypal.com/ncp/payment/EXAMPLE123?tracking=ignore'});
  const html=await r.text();
  assert.match(html,/href="https:\/\/www\.paypal\.com\/ncp\/payment\/EXAMPLE123"/);
  assert.doesNotMatch(html,/feed-ad-engine\.js|tracking=ignore/);
  const fake=await worker.fetch(request('/directory?view=ad-free'),{...e,DIRECTORY_SUPPORT_URL:'https://example.com/ncp/payment/EXAMPLE123'});
  assert.match(await fake.text(),/data-ads-approved="true"/);
});

test('age screen advertises both choices only on the directory when the alternate view is enabled',async()=>{
  const e=env(async()=>Response.json({rows:[{id:'abcdefghijk',title:'Example',category:'Yoga'}],total:1,page:1}));
  const regular=(await (await worker.fetch(request('/directory'),e)).text()).split('</section>')[0];
  assert.match(regular,/>ENTER</);
  assert.doesNotMatch(regular,/age-accept-no-ads/);
  const turnedOn={...e,DIRECTORY_SUPPORT_URL:'https://www.paypal.com/ncp/payment/EXAMPLE123'};
  for(const path of ['/directory','/directory?view=ad-free']){
    const gate=(await (await worker.fetch(request(path),turnedOn)).text()).split('</section>')[0];
    assert.match(gate,/at least 18 years old/);
    assert.match(gate,/>Enter with site ads</);
    assert.match(gate,/>Enter without site ads</);
  }
});
test('age screen routes both choices only after acknowledgment and preserves filters',()=>{
  const js=readFileSync(new URL('../public/age-notice.js',import.meta.url),'utf8');
  for(const [pathname,search,choice,destination] of [
    ['/','', 'age-accept-no-ads','/directory?view=ad-free#submit-video'],
    ['/','', 'age-accept','/directory'],
    ['/directory','?category=Yoga&page=2','age-accept-no-ads','/directory?category=Yoga&page=2&view=ad-free#submit-video'],
    ['/directory','?category=Yoga&view=ad-free&page=2','age-accept','/directory?category=Yoga&page=2#submit-video'],
    ['/directory','?view=ad-free','age-accept-no-ads',null],
    ['/directory','','age-accept',null],
  ]){
    const notice={hidden:false};const callbacks={};let saved=false,redirected=null;
    const document={getElementById:id=>id==='age-notice'?notice:id.startsWith('age-accept')?{addEventListener:(_,cb)=>{callbacks[id]=cb}}:null,querySelector:()=>null,querySelectorAll:()=>[]};
    const location={pathname,search,hash:'#submit-video',replace(to){assert.ok(saved);redirected=to}};
    runInNewContext(js,{document,location,URLSearchParams,sessionStorage:{getItem:()=>null,setItem(){saved=true}},fetch:()=>Promise.resolve()});
    assert.equal(redirected,null);assert.equal(saved,false);assert.equal(notice.hidden,false);
    callbacks[choice]();assert.ok(saved);assert.equal(redirected,destination);
    if(destination && pathname==='/directory') assert.equal(notice.hidden,false);
    if(!destination) assert.equal(notice.hidden,true);
  }
});

test('shared directory player loads only after the age gate and switches clips',()=>{
  const js=readFileSync(new URL('../public/directory-player.js',import.meta.url),'utf8');
  for (const entry of ['age-accept','age-accept-no-ads','already-entered']) {
    const notice={hidden:entry==='already-entered'};
    const callbacks={};
    const image={dataset:{previewSrc:'preview.jpg'},removeAttribute(name){assert.equal(name,'data-preview-src'); delete this.dataset.previewSrc;}};
    const buttons=['first','second'].map(id=>({hidden:false,
      nextElementSibling:{hidden:true,dataset:{clickSrc:id},removeAttribute(name){assert.equal(name,'src'); delete this.src;}},
      addEventListener(_,click){this.play=click;}
    }));
    const document={
      getElementById:id=>id==='age-notice'?notice:{addEventListener(_,callback){callbacks[id]=callback;}},
      querySelectorAll:selector=>selector==='img[data-preview-src]'?(image.dataset.previewSrc?[image]:[]):buttons
    };
    runInNewContext(js,{document});
    if (entry!=='already-entered') {
      callbacks[entry](); // A cross-mode click leaves this page gated as it redirects.
      buttons[0].play();
      assert.equal(image.src,undefined);
      assert.equal(buttons[0].nextElementSibling.src,undefined);
      notice.hidden=true;
      callbacks[entry]();
    }
    assert.equal(image.src,'preview.jpg');
    buttons[0].play();
    assert.equal(buttons[0].nextElementSibling.src,'first');
    assert.equal(buttons[0].nextElementSibling.hidden,false);
    assert.equal(buttons[0].hidden,true);
    buttons[1].play();
    assert.equal(buttons[0].nextElementSibling.src,undefined);
    assert.equal(buttons[0].hidden,false);
    assert.equal(buttons[1].nextElementSibling.src,'second');
  }
});
