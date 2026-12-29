import assert from 'node:assert/strict';
import worker from './dist/worker.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
function makeDB(){const db=new DatabaseSync(':memory:');for(const f of ['0000_records.sql','0001_shipment_indexes.sql','0002_oauth.sql'])db.exec(readFileSync(f,'utf8'));function prep(q){let vals=[];return{bind(...v){vals=v;return this},async first(){return db.prepare(q).get(...vals)||null},async run(){return db.prepare(q).run(...vals)},async all(){return {results:db.prepare(q).all(...vals)}}}}return {prepare:prep,async batch(list){db.exec('BEGIN');try{for(const q of list)await q.run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}}

import fs from 'node:fs/promises';
const origin='https://exodus-international.bigbossmanaham.workers.dev';
const env={DB:makeDB(),SITE_ORIGIN:origin,GOOGLE_CLIENT_ID:'mock-google-id',GOOGLE_CLIENT_SECRET:'mock-google-secret',GITHUB_CLIENT_ID:'mock-github-id',GITHUB_CLIENT_SECRET:'mock-github-secret',ADMIN_EMAIL:'qa@example.invalid',PUBLIC_ASSETS:{fetch:async r=>new Response(await fs.readFile('dist/public'+(new URL(r.url).pathname==='/'?'/index.html':new URL(r.url).pathname)))}};
const request=(p,o={})=>worker.fetch(new Request(origin+p,o),env);
const asCookie=(r,name)=>r.headers.getSetCookie().find(c=>c.startsWith(name+'=')).split(';')[0];
const json=async(p,o)=>await (await request(p,o)).json();
assert.equal((await request('/')).status,200);
assert.equal((await request('/assets/brand.svg')).status,200);
assert.equal((await json('/api/health')).catalogueEntries,400);
assert.equal((await request('/api/admin/records',{headers:{'oai-authenticated-user-id':'spoof','oai-authenticated-user-email':env.ADMIN_EMAIL}})).status,403);
assert.equal((await json('/auth/session')).user,null);
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{
 const u=new URL(url);
 if(u.host==='oauth2.googleapis.com'||u.pathname==='/login/oauth/access_token')return Response.json({access_token:'mock-provider-token'});
 if(u.host==='openidconnect.googleapis.com')return Response.json({sub:'test-subject',email:'qa@example.invalid',email_verified:true,name:'Test Operator'});
 if(u.pathname==='/user')return Response.json({id:123,login:'qa',name:'Test Operator'});
 if(u.pathname==='/user/emails')return Response.json([{primary:true,verified:true,email:'qa@example.invalid'}]);
 throw Error('unexpected request '+u);
};
for(const p of ['google','github']){
 const start=await request('/auth/'+p);
 assert.equal(start.status,303);
 const target=new URL(start.headers.get('location'));assert.equal(target.searchParams.get('redirect_uri'),origin+'/auth/'+p+'/callback');
 const stateCookie=asCookie(start,'__Host-exodus_oauth');
 const state=target.searchParams.get('state');
 const url='/auth/'+p+'/callback?state='+state+'&code=test';
 assert.match((await request(url)).headers.get('location'),/auth_error/);
 const finish=await request(url,{headers:{cookie:stateCookie}});
 assert.equal(finish.headers.get('location'),origin+'/#account');
 const sessionCookie=asCookie(finish,'__Host-exodus_session');
 const headers={cookie:sessionCookie};
 assert.equal((await json('/auth/session',{headers})).user.email,env.ADMIN_EMAIL);
 assert.equal((await request('/api/admin/records',{headers})).status,200);
 assert.match((await request(url,{headers:{cookie:stateCookie}})).headers.get('location'),/auth_error/);
 assert.equal((await request('/auth/logout',{method:'POST',headers:{...headers,origin:'https://evil.invalid'}})).status,403);
 assert.equal((await request('/auth/logout',{method:'POST',headers:{...headers,origin}})).status,204);
 assert.equal((await json('/auth/session',{headers})).user,null);
}
// Ensure transport failures surface a safe, useful diagnostic without sensitive material.
const logs=[], savedError=console.error, savedWarn=console.warn;
try{
 console.error=(...args)=>logs.push(args);console.warn=(...args)=>logs.push(args);
 globalThis.fetch=async()=>{throw new TypeError('Network connection lost: sensitive-test-value')};
 const begin=await request('/auth/google'),target=new URL(begin.headers.get('location'));
 const reply=await request('/auth/google/callback?state='+target.searchParams.get('state')+'&code=private-test-code',{headers:{cookie:asCookie(begin,'__Host-exodus_oauth')}});
 assert.match(reply.headers.get('location'),/auth_error=network/);
 assert.match(JSON.stringify(logs),/transport-failure/);
 assert.match(JSON.stringify(logs),/google-token/);
 assert.match(JSON.stringify(logs),/connection/);
 assert.doesNotMatch(JSON.stringify(logs),/sensitive-test-value|private-test-code|mock-google-secret/);
}finally{console.error=savedError;console.warn=savedWarn;}
globalThis.fetch=realFetch;
assert.equal((await request('/api/requests',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify({kind:'quote',name:'QA',email:'qa@example.invalid',company:'Test',country:'Ghana',division:'Sports',product:'Football',quantity:'10',message:'Test only'})})).status,201);
console.log('PASS: assets, catalogue, D1-schema simulation, both mocked OAuth flows, single-use state, session logout, admin anti-spoofing, quote persistence.');
