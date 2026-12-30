const IMAGE_ORIGINS = [...new Set(CATALOGUE.flatMap(p=>[p.photo?.url,p.referencePhoto]).filter(Boolean).map(u=>{try{const x=new URL(u);return x.protocol==='https:'?x.origin:''}catch{return ''}}).filter(Boolean))].join(' ');
const JSON_HEADERS={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:JSON_HEADERS});
const trim=(x,n=100)=>typeof x==='string'?x.trim().slice(0,n):'';
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const orderStages=['Request received','Awaiting confirmation','Payment verified','Confirmed','Processing','Dispatched','In transit','Delivered'];
const allowedStatus=[...orderStages,'Reviewed','Closed'];
const safeTrackingLink=v=>{if(!v)return '';try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
function recordPayload(r,events){return {reference:r.reference,kind:r.kind,status:r.status,eta:r.eta,carrier:r.carrier,note:r.note,product:r.product,quantity:r.quantity,country:r.country,created_at:r.created_at,updated_at:r.updated_at,tracking_number:r.tracking_number||'',tracking_url:safeTrackingLink(r.tracking_url||''),dispatched_at:r.dispatched_at||'',events:[{status:'Request received',created_at:r.created_at,eta:'',carrier:'',note:''},...events.map(e=>({status:e.status,eta:e.eta,carrier:e.carrier,note:e.note,created_at:e.created_at,tracking_number:e.tracking_number||'',tracking_url:safeTrackingLink(e.tracking_url||'')}))]}}
function validateTransition(old,status,verified){
 if(!allowedStatus.includes(status))throw new HttpError('Invalid status.',400);
 if(old.kind==='partner'&&!['Request received','Reviewed','Closed'].includes(status))throw new HttpError('Use review or close for partnerships.',400);
 if(old.kind==='quote'&&!['Request received','Awaiting confirmation','Confirmed','Reviewed','Closed'].includes(status))throw new HttpError('Submit a separate order request for fulfillment.',400);
 if(old.kind==='order'&&status!==old.status&&status!=='Closed'){
   const prev=orderStages.indexOf(old.status),next=orderStages.indexOf(status);
   if(next<0||prev<0||next!==prev+1)throw new HttpError('Advance the order one verified stage at a time.',400);
   if(['Payment verified','Confirmed','Dispatched','Delivered'].includes(status)&&verified!==true)throw new HttpError('Explicitly verify the evidence before advancing this stage.',400);
 }
}
class HttpError extends Error{constructor(message,status){super(message);this.status=status}}
const isAdmin=(req,env)=>Boolean(env.ADMIN_EMAIL&&req.headers.get('oai-authenticated-user-id')&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===String(env.ADMIN_EMAIL).toLowerCase());
const supa=env=>Boolean(env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY);
async function rest(env,table,options={}){
 const base=String(env.SUPABASE_URL).replace(/\/$/,'');if(!/^https:\/\/[a-z0-9.-]+$/i.test(base))throw new Error('Invalid backend configuration');
 const u=new URL(base+'/rest/v1/'+table);for(const [k,v] of Object.entries(options.query||{}))u.searchParams.set(k,v);
 const res=await fetch(u,{signal:AbortSignal.timeout(10000),method:options.method||'GET',headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY,'Content-Type':'application/json',Prefer:'return=representation'},body:options.body?JSON.stringify(options.body):undefined});if(!res.ok)throw new Error('Database operation failed');return res.status===204?[]:await res.json();
}
async function insertRecord(env,row){if(supa(env)){await rest(env,'records',{method:'POST',body:row});return}const cols=Object.keys(row);await env.DB.prepare('INSERT INTO records ('+cols.join(',')+') VALUES ('+cols.map(()=>'?').join(',')+')').bind(...Object.values(row)).run()}
async function getRecord(env,reference,email){if(supa(env)){const query={reference:'eq.'+reference,select:'*',limit:'1'};if(email)query.email='eq.'+email;return (await rest(env,'records',{query}))[0]||null}return email?env.DB.prepare('SELECT * FROM records WHERE reference=? AND email=?').bind(reference,email).first():env.DB.prepare('SELECT * FROM records WHERE reference=?').bind(reference).first()}
async function timeline(env,ref){if(supa(env))return await rest(env,'shipment_updates',{query:{reference:'eq.'+ref,select:'status,eta,carrier,note,created_at',order:'created_at.asc',limit:'100'}});return (await env.DB.prepare('SELECT * FROM shipment_updates WHERE reference=? ORDER BY created_at ASC LIMIT 100').bind(ref).all()).results}
async function listRecords(env){if(supa(env))return await rest(env,'records',{query:{select:'*',order:'created_at.desc',limit:'250'}});const rows=(await env.DB.prepare('SELECT * FROM records ORDER BY created_at DESC LIMIT 250').all()).results;
 const invoiceRows=(await env.DB.prepare('SELECT * FROM order_invoices WHERE reference IN(SELECT reference FROM records ORDER BY created_at DESC LIMIT 250)').all()).results;
 const receiptRows=(await env.DB.prepare('SELECT reference,condition,details,received_at,confirmed_by FROM order_receipts WHERE reference IN(SELECT reference FROM records ORDER BY created_at DESC LIMIT 250)').all()).results;
 const invoices=new Map(invoiceRows.map(i=>[i.reference,i])),receipts=new Map(receiptRows.map(r=>[r.reference,r]));return rows.map(r=>({...r,invoice:invoices.get(r.reference)||null,receipt:receipts.get(r.reference)||null}));}
const receiptStages=['Dispatched','In transit','Delivered'];
const currencyList=['PKR','USD','GBP','EUR','GHS'];
function paymentLink(env,value){
 if(!value)return '';
 try{
  const u=new URL(value);
  const hosts=String(env.PAYMENT_LINK_HOSTS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.includes(u.hostname.toLowerCase())?u.href:'';
 }catch{return ''}
}
async function orderExtras(env,ref){
 if(supa(env))return {invoice:null,receipt:null};
 const invoice=await env.DB.prepare('SELECT * FROM order_invoices WHERE reference=?').bind(ref).first();
 const receipt=await env.DB.prepare('SELECT condition,details,received_at FROM order_receipts WHERE reference=?').bind(ref).first();
 return {invoice,receipt};
}
function ownerExtras(env,r,extras){
 const i=extras.invoice;
 return {receipt:extras.receipt,invoice:i?{amount_minor:i.amount_minor,currency:i.currency,method:i.method,provider:i.provider,updated_at:i.updated_at,verified_at:i.verified_at,payment_reference:i.verified_at?i.payment_reference:'',payment_url:r.status==='Awaiting confirmation'&&!i.verified_at?paymentLink(env,i.payment_url):''}:null};
}
async function saveInvoice(env,ref,d){
 if(supa(env))throw new HttpError('Payment invoices require the D1 payment migration.',503);
 const amount=typeof d.amount==='string'?d.amount.trim():'',currency=trim(d.currency,3).toUpperCase(),method=trim(d.method,20),provider=trim(d.provider,100),raw=trim(d.payment_url,2000);
 if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(amount)||!currencyList.includes(currency)||!['hosted','bank'].includes(method))throw new HttpError('Enter a positive invoice amount (up to two decimals), currency and payment method.',400);
 const [whole,frac='']=amount.split('.'),minor=Number(whole)*100+Number(frac.padEnd(2,'0'));
 if(!Number.isSafeInteger(minor)||minor<=0||minor>999999999999)throw new HttpError('Invalid invoice amount.',400);
 const safe=method==='hosted'?paymentLink(env,raw):'';
 if(method==='hosted'&&(!safe||!provider))throw new HttpError('Hosted checkout needs an approved HTTPS payment link and provider name. Configure PAYMENT_LINK_HOSTS in the Worker first.',400);
 if(method==='bank'&&raw)throw new HttpError('Remove the hosted payment link for the bank transfer method.',400);
 const record=await getRecord(env,ref);
 if(!record||record.kind!=='order')throw new HttpError('Order not found.',404);
 if(record.status!=='Awaiting confirmation')throw new HttpError('Invoices can only be issued while awaiting confirmation.',409);
 // Only an approved admin may issue or replace an unpaid invoice, and only at this stage.
 const now=new Date().toISOString();
 const result=await env.DB.prepare("INSERT INTO order_invoices(reference,amount_minor,currency,method,provider,payment_url,updated_at) SELECT ?,?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM records WHERE reference=? AND kind='order' AND status='Awaiting confirmation') ON CONFLICT(reference) DO UPDATE SET amount_minor=excluded.amount_minor,currency=excluded.currency,method=excluded.method,provider=excluded.provider,payment_url=excluded.payment_url,updated_at=excluded.updated_at WHERE order_invoices.verified_at=''").bind(ref,minor,currency,method,method==='bank'?'Bank transfer':provider,safe,now,ref).run();
 if(Number(result.meta?.changes??result.changes)!==1)throw new HttpError('Invoice is no longer editable. Refresh.',409);
}
async function confirmReceipt(env,r,user,d){
 if(supa(env))throw new HttpError('Receipt confirmation requires the D1 payment migration.',503);
 if(r.kind!=='order'||!receiptStages.includes(r.status))throw new HttpError('Receipt can only be confirmed for a dispatched order.',409);
 const condition=trim(d.condition,10),details=trim(d.details,1500);
 if(!['safe','issue'].includes(condition)||condition==='issue'&&!details)throw new HttpError('Select the actual condition and describe any issue.',400);
 const now=new Date().toISOString();
 await env.DB.prepare("INSERT INTO order_receipts(reference,condition,details,received_at,confirmed_by) SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM records WHERE reference=? AND email=? AND kind='order' AND status IN ('Dispatched','In transit','Delivered')) ON CONFLICT(reference) DO NOTHING").bind(r.reference,condition,details,now,user.email,r.reference,user.email).run();
 const receipt=(await orderExtras(env,r.reference)).receipt;
 if(!receipt)throw new HttpError('Order changed. Refresh before confirming receipt.',409);
 if(receipt.condition!==condition||receipt.details!==details)throw new HttpError('Receipt is already recorded. Contact the trade desk to report a correction.',409);
 return receipt;
}
async function updateRecord(env,ref,vals,old,payment=null){
 const event={id:crypto.randomUUID(),reference:ref,status:vals.status,eta:vals.eta,carrier:vals.carrier,note:vals.note,created_at:vals.updated_at};
 if(supa(env)){if(vals.tracking_number||vals.tracking_url)throw new HttpError('Structured tracking requires the D1 order migration or a corresponding Supabase migration.',503);await rest(env,'rpc/update_exodus_shipment',{method:'POST',body:{p_reference:ref,p_event_id:event.id,p_status:vals.status,p_eta:vals.eta,p_carrier:vals.carrier,p_note:vals.note,p_updated_at:vals.updated_at}});return}
 const rich=Object.hasOwn(old,'tracking_number');
 if(!rich&&(vals.tracking_number||vals.tracking_url||['Dispatched','In transit','Delivered'].includes(vals.status)&&old.kind==='order'))throw new HttpError('Apply D1 migration 0003_order_lifecycle.sql before recording shipment details.',503);
 const record=rich?{...vals,dispatched_at:old.dispatched_at||(vals.status==='Dispatched'?vals.updated_at:'')}:{status:vals.status,eta:vals.eta,carrier:vals.carrier,note:vals.note,updated_at:vals.updated_at};
 if(rich)Object.assign(event,{tracking_number:vals.tracking_number,tracking_url:vals.tracking_url});
 const names=Object.keys(record),eventKeys=Object.keys(event);
 // D1 batch is transactional. The guarded update and event insert also prevent stale simultaneous edits.
 const update=env.DB.prepare('UPDATE records SET '+names.map(k=>k+'=?').join(',')+' WHERE reference=? AND updated_at=?'+(payment?" AND EXISTS (SELECT 1 FROM order_invoices WHERE reference=? AND updated_at=? AND verified_at='') AND NOT EXISTS (SELECT 1 FROM order_invoices WHERE payment_reference=?)":'')).bind(...Object.values(record),ref,old.updated_at,...(payment?[ref,payment.invoice_updated_at,payment.reference]:[]));
 const history=env.DB.prepare('INSERT INTO shipment_updates ('+eventKeys.join(',')+') SELECT '+eventKeys.map(()=>'?').join(',')+' WHERE changes()=1').bind(...Object.values(event));
 const steps=[update,history];
 if(payment)steps.push(env.DB.prepare("UPDATE order_invoices SET verified_at=?,payment_reference=? WHERE reference=? AND updated_at=? AND verified_at='' AND changes()=1").bind(vals.updated_at,payment.reference,ref,payment.invoice_updated_at));
 const result=await env.DB.batch(steps);
 if(result?.[0]&&Number(result[0].meta?.changes??result[0].changes)===0)throw new HttpError('This record changed. Refresh before updating.',409);
}
async function rateLimit(req,env,scope,max){const ip=req.headers.get('cf-connecting-ip')||req.headers.get('oai-authenticated-user-id')||'anonymous';const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(scope+':'+ip));const key=Array.from(new Uint8Array(buffer)).map(x=>x.toString(16).padStart(2,'0')).join('');const now=Math.floor(Date.now()/60000);const r=await env.DB.prepare('INSERT INTO rate_limits(rate_key,count,window_start) VALUES (?,1,?) ON CONFLICT(rate_key) DO UPDATE SET count=CASE WHEN window_start=? THEN count+1 ELSE 1 END,window_start=? RETURNING count').bind(key,now,now,now).first();if(r.count>max)throw new HttpError('Too many requests. Please wait a minute.',429)}
async function getBody(req){if(req.headers.get('content-length')&&Number(req.headers.get('content-length'))>10000)throw new HttpError('Request too large',413);if(!req.headers.get('content-type')?.includes('application/json'))throw new HttpError('JSON required',415);const s=await req.text();if(s.length>10000)throw new HttpError('Request too large',413);try{const d=JSON.parse(s);if(!d||typeof d!=='object'||Array.isArray(d))throw 0;return d}catch{throw new HttpError('Invalid request',400)}}
function reference(){return 'EXD-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase()}
async function api(req,env,url,user=null){const path=url.pathname;if(path==='/api/health'&&req.method==='GET'){if(!env.DB)throw new HttpError('Database temporarily unavailable',503);await env.DB.prepare('SELECT 1 AS connected').first();if(supa(env))await rest(env,'records',{query:{select:'reference',limit:'0'}});return json({service:'EXODUS',status:'ok',repository:supa(env)?'supabase':'d1',catalogueEntries:CATALOGUE.length})}
 if(req.method==='GET'&&path==='/api/catalogue'){const division=trim(url.searchParams.get('division'),50),q=trim(url.searchParams.get('q'),150).toLowerCase(),category=trim(url.searchParams.get('category'),100);const page=Math.max(1,Math.min(1000,Number.parseInt(url.searchParams.get('page')||'1')||1)),limit=Math.max(1,Math.min(60,Number.parseInt(url.searchParams.get('limit')||'18')||18));const items=CATALOGUE.filter(p=>(!division||p.division===division)&&(!category||p.category===category)&&(!q||[p.name,p.description,p.category].join(' ').toLowerCase().includes(q)));return json({total:items.length,page,limit,items:items.slice((page-1)*limit,page*limit)})}
 if(req.method==='GET'&&path.startsWith('/api/catalogue/')){const p=CATALOGUE.find(p=>p.id===path.split('/').pop());return p?json({product:p}):json({error:'Entry not found'},404)}
 if(!env.DB)throw new HttpError('Database temporarily unavailable',503);
 if(!['GET','HEAD'].includes(req.method)){const origin=req.headers.get('origin');if(origin&&origin!==url.origin)throw new HttpError('Cross-origin request denied',403)}
 if(path==='/api/requests'&&req.method==='POST'){
   await rateLimit(req,env,'requests',10);const d=await getBody(req),kind=trim(d.kind,20),email=user?.email||trim(d.email,180).toLowerCase(),name=trim(d.name,100),company=trim(d.company,150),country=trim(d.country,80),message=trim(d.message,2000),product=trim(d.product,180),quantity=trim(d.quantity,100),category=trim(d.category,100),division=trim(d.division,50);if(!['quote','order','partner'].includes(kind)||!validEmail(email)||!name||!company||!country||!message||(kind!=='partner'&&(!product||!quantity||!['Medical','Foods','Sports'].includes(division))))throw new HttpError('Complete all required fields and select a division.',400);
   const now=new Date().toISOString(),ref=reference();await insertRecord(env,{reference:ref,kind,name,email,company,country,division,product,quantity,category,website:trim(d.website,200),message,status:'Request received',eta:'',carrier:'',note:'',created_at:now,updated_at:now});return json({reference:ref},201)
 }
 if(path==='/api/track'&&req.method==='POST'){await rateLimit(req,env,'track',20);const d=await getBody(req);const ref=trim(d.reference,40).toUpperCase(),email=trim(d.email,180).toLowerCase();if(!/^EXD-[A-F0-9]{16}$/.test(ref)||!validEmail(email))throw new HttpError('Enter a valid order reference and email.',400);const r=await getRecord(env,ref,email);if(!r)throw new HttpError('No matching request. Verify your reference and email.',404);const events=await timeline(env,ref);return json({record:recordPayload(r,events)})}
 if(path.startsWith('/api/admin/')){if(!isAdmin(req,env))throw new HttpError('Unauthorized',403);if(path==='/api/admin/records'&&req.method==='GET')return json({records:await listRecords(env)});if(req.method==='POST'&&/^\/api\/admin\/records\/EXD-[A-F0-9]{16}\/invoice$/.test(path)){await saveInvoice(env,path.split('/')[4],await getBody(req));return json({ok:true});}if(req.method==='PATCH'&&/^\/api\/admin\/records\/EXD-[A-F0-9]{16}$/.test(path)){const ref=path.split('/').pop(),d=await getBody(req),status=trim(d.status,30),eta=trim(d.eta,10),carrier=trim(d.carrier,100),note=trim(d.note,1000);
 const old=await getRecord(env,ref);if(!old)throw new HttpError('Record not found',404);
 if(eta&&(!/^\d{4}-\d{2}-\d{2}$/.test(eta)||!Number.isFinite(Date.parse(eta))||new Date(eta).toISOString().slice(0,10)!==eta))throw new HttpError('Invalid date',400);
 validateTransition(old,status,d.verified==='yes'||d.verified===true);
 const tracking_number=trim(d.tracking_number??old.tracking_number,160),rawUrl=trim(d.tracking_url??old.tracking_url,1000),tracking_url=safeTrackingLink(rawUrl);
 if(rawUrl&&!tracking_url)throw new HttpError('Tracking links must be valid HTTPS URLs.',400);
 if(old.kind==='order'&&['Dispatched','In transit','Delivered'].includes(status)&&(!carrier||!tracking_number))throw new HttpError('Enter the confirmed carrier and tracking number.',400);
 let payment=null;
 if(old.kind==='order'&&status==='Payment verified'&&old.status!==status){
  const {invoice}=await orderExtras(env,ref),reference=trim(d.payment_reference,160);
  if(!invoice||!reference||invoice.verified_at)throw new HttpError('Issue an invoice and enter the confirmed payment transaction/bank reference first.',400);
  if(d.invoice_updated_at!==invoice.updated_at)throw new HttpError('Invoice changed. Refresh and verify the latest amount and currency.',409);
  payment={reference,invoice_updated_at:invoice.updated_at};
 }
 await updateRecord(env,ref,{status,eta,carrier,note,tracking_number,tracking_url,updated_at:new Date().toISOString()},old,payment);return json({ok:true})}}
 return json({error:'Not found'},404);
}
export default {async fetch(req,env){try{const u=new URL(req.url);if(u.pathname.startsWith('/api/'))return await api(req,env,u);if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);const path=u.pathname==='/'?'/index.html':u.pathname;const file=ASSETS[path];if(!file)return new Response('Not found',{status:404});const data=Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0));return new Response(req.method==='HEAD'?null:data,{headers:{'content-type':file[0],'cache-control':path.startsWith('/assets/')?'public, max-age=86400':'no-cache','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: " + IMAGE_ORIGINS + "; connect-src 'self'; frame-ancestors 'self' https://chatgpt.com; base-uri 'self'; form-action 'self'"}})}catch(e){return json({error:e instanceof HttpError?e.message:'Service temporarily unavailable. Please try again.'},e instanceof HttpError?e.status:500)}}}

