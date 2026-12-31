// Public marketing text only; no purchases or paid plan configuration.
// Cache successful translations and constrain inference usage per IP and per day.
const translationLanguages={de:'german',it:'italian',fr:'french',ar:'arabic'};
async function publicTranslation(req,env,u){
 if(req.method!=='POST')return json({error:'Method not allowed'},405);
 if(req.headers.get('origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
 if(!env.AI||!env.DB)return json({error:'Translation unavailable'},503);
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return json({error:'Expected JSON'},415);
 if(Number(req.headers.get('content-length')||0)>20000)return json({error:'Request too large'},413);
 const raw=await req.text();if(raw.length>16000)return json({error:'Request too large'},413);
 let input;try{input=JSON.parse(raw)}catch{return json({error:'Invalid request'},400)}
 if(!Object.hasOwn(translationLanguages,input.language)||!Array.isArray(input.texts)||input.texts.length<1||input.texts.length>12||input.texts.some(s=>typeof s!=='string'||s.length>1800)||input.texts.join('').length>9500)return json({error:'Invalid translation request'},400);
 await rateLimit(req,env,'public-translation',30);
 const language=input.language,cache=globalThis.caches?.default;
 // A new additive table keeps validated public translations available across Cloudflare regions.
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS exodus_public_translations (lang TEXT NOT NULL, text_hash TEXT NOT NULL, translated_text TEXT NOT NULL, PRIMARY KEY(lang,text_hash))').run();
 const result=new Array(input.texts.length).fill(null),missing=[];
 await Promise.all(input.texts.map(async(text,i)=>{
  if(!text.trim()||/@|https?:\/\/|\bEXD-[A-Z0-9-]+\b|\b\d{7,}\b/i.test(text))return;
  const hash=await shaHex('v2:'+text),key=new Request(u.origin+'/_locale_cache/v2/'+language+'/'+hash);
  try{const hit=cache&&await cache.match(key);if(hit){result[i]=await hit.text();return}}catch{}
  const saved=await env.DB.prepare('SELECT translated_text FROM exodus_public_translations WHERE lang=? AND text_hash=?').bind(language,hash).first();
  if(saved?.translated_text){result[i]=saved.translated_text;return}
  missing.push({text,i,key,hash});
 }));
 if(missing.length){
  // Conservative application-level global ceiling; Cloudflare's free-plan quota remains authoritative.
  // Charge character count plus per-inference overhead before any inference.
  const units=missing.reduce((n,s)=>n+s.text.length+100,0),day=Math.floor(Date.now()/86400000),limit=65000;
  const key='exodus-public-translation-budget-v2';
  const r=await env.DB.prepare('INSERT INTO rate_limits(rate_key,count,window_start) VALUES (?,?,?) ON CONFLICT(rate_key) DO UPDATE SET count=CASE WHEN window_start=excluded.window_start THEN count+excluded.count ELSE excluded.count END,window_start=excluded.window_start WHERE (CASE WHEN window_start=excluded.window_start THEN count+excluded.count ELSE excluded.count END)<=? RETURNING count').bind(key,units,day,limit).first();
  if(r&&r.count<=limit){
   for(let i=0;i<missing.length;i+=4)await Promise.all(missing.slice(i,i+4).map(async({text,i,key,hash})=>{
    try{
     const r=await env.AI.run('@cf/meta/m2m100-1.2b',{text,source_lang:'english',target_lang:translationLanguages[language]});
     const translated=r?.translated_text;
     if(typeof translated!=='string'||!translated.trim())return;
     result[i]=translated;
     await env.DB.prepare('INSERT OR IGNORE INTO exodus_public_translations(lang,text_hash,translated_text) VALUES (?,?,?)').bind(language,hash,translated).run();
     try{if(cache)await cache.put(key,new Response(translated,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=2592000'}}));}catch{}
    }catch{}
   }));
  }
 }
 return json({translations:result});
}
