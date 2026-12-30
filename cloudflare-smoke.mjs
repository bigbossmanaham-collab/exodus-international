import assert from 'node:assert/strict';
import worker from './dist/worker.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
function makeDB(){const db=new DatabaseSync(':memory:');for(const f of ['0000_records.sql','0001_shipment_indexes.sql','0002_oauth.sql','0003_order_lifecycle.sql'])db.exec(readFileSync(f,'utf8'));function prep(q){let vals=[];return{bind(...v){vals=v;return this},async first(){return db.prepare(q).get(...vals)||null},async run(){return db.prepare(q).run(...vals)},async all(){return {results:db.prepare(q).all(...vals)}}}}return {prepare:prep,async batch(list){db.exec('BEGIN');try{const results=[];for(const q of list)results.push(await q.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}}}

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
// Account history is restricted to the authenticated email, never a supplied query or header.
// Firebase password login is mocked only; production must configure a Firebase API key.
env.FIREBASE_API_KEY='mock-firebase';
globalThis.fetch=async(url,options)=>{
 const u=new URL(url),body=JSON.parse(options.body);
 assert.equal(u.hostname,'identitytoolkit.googleapis.com');
 if(u.pathname.endsWith(':signUp'))return Response.json({idToken:'mock-firebase-token'});
 if(u.pathname.endsWith(':update'))return Response.json({idToken:'mock-firebase-token'});
 if(u.pathname.endsWith(':sendOobCode'))return Response.json({email:'qa@example.invalid'});
 if(u.pathname.endsWith(':signInWithPassword'))return Response.json({idToken:body.email==='qa@example.invalid'?'verified-token':body.email==='other@example.invalid'?'other-token':'unverified-token'});
 if(u.pathname.endsWith(':lookup'))return Response.json({users:[{localId:'mock-'+body.idToken,email:body.idToken==='verified-token'?'qa@example.invalid':body.idToken==='other-token'?'other@example.invalid':'unverified@example.invalid',emailVerified:body.idToken!=='unverified-token',displayName:'QA'}]});
 throw Error('Unexpected mock operation');
};
const post=(path,body,cookie)=>request(path,{method:'POST',headers:{'content-type':'application/json',origin,...(cookie?{cookie}:{})},body:JSON.stringify(body)});
assert.equal((await request('/auth/orders')).status,401);
assert.equal((await request('/auth/password/login',{method:'POST',headers:{'content-type':'application/json',origin:'https://other.invalid'},body:'{}'})).status,403);
assert.equal((await post('/auth/password/register',{name:'QA',email:'qa@example.invalid',password:'mock-password-123'})).status,201);
assert.equal((await post('/auth/password/login',{email:'unverified@example.invalid',password:'mock-password-123'})).status,403);
const passwordLogin=await post('/auth/password/login',{email:'qa@example.invalid',password:'mock-password-123'});
assert.equal(passwordLogin.status,200);
const accountCookie=asCookie(passwordLogin,'__Host-exodus_session'),accountHeaders={cookie:accountCookie};
assert.equal((await json('/auth/session',{headers:accountHeaders})).user.admin,false);
const original=(await json('/auth/orders',{headers:accountHeaders})).records;
assert.equal(original.length,1);
const requestResult=await post('/api/requests',{kind:'quote',name:'QA',email:'other@example.invalid',company:'Test',country:'Ghana',division:'Sports',product:'Cricket ball',quantity:'10',message:'Test only'},accountCookie);
assert.equal(requestResult.status,201);
const ref=(await requestResult.json()).reference;
assert.equal((await json('/auth/orders',{headers:accountHeaders})).records.length,2);
assert.equal((await request('/auth/orders/'+ref,{headers:accountHeaders})).status,200);
const otherLogin=await post('/auth/password/login',{email:'other@example.invalid',password:'mock-password-123'});
const otherHeaders={cookie:asCookie(otherLogin,'__Host-exodus_session')};
assert.equal((await json('/auth/orders?email=qa@example.invalid',{headers:otherHeaders})).records.length,0);
assert.equal((await request('/auth/orders/'+ref,{headers:otherHeaders})).status,404);
globalThis.fetch=realFetch;
console.log('PASS: account history, enforced verified identity, cross-account isolation, password registration and verification (mocked).');

// Actual order lifecycle: only a verified admin can advance one status at a time.
globalThis.fetch=async(url,options)=>{
 const u=new URL(url);
 if(u.host==='oauth2.googleapis.com')return Response.json({access_token:'token'});
 if(u.host==='openidconnect.googleapis.com')return Response.json({sub:'admin',email:'qa@example.invalid',email_verified:true,name:'Test Operator'});
 throw Error('Unexpected mock');
};
const startOrderAdmin=await request('/auth/google'), targetOrderAdmin=new URL(startOrderAdmin.headers.get('location'));
const adminSession=await request('/auth/google/callback?state='+targetOrderAdmin.searchParams.get('state')+'&code=mock',{headers:{cookie:asCookie(startOrderAdmin,'__Host-exodus_oauth')}});
const adminCookie=asCookie(adminSession,'__Host-exodus_session');
const order=await post('/api/requests',{kind:'order',name:'Buyer',email:'qa@example.invalid',company:'Test club',country:'Ghana',division:'Sports',product:'Women’s volleyball kits',quantity:'100',message:'Synthetic test'},accountCookie);
assert.equal(order.status,201);
const orderRef=(await order.json()).reference;
const path='/api/admin/records/'+orderRef;
const patch=(status,extra={},cookie=adminCookie)=>request(path,{method:'PATCH',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify({status,carrier:'',eta:'',note:'Test event',...extra})});
assert.equal((await patch('Delivered',{verified:true})).status,400);
assert.equal((await patch('Awaiting confirmation',{},accountCookie)).status,403);
assert.equal((await patch('Awaiting confirmation')).status,200);
assert.equal((await patch('Payment verified')).status,400);
assert.equal((await patch('Payment verified',{verified:true})).status,200);
assert.equal((await patch('Confirmed',{verified:true})).status,200);
assert.equal((await patch('Processing')).status,200);
assert.equal((await patch('Dispatched',{verified:true})).status,400);
assert.equal((await patch('Dispatched',{verified:true,carrier:'Test Carrier',tracking_number:'TEST-123',tracking_url:'javascript:alert(1)'})).status,400);
assert.equal((await patch('Dispatched',{verified:true,carrier:'Test Carrier',tracking_number:'TEST-123',tracking_url:'https://example.invalid/track/TEST-123'})).status,200);
const tracked=await post('/api/track',{reference:orderRef,email:'qa@example.invalid'});
assert.equal(tracked.status,200);
const details=(await tracked.json()).record;
assert.equal(details.status,'Dispatched');
assert.equal(details.tracking_number,'TEST-123');
assert.equal(details.quantity,'100');
assert.equal(details.country,'Ghana');
assert.ok(details.dispatched_at);
assert.equal(details.events.length,6);
assert.equal((await request('/auth/orders/'+orderRef,{headers:otherHeaders})).status,404);
assert.equal((await patch('In transit',{carrier:'Test Carrier',tracking_number:'TEST-123'})).status,200);
assert.equal((await patch('Delivered',{carrier:'Test Carrier',tracking_number:'TEST-123'})).status,400);
assert.equal((await patch('Delivered',{verified:true,carrier:'Test Carrier',tracking_number:'TEST-123'})).status,200);
globalThis.fetch=realFetch;
console.log('PASS: verified lifecycle, transition enforcement, shipment evidence and tracking privacy.');
