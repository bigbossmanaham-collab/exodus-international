// OAuth is performed on the Worker; no client secrets or access tokens are returned to the browser.
const authCookie='__Host-exodus_session', stateCookie='__Host-exodus_oauth';
const originOf=env=>env.SITE_ORIGIN||'https://exodus-international.exodus-trade.workers.dev';
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
async function shaHex(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('')}
async function pkceChallenge(value){return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
function readCookie(req,name){const v=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1);return /^[a-f0-9]{64}$/.test(v||'')?v:null}
const cookie=(name,value,maxAge)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+maxAge;
const providerConfig=(env,p)=>p==='google'?{id:env.GOOGLE_CLIENT_ID,secret:env.GOOGLE_CLIENT_SECRET,authorize:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',scope:'openid email profile'}:p==='github'?{id:env.GITHUB_CLIENT_ID,secret:env.GITHUB_CLIENT_SECRET,authorize:'https://github.com/login/oauth/authorize',token:'https://github.com/login/oauth/access_token',scope:'read:user user:email'}:null;
const providerReady=(env,p)=>Boolean(env.DB&&providerConfig(env,p)?.id&&providerConfig(env,p)?.secret);
const callback=(env,p)=>originOf(env)+'/auth/'+p+'/callback';
const authHeaders=()=>new Headers({'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'});
function redirect(location,cookies=[]){const h=authHeaders();h.set('location',location);for(const c of cookies)h.append('set-cookie',c);return new Response(null,{status:303,headers:h})}
class OAuthFailure extends Error{constructor(reason){super(reason);this.reason=reason}}
function authError(env,reason='service'){return redirect(originOf(env)+'/?auth_error='+encodeURIComponent(reason)+'#account',[cookie(stateCookie,'',0)])}
async function session(req,env){const token=readCookie(req,authCookie);if(!token||!env.DB)return null;return env.DB.prepare('SELECT provider,provider_user_id,email,name FROM auth_sessions WHERE token_hash=? AND expires_at>?').bind(await shaHex(token),Date.now()).first()}
const adminUser=(user,env)=>Boolean(user&&['google','github'].includes(user.provider)&&env.ADMIN_EMAIL&&user.email.toLowerCase()===String(env.ADMIN_EMAIL).trim().toLowerCase());
async function revoke(req,env){const token=readCookie(req,authCookie);if(token&&env.DB)await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await shaHex(token)).run()}
// Logs use constant labels only. Never log the error message, provider body, URL, code or token.
function transportClass(e){
 const m=String(e?.message||'').toLowerCase();
 if(e?.name==='AbortError'||e?.name==='TimeoutError'||/timed? ?out|deadline/.test(m))return 'timeout';
 if(/redirect/.test(m))return 'redirect';
 if(/dns|resolve host|name resolution/.test(m))return 'dns';
 if(/tls|ssl|certificate/.test(m))return 'tls';
 if(/blocked|forbidden|not allowed|denied|disallowed/.test(m))return 'blocked';
 if(/connection reset|connection lost|connection refused|socket|network/.test(m))return 'connection';
 if(/subrequest|limit exceeded|too many requests/.test(m))return 'limit';
 if(/not a function|not defined|not implemented|unsupported/.test(m))return 'runtime';
 if(/invalid|malformed/.test(m))return 'invalid';
 if(/internal error/.test(m))return 'internal';
 return e?.name==='TypeError'?'type-error':'other';
}
async function providerFetch(url,options,step){
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),12000);
 try{
  // Never follow redirects with OAuth credentials or bearer authentication.
  const res=await fetch(url,{...options,redirect:'manual',signal:control.signal});
  if(res.status>=300&&res.status<400){console.error('EXODUS_OAUTH',{step,reason:'unexpected-redirect',status:res.status});throw new OAuthFailure('provider')}
  let data;
  try{data=await res.json()}catch{console.error('EXODUS_OAUTH',{step,reason:'non-json-response',status:res.status});throw new OAuthFailure('provider')}
  if(!res.ok){const reason=res.status===401||data?.error==='invalid_client'||data?.error==='incorrect_client_credentials'?'credentials':'provider';console.error('EXODUS_OAUTH',{step,reason,status:res.status});throw new OAuthFailure(reason)}
  if(!data||typeof data!=='object'){console.error('EXODUS_OAUTH',{step,reason:'unexpected-response',status:res.status});throw new OAuthFailure('provider')}
  console.info('EXODUS_OAUTH',{step,reason:'response-ok',status:res.status});return data;
 }catch(e){
  if(e instanceof OAuthFailure)throw e;
  console.error('EXODUS_OAUTH',{step,reason:'transport-failure',classification:transportClass(e)});
  throw new OAuthFailure('network')
 }finally{clearTimeout(timer)}
}
async function exchange(env,p,code,verifier){const c=providerConfig(env,p);const token=await providerFetch(c.token,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded','accept':'application/json','user-agent':'EXODUS-International-OAuth'},body:new URLSearchParams({client_id:c.id,client_secret:c.secret,code,code_verifier:verifier,redirect_uri:callback(env,p),grant_type:'authorization_code'}).toString()},p+'-token');
 if(typeof token.access_token!=='string'||!token.access_token||token.error){const reason=token.error==='invalid_client'||token.error==='incorrect_client_credentials'?'credentials':'provider';console.error('EXODUS_OAUTH',{step:p+'-token',reason:'token-rejected',category:reason});throw new OAuthFailure(reason)}
 const headers={Authorization:'Bearer '+token.access_token,Accept:'application/json','User-Agent':'EXODUS-International-OAuth'};
 if(p==='google'){
  const u=await providerFetch('https://openidconnect.googleapis.com/v1/userinfo',{headers},'google-userinfo');
  if(u.email_verified!==true||typeof u.sub!=='string'||!validEmail(u.email||''))throw new OAuthFailure('identity');
  return {id:u.sub,email:u.email.toLowerCase(),name:trim(u.name,120)||u.email};
 }
 const u=await providerFetch('https://api.github.com/user',{headers},'github-user');
 const emails=await providerFetch('https://api.github.com/user/emails',{headers},'github-emails');
 const email=Array.isArray(emails)&&emails.find(e=>e.primary===true&&e.verified===true&&validEmail(e.email||''))?.email;
 if(!Number.isSafeInteger(u.id)||!email)throw new OAuthFailure('identity');
 return {id:String(u.id),email:email.toLowerCase(),name:trim(u.name,120)||trim(u.login,120)||email};
}
async function startOAuth(req,env,p){
 if(!providerReady(env,p))return authError(env,'configuration');
 await rateLimit(req,env,'oauth-start',20);
 const state=randomToken(),verifier=randomToken(),now=Date.now();
 await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at<=?').bind(now).run();
 await env.DB.prepare('INSERT INTO oauth_states(state_hash,provider,verifier,expires_at) VALUES (?,?,?,?)').bind(await shaHex(state),p,verifier,now+600000).run();
 const c=providerConfig(env,p),u=new URL(c.authorize);const params={client_id:c.id,redirect_uri:callback(env,p),scope:c.scope,state,response_type:'code',code_challenge:await pkceChallenge(verifier),code_challenge_method:'S256'};
 for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
 return redirect(u.toString(),[cookie(stateCookie,state,600)]);
}
async function finishOAuth(req,env,p,u){
 if(!providerReady(env,p))return authError(env,'configuration');
 const state=u.searchParams.get('state'),code=u.searchParams.get('code'),browserState=readCookie(req,stateCookie);
 if(u.searchParams.has('error'))return authError(env,'cancelled');
 if(!state||state!==browserState||!code||code.length>2000)return authError(env,'state');
 let saved;
 try{
  const hash=await shaHex(state);
  saved=await env.DB.prepare('SELECT verifier FROM oauth_states WHERE state_hash=? AND provider=? AND expires_at>?').bind(hash,p,Date.now()).first();
  if(!saved)return authError(env,'state');
  // Only the request that atomically deletes the single-use state may proceed.
  const deleted=await env.DB.prepare('DELETE FROM oauth_states WHERE state_hash=? AND provider=? AND expires_at>?').bind(hash,p,Date.now()).run();
  if(Number(deleted.meta?.changes??deleted.changes)!==1)return authError(env,'state');
 }catch{throw new OAuthFailure('database-state')}
 const user=await exchange(env,p,code,saved.verifier);
 try{return redirect(originOf(env)+'/#account',[await newSession(req,env,p,user),cookie(stateCookie,'',0)])}catch{throw new OAuthFailure('database-session')}
}
async function newSession(req,env,provider,user){
 const ttl=7*24*60*60,token=randomToken(),now=Date.now();
 await revoke(req,env);
 await env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at<=?').bind(now).run();
 await env.DB.prepare('INSERT INTO auth_sessions(token_hash,provider,provider_user_id,email,name,expires_at) VALUES (?,?,?,?,?,?)').bind(await shaHex(token),provider,user.id,user.email,user.name,now+ttl*1000).run();
 return cookie(authCookie,token,ttl);
}
// Managed password authentication: Firebase handles password storage and email verification.
// Never retain Firebase tokens or passwords in the Worker database, response, or logs.
const passwordReady=env=>Boolean(env.DB&&env.FIREBASE_API_KEY);
async function firebase(env,operation,body){
 const u=new URL('https://identitytoolkit.googleapis.com/v1/accounts:'+operation);
 u.searchParams.set('key',env.FIREBASE_API_KEY);
 const response=await fetch(u,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new OAuthFailure('password-provider');
 return response.json();
}
async function passwordRoute(req,env,u,mode){
 if(!passwordReady(env))return json({error:'Email and password sign-in is not enabled yet. Please use Google or GitHub.'},503);
 if(req.headers.get('origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
 await rateLimit(req,env,'password-'+mode,5);
 const data=await getBody(req),email=trim(data.email,180).toLowerCase(),password=data.password,name=trim(data.name,100);
 if(!validEmail(email)||(mode!=='reset'&&(typeof password!=='string'||password.length<12||password.length>128))||(mode==='register'&&!name))return json({error:'Enter a valid email and a password of 12–128 characters; registration also requires your name.'},400);
 if(mode==='reset'){
  try{await firebase(env,'sendOobCode',{requestType:'PASSWORD_RESET',email})}catch{}
  return json({message:'If an account exists, check your inbox for a password reset link.'});
 }
 try{
  const result=await firebase(env,mode==='register'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true});
  if(typeof result.idToken!=='string')throw new OAuthFailure('password-provider');
  if(mode==='register'){
   let idToken=result.idToken;
   try{const update=await firebase(env,'update',{idToken,displayName:name,returnSecureToken:true});idToken=update.idToken||idToken}catch{}
   try{await firebase(env,'sendOobCode',{requestType:'VERIFY_EMAIL',idToken})}catch{return json({message:'Account created. Sign in again to request your verification email.'},201)}
   return json({message:'Account created. Open the verification email, then return here and sign in.'},201);
  }
  const profile=(await firebase(env,'lookup',{idToken:result.idToken})).users?.[0];
  if(!profile||typeof profile.localId!=='string'||!validEmail(profile.email||'')||profile.email.toLowerCase()!==email)return json({error:'Unable to verify account.'},401);
  if(profile.emailVerified!==true){
   try{await firebase(env,'sendOobCode',{requestType:'VERIFY_EMAIL',idToken:result.idToken})}catch{}
   return json({error:'Verify your email first. Check your inbox or spam folder, then try signing in.'},403);
  }
  const h=authHeaders();h.set('Content-Type','application/json');h.append('set-cookie',await newSession(req,env,'email',{id:profile.localId,email,name:trim(profile.displayName,120)||email}));
  return new Response(JSON.stringify({ok:true}),{headers:h});
 }catch{return json({error:mode==='register'?'Unable to create the account. Try signing in or use password reset.':'Unable to sign in. Check your email and password, then try again.'},400)}
}
async function accountOrders(req,env,u){
 const user=await session(req,env);
 if(!user)return json({error:'Sign in to view your orders.'},401);
 if(u.pathname==='/auth/orders'){
  let rows;
  const fields='reference,kind,product,quantity,division,status,eta,carrier,created_at,updated_at';
  if(supa(env))rows=await rest(env,'records',{query:{email:'eq.'+user.email,select:fields,order:'created_at.desc',limit:'100'}});
  else rows=(await env.DB.prepare('SELECT '+fields+' FROM records WHERE email=? ORDER BY created_at DESC LIMIT 100').bind(user.email).all()).results;
  return json({records:rows});
 }
 const parts=u.pathname.split('/'),ref=parts[3];
 if(!/^EXD-[A-F0-9]{16}$/.test(ref))return json({error:'Invalid reference'},400);
 const r=await getRecord(env,ref,user.email);
 if(!r)return json({error:'Request not found'},404);
 if(parts[4]==='receipt'&&req.method==='POST'){
  if(req.headers.get('origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
  await rateLimit(req,env,'receipt:'+user.email,10);
  return json({receipt:await confirmReceipt(env,r,user,await getBody(req))});
 }
 if(parts.length!==4||req.method!=='GET')return json({error:'Not found'},404);
 return json({record:{...recordPayload(r,await timeline(env,ref)),...(r.kind==='order'?ownerExtras(env,r,await orderExtras(env,ref)):{})}});
}

async function authRoute(req,env,u){
 if(u.origin!==originOf(env))return json({error:'Use the official website address.'},400);
 const passwordMatch=u.pathname.match(/^\/auth\/password\/(login|register|reset)$/);
 if(passwordMatch&&req.method==='POST')return passwordRoute(req,env,u,passwordMatch[1]);
 if((req.method==='GET'&&(u.pathname==='/auth/orders'||/^\/auth\/orders\/EXD-[A-F0-9]{16}$/.test(u.pathname)))||(req.method==='POST'&&/^\/auth\/orders\/EXD-[A-F0-9]{16}\/receipt$/.test(u.pathname)))return accountOrders(req,env,u);
 const match=u.pathname.match(/^\/auth\/(google|github)(\/callback)?$/);
 if(match&&req.method==='GET')try{return match[2]?await finishOAuth(req,env,match[1],u):await startOAuth(req,env,match[1])}catch(e){const reason=e instanceof OAuthFailure?e.reason:e instanceof HttpError&&e.status===429?'limit':'service';console.warn('EXODUS_OAUTH',{step:match[1]+(match[2]?'-callback':'-start'),reason});return authError(env,reason)}
 if(u.pathname==='/auth/session'&&req.method==='GET'){const user=await session(req,env);return json({user:user?{name:user.name,email:user.email,provider:user.provider,admin:adminUser(user,env)}:null,providers:{google:providerReady(env,'google'),github:providerReady(env,'github'),password:passwordReady(env)}})}
 if(u.pathname==='/auth/logout'&&req.method==='POST'){
  if(req.headers.get('origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
  await revoke(req,env);const h=authHeaders();h.append('set-cookie',cookie(authCookie,'',0));return new Response(null,{status:204,headers:h});
 }
 return json({error:'Not found'},404);
}
export default {async fetch(req,env){
 try{
  const u=new URL(req.url);
  if(u.pathname==='/api/public-translation')return await publicTranslation(req,env,u);
  if(u.pathname.startsWith('/auth/'))return await authRoute(req,env,u);
  if(u.pathname.startsWith('/api/')){
   // Never trust caller-supplied identity headers; construct them only from the server-side session.
   const headers=new Headers(req.headers);headers.delete('oai-authenticated-user-id');headers.delete('oai-authenticated-user-email');headers.delete('authorization');
   if(u.pathname.startsWith('/api/admin/')){
    const user=await session(req,env);
    if(!adminUser(user,env))return json({error:'Unauthorized'},403);
    if(!['GET','HEAD'].includes(req.method)&&req.headers.get('origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
    headers.set('oai-authenticated-user-id',user.provider+':'+user.provider_user_id);
    headers.set('oai-authenticated-user-email',user.email);
   }
   const user=u.pathname==='/api/requests'&&req.method==='POST'?await session(req,env):null;
   return await api(new Request(req,{headers}),env,u,user);
  }
  if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);
  return env.PUBLIC_ASSETS.fetch(req);
 }catch(e){return json({error:e instanceof HttpError?e.message:'Service temporarily unavailable. Please try again.'},e instanceof HttpError?e.status:500)}
}};

