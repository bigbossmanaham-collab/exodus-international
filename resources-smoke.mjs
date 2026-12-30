import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=vm.createContext({document:{querySelector(){return{}},addEventListener(){}},addEventListener(){},window:{},location:{hash:'#home'}});
for(const x of ['data','catalogue','trade-resources','app'])vm.runInContext(fs.readFileSync('dist/public/'+x+'.js','utf8'),ctx);
const val=x=>vm.runInContext(x,ctx);
for(const query of ['knowledge()','knowledgeArticle("first-aid")','knowledgeArticle("minor-wounds")','knowledgeArticle("sport-together")','knowledgeArticle("toString")']){
 const h=val(query);assert.ok(!/<img|knowledge-image/.test(h),query);assert.ok(h.includes('<h1>'),query)
}
for(const id of ['karahi','cumin-rice','chana','sriracha-chicken','sriracha-noodles','peanut-noodles']){
 const h=val('knowledgeArticle('+JSON.stringify(id)+')');assert.match(h,/recipe-dish-photo/);assert.match(h,/recipe-ingredients/);assert.match(h,/recipe-method/);assert.match(h,/Illustrative serving suggestion/);
}
assert.ok(fs.existsSync('dist/public/assets/recipe-atlas.webp'));
assert.match(val('womenPage()'),/Women & Girls/);
assert.match(val('womenPage("volleyball")'),/#quote\/women-volleyball/);
assert.match(val('quote("quote","women-volleyball")'),/Women’s volleyball kits/);
assert.match(val('tradeInsights()'),/Global Market Updates/);
for(const id of ['markets','demand','logistics','import-export','countries']){
 const h=val('tradeInsights('+JSON.stringify(id)+')');assert.match(h,/atlas-canvas-host/);assert.match(h,/Previous spread/);assert.match(h,/Sources &amp; references/);assert.match(h,/atlas-sources/);assert.equal((h.match(/data-page-index=/g)||[]).length,4);
}
assert.match(val('tradeInsights("import-export")'),/Ghana Revenue Authority/);
assert.match(fs.readFileSync('dist/public/index.html','utf8'),/sunset.js/);
assert.match(val('tradeExploreResult({category:"Rice",source:"<script>",destination:"Ghana"})'),/&lt;script&gt;/);
assert.match(val('trackingMarkup({kind:"order",status:"Dispatched",reference:"EXD-TEST",events:[{status:"Request received",created_at:"2026-01-01"}],tracking_url:"https://example.invalid"})'),/Open carrier tracking/);
assert.doesNotMatch(val('trackingMarkup({kind:"order",status:"Dispatched",reference:"EXD-TEST",events:[]})'),/done [^>]*">Payment verified/);
console.log('PASS: rendered Knowledge, Women & Girls, Trade Insights and tracking routes.');

// Check the segmented geometry at the three requested viewport sizes.
const bookContext = vm.createContext({window:{}, matchMedia:()=>({matches:false}),Math,Float32Array,Uint16Array});
vm.runInContext(fs.readFileSync('trade-book.js','utf8'),bookContext);
for(const [w,h] of [[1440,900],[1280,720],[375,812]]){
  const aspect=Math.round(Math.max(1.05,Math.min(1.75,.95*w/h))*20)/20;
  const strip=bookContext.window.ExodusTradeBook.strip;
  for(const t of [0,.25,.5,.75,1]){
    const geom=strip(aspect,1.25,w/h,s=>Math.max(.07,Math.min(Math.PI-.07,.07+t*(Math.PI-.14)-.55*Math.sin(Math.PI*t)*Math.pow(s,1.4))),.016);
    assert.equal(geom.verts.length,294);
    assert.ok(geom.verts.every(Number.isFinite));
    assert.equal(geom.angles.length,98);
  }
}
console.log('PASS: 48-segment curl geometry at desktop and phone aspect ratios.');

assert.match(val('home()'),/class="hero home-hero"/);
assert.match(val('home()'),/Waterfront skyline at dusk"><\/div><p class="hero-caption">Connecting markets, delivering opportunities/);
assert.doesNotMatch(val('division("spices")'),/home-hero/);
const {strip,fitScale,containPages}=bookContext.window.ExodusTradeBook;
for(const [w,h] of [[1920,900],[1440,900],[1280,720],[375,812],[700,900]]){
  const aspect=Math.round(Math.max(1.05,Math.min(1.75,.95*w/h))*20)/20;
  const width=w>700?Math.min(w*.96,1640):w-14;
  const height=w>700?Math.max(340,Math.min(h-215,940)):Math.max(255,Math.min(w-14,590));
  const ratio=width/height, scale=fitScale(aspect,ratio);
  assert.ok(scale>=Math.min(1.67,1.83*ratio/aspect));
  for(const t of [0,.1,.25,.5,.75,.9,1]){
    const pages=containPages([0.07,Math.PI-.07].map(a=>({geom:strip(aspect,scale,ratio,s=>a,0)})).concat([{geom:strip(aspect,scale,ratio,s=>Math.max(.07,Math.min(Math.PI-.07,.07+t*(Math.PI-.14)-.55*Math.sin(Math.PI*t)*Math.pow(s,1.4))),.016,.015,.0225)}]));
    for(const p of pages)for(let j=0;j<p.geom.verts.length;j+=3){assert.ok(Math.abs(p.geom.verts[j])<=.98501);assert.ok(Math.abs(p.geom.verts[j+1])<=.98501)}
  }
}
console.log('PASS: full-bleed hero markup, caption placement and larger book fit at five desktop/mobile sizes.');
