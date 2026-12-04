import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {harvest,parseAtom,seedList} from '../harvester/worker.mjs';
const channel='UC'+'a'.repeat(22);
const entry=(id,title='Yoga practice')=>'<entry><yt:videoId>'+id+'</yt:videoId><yt:channelId>'+channel+'</yt:channelId><title>'+title+'</title><published>2026-12-01T00:00:00Z</published></entry>';
const xml=(...entries)=>'<feed>'+entries.join('')+'</feed>';
test('feed parser validates ID, channel, title and timestamp',()=>{
 const rows=parseAtom(xml(entry('abcdefghijk','Yoga &amp; Pilates'),entry('bad'),entry('12345678901','Kids yoga')),channel);
 assert.equal(rows.length,1);assert.equal(rows[0].title,'Yoga & Pilates');
 assert.deepEqual(parseAtom('<!DOCTYPE feed>'+xml(entry('abcdefghijk')),channel),[]);
 assert.throws(()=>seedList('["not-a-channel"]'));
});
test('disabled configuration performs no requests',async()=>{
 assert.deepEqual(await harvest({},{fetcher:()=>{throw Error('unexpected fetch')}}),{status:'disabled',requests:0,queued:0});
});
test('harvest deduplicates, uses real sqlite constraints, and never publishes',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../harvester/schema.sql',import.meta.url),'utf8'));
 const d1={prepare(sql){return{bind(...args){return{all:async()=>({results:db.prepare(sql).all(...args)}),run:()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})}}}},batch:async stmts=>stmts.map(x=>x.run())};
 let calls=0;
 const fetcher=async url=>{calls++;return url.includes('/feeds/')?new Response(xml(entry('abcdefghijk'),entry('12345678901'))):Response.json({type:'video',title:'Yoga practice'})};
 const env={AUTHORIZED_FEED_POLLING:'true',APPROVED_CHANNEL_IDS:JSON.stringify([channel]),REVIEW_DB:d1};
 try{
  const first=await harvest(env,{fetcher,knownIds:['12345678901']});
  assert.equal(first.queued,1);assert.equal(first.requests,2);
  const second=await harvest(env,{fetcher,knownIds:['12345678901']});
  assert.equal(second.queued,0);assert.equal(second.requests,1);
  assert.equal(db.prepare('SELECT review_status FROM review_queue').get().review_status,'pending');
  assert.equal(calls,3);
 }finally{db.close()}
});
test('external request limit counts failures and feeds',async()=>{
 const channels=Array.from({length:8},(_,i)=>'UC'+String(i).repeat(22));
 const d1={prepare(){return{bind(){return{all:async()=>({results:[]})}}}}};
 const fetcher=async url=>{
  if(!url.includes('/feeds/'))return new Response('',{status:503});
  const ch=new URL(url).searchParams.get('channel_id');
  return new Response(xml(...Array.from({length:15},(_,i)=>entry(ch.slice(2,3)+String(i).padStart(10,'0')).replace(channel,ch))));
 };
 const r=await harvest({AUTHORIZED_FEED_POLLING:'true',APPROVED_CHANNEL_IDS:JSON.stringify(channels),REVIEW_DB:d1},{fetcher,now:0});
 assert.equal(r.requests,40);assert.equal(r.queued,0);assert.equal(r.failed,32);
});
