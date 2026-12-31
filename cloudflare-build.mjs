import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const exists = async p => fs.access(p).then(()=>true,()=>false);
const web = await exists('web/index.html') ? 'web' : '.';
const backend = await exists('worker/main.js') ? 'worker/main.js' : 'main.js';
const dist = 'dist';
await fs.rm(dist,{recursive:true,force:true});
await fs.mkdir(path.join(dist,'public','assets'),{recursive:true});
const publicFiles = ['index.html','app.js','catalogue.js','data.js','style.css','motion.js','motion.css','trade-resources.js','trade-book-draw.js','trade-book.js','sunset.js','exodus-localize.js','exodus-localize.css','exodus-social.js','exodus-atlas-locale.js','exodus-locale-extra.js'];
for(const name of publicFiles) await fs.copyFile(path.join(web,name),path.join(dist,'public',name));
const assets = web === '.' ? '.' : path.join(web,'assets');
for(const ent of await fs.readdir(assets,{withFileTypes:true})) {
 if (ent.isFile() && /\.(?:webp|png|jpe?g|svg|avif|gif)$/i.test(ent.name)) await fs.copyFile(path.join(assets,ent.name),path.join(dist,'public','assets',ent.name));
}
const ctx=vm.createContext({});
for(const name of ['data.js','catalogue.js']) vm.runInContext(await fs.readFile(path.join(web,name),'utf8'),ctx);
const catalogue=vm.runInContext('products',ctx);
if(!Array.isArray(catalogue)||catalogue.length!==400) throw new Error('Expected the existing 400 catalogue records; aborting deployment');
const backendCode=await fs.readFile(backend,'utf8');
const marker='export default {async fetch(req,env)';
if(!backendCode.includes(marker)) throw new Error('Unexpected original backend entry point; review before changing');
await fs.writeFile(path.join(dist,'worker.mjs'),'const CATALOGUE = '+JSON.stringify(catalogue)+';\n'+backendCode.slice(0,backendCode.indexOf(marker))+'\n'+await fs.readFile('public-translation.mjs','utf8')+'\n'+await fs.readFile('cloudflare-auth.mjs','utf8'));
let html=await fs.readFile(path.join(dist,'public','index.html'),'utf8');
html=html.replaceAll('/assets/brand.svg','/assets/exodus-emblem.png').replace('</head>','<link rel="stylesheet" href="/exodus-theme.css?v=20261230f"></head>').replace('<a class="headerquote" href="#quote">Request a quote</a>','<a class="headerquote" href="#account">Login or register</a>').replace('</body>','<script src="/exodus-account.js"></script></body>');
await fs.writeFile(path.join(dist,'public','index.html'),html);
for(const f of ['exodus-theme.css','exodus-account.js']) await fs.copyFile(f,path.join(dist,'public',f));
let app=await fs.readFile(path.join(dist,'public','app.js'),'utf8');
app=app.replace("else if(key==='admin')body=admin();","else if(key==='account')body=title('Your trade account','Welcome to EXODUS.','Sign in to view your quote requests, orders and shipment history.')+'<section class=\"container form-section\"><div id=\"accountPanel\" class=\"panel\">Loading account…</div></section>';else if(key==='admin')body=admin();").replace('/signin-with-chatgpt?return_to=%2F%23admin','/#account');
await fs.writeFile(path.join(dist,'public','app.js'),app);
let logo=await fs.readFile(path.join(dist,'public','assets','brand.svg'),'utf8');
logo=logo.replaceAll('#0c1a2e','#123d2b').replaceAll('#050a12','#0a251a').replaceAll('#f4d79a','#f5e9d0').replaceAll('#c6a15b','#d7c4a3').replaceAll('#8a6a2e','#bda784');
await fs.writeFile(path.join(dist,'public','assets','brand.svg'),logo);
const localPhotos = catalogue.flatMap(p=>[p.photo?.url,p.referencePhoto]).filter(u=>typeof u==='string'&&u.startsWith('/assets/'));
const missing = [...new Set(localPhotos)].filter(u=>!/^\/assets\/[^/]+$/.test(u));
if(missing.length) throw new Error('Unexpected nested image paths');
for(const u of new Set([...localPhotos,'/assets/brand.svg','/assets/exodus-emblem.png'])) if(!await exists(path.join(dist,'public',u.slice(1)))) throw new Error('Missing local image: '+u);
const imageOrigins=[...new Set(catalogue.flatMap(p=>[p.photo?.url,p.referencePhoto]).filter(Boolean).flatMap(u=>{try{const x=new URL(u);return x.protocol==='https:'?[x.origin]:[]}catch{return []}}))].join(' ');
await fs.writeFile(path.join(dist,'public','_headers'),"/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: "+imageOrigins+"; connect-src 'self' https://cdn.jsdelivr.net; frame-ancestors 'self'; base-uri 'self'; form-action 'self'\n");
console.log('Prepared',catalogue.length,'catalogue records and', (await fs.readdir(path.join(dist,'public','assets'))).length,'local images.');

