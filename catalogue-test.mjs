import vm from 'node:vm'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const context=vm.createContext({document:{querySelector:()=>null,addEventListener(){}},addEventListener(){},console});
for(const f of ['data.js','catalogue.js','app.js'])vm.runInContext(fs.readFileSync('web/'+f,'utf8'),context,{filename:f});
const res=vm.runInContext(`({n:products.length,divisions:Object.fromEntries(Object.keys(divisions).map(k=>[k,products.filter(p=>p.division===k).length])),pics:products.filter(p=>p.photo||p.image||p.referencePhoto).length,ids:products.map(p=>p.id),sources:products.map(p=>p.photo?.url||p.image||p.referencePhoto).filter(Boolean),locals:products.flatMap(p=>p.photo?.local?[p.photo.local]:[]),home:home(),medical:division('surgical'),food:division('spices'),sport:division('sports'),spicePage:product(products.find(p=>p.name==='Turmeric')),medicalPage:product(products.find(p=>p.name==='Jorgenson scissors')),sportPage:product(products.find(p=>p.name==='Kabaddi')),infoPage:product(products.find(p=>p.name==='Rifle shooting'))})`,context);
assert.equal(res.n,400);assert.equal(new Set(res.ids).size,res.n);
assert.deepEqual(JSON.parse(JSON.stringify(res.divisions)),{surgical:152,spices:89,sports:159});
assert.equal(new Set(res.sources).size,res.sources.length,'duplicated display reference image');
for(const f of res.locals)assert(fs.existsSync('web/assets/'+f));
for(const page of [res.home,res.medical,res.food,res.sport,res.spicePage,res.medicalPage,res.sportPage]){
 assert(!page.includes('class="ticker"'));assert(!page.includes('class="marquee"'));assert(page.includes('quote-section'))
}
assert(res.food.includes('catalog-grid'));assert(res.food.includes('Page 1 of 5'));assert(res.spicePage.includes('A little recipe'));assert(res.spicePage.includes('Golden lentils'));assert(res.medicalPage.includes('What it is used for'));assert(res.sportPage.includes('What makes it fun'));assert(!res.infoPage.includes('Request a quote'));console.log('PASS: '+res.n+' entries, '+res.pics+' distinct image references, '+res.locals.length+' locally cached images; all three catalogues, standalone quotes, recipes, use, sports info and pagination validated.');
assert.equal(res.pics,res.n,'every catalogue entry needs assigned reference photography');
const rendered=vm.runInContext('products.map(p=>({id:p.id,markup:product(p)}))',context);
for(const {id,markup} of rendered)for(const hook of ['cinematic-title','hero-photo','data-product-journey','scene-story','scene-tunnel','scene-orbit','story-dock','cinema-meter','quote-section'])assert(markup.includes(hook),id+' is missing '+hook);
console.log('PASS: all '+rendered.length+' product pages include a unique photo reference and the complete three-act scroll journey');
