import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './dist/worker.mjs';
const db=new DatabaseSync(':memory:');db.exec(readFileSync('0000_records.sql','utf8'));
const DB={prepare(q){let params=[];return{bind(...v){params=v;return this},async first(){return db.prepare(q).get(...params)||null},async run(){return db.prepare(q).run(...params)}}}};
const origin='https://exodus-international.exodus-trade.workers.dev';
let aiCalls=0;const env={DB,AI:{async run(model,args){assert.equal(model,'@cf/meta/m2m100-1.2b');aiCalls++;return {translated_text:args.target_lang+': '+args.text}}}};
const call=(body,options={})=>worker.fetch(new Request(origin+'/api/public-translation',{method:'POST',headers:{origin,'Content-Type':'application/json','cf-connecting-ip':'192.0.2.1',...options.headers},body:JSON.stringify(body)}),env);
for(const [language,name] of [['de','german'],['it','italian'],['fr','french'],['ar','arabic']]){
 const r=await call({language,texts:['Explore the catalogue','private@example.invalid']});assert.equal(r.status,200);assert.deepEqual((await r.json()).translations,[name+': Explore the catalogue',null]);
}
assert.equal(aiCalls,4);
await call({language:'de',texts:['Explore the catalogue']});assert.equal(aiCalls,4,'D1 cache');
assert.equal((await call({language:'ur',texts:['Hello']})).status,400);
assert.equal((await call({language:'de',texts:['Hello']},{headers:{origin:'https://other.invalid'}})).status,403);
db.prepare('UPDATE rate_limits SET count=? WHERE rate_key=?').run(65000,'exodus-public-translation-budget-v2');
const denied=await call({language:'de',texts:['Uncached content']});assert.deepEqual((await denied.json()).translations,[null]);assert.equal(aiCalls,4,'budget cap');
const html=readFileSync('dist/public/index.html','utf8');for(const lang of ['en','de','fr','it','ar'])assert.ok(html.includes('value="'+lang+'"'));
console.log('PASS: four translation targets, cache reuse, privacy filter, origin protection, daily budget, five language choices.');
