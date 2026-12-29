import json,pathlib
e=json.loads(pathlib.Path('catalogue/final.json').read_text())
# These entries supplement/merge the existing commercial SKU cards. Existing slugs remain stable.
js="""// Research-backed discovery entries compiled from supplied lists. Source URLs and credits included.
const discoveryEntries = """+json.dumps(e,ensure_ascii=False,separators=(',',':'))+""";
const legacyAliases={
  'Scalpel handle no. 3':'srg-005','Metzenbaum scissors':'srg-002','Weitlaner retractor':'srg-003','Kelly hemostatic forceps':'srg-006','Mayo-Hegar needle holder':'srg-001','Adson forceps (plain)':'srg-004',
  'Kashmiri red chili':'spc-002','Ceylon cinnamon':'spc-003','Garam masala':'spc-004','Saffron':'spc-005','Black cardamom':'spc-006'
};
const spiceQuotes={
 Green:'Let fragrance arrive before the first bite.',
 'Cumin':'A little earthiness makes familiar food extraordinary.',
 'Turmeric':'A pinch of gold gives the everyday table a new glow.',
 'Saffron':'Small threads, unforgettable color.',
 'Garam masala':'A finishing touch can bring a whole dish together.',
 'Cloves':'Warmth is best discovered one small note at a time.',
 'Black pepper':'The simplest ingredient can awaken an entire dish.',
 'Sumac':'A bright, tangy finish brings richness into balance.',
 "Za'atar":'Give simple bread the character of a shared table.',
 'Ginger':'Fresh warmth is the beginning of something delicious.'
};
function foodQuote(e){return spiceQuotes[e.name]||({ 'Seeds & pods':'Toast a little, taste slowly — '+e.name+' brings its own character to the table.','Bark & buds':e.name+' reminds us that a small aromatic detail can make a dish memorable.','Fruits, berries & peppers':'Let '+e.name+' add contrast, color and a little curiosity to your cooking.','Roots, rhizomes & bulbs':'Build flavor from the ground up with a touch of '+e.name+'.','Nuts, arils, flowers & resins':'A thoughtful pinch of '+e.name+' can give a simple recipe a signature.','Leaves & herbs':'Let '+e.name+' lend a fragrant finish to something homemade.','Global blends':'Discover a new table, one sprinkle of '+e.name+' at a time.'}[e.category]||'Good ingredients make the everyday meal worth remembering.')}
for (const [i,e] of discoveryEntries.entries()){
 const old=products.find(p=>p.id===legacyAliases[e.name]);
 const newData={id:'world-'+e.division+'-'+String(i+1).padStart(3,'0'),division:e.division,name:e.name,category:e.category,image:'',imageNote:'Reference photography',photo:e.photo,referenceUrl:e.referenceUrl,referencePhoto:e.referencePhoto,referenceName:e.referenceName,topicUrl:e.topicUrl,description:e.description,care:e.division==='surgical'?'For trained clinical professionals only. Confirm the intended use, material, dimensions, compatibility, regulatory documentation and manufacturer reprocessing instructions.':e.division==='spices'?'Store according to supplier instructions; keep dried ingredients sealed, cool and dry. Confirm grade, purity, allergens and pack size before ordering.':'Start with the governing rules, suitable equipment, supervision and a safe environment. Equipment specifications and sporting availability require confirmation.',material:e.division==='surgical'?'Pattern, dimensions, material and grade on request':e.division==='spices'?'Form, grade, sourcing and packaging on request':'Equipment and apparel on request',origin:'Origin and supplier confirmation required',extra:e.extra,quote:e.division==='spices'?foodQuote(e):e.division==='sports'?'The joy of '+e.name+' is in the movement, challenge and connection it brings.':'Precision begins with choosing the right instrument for the right professional purpose.',informational:e.informational,discovery:true};
 if(old){const preserve={id:old.id,name:old.name,image:old.image,imageNote:old.imageNote,material:old.material,origin:old.origin};Object.assign(old,newData,preserve);if(e.photo){old.photo=e.photo;old.image=''}}
 else products.push(newData);
}
for (const p of products) {
 if(!p.quote) p.quote=p.division==='spices'?'The best meals begin with an ingredient chosen with care.':p.division==='sports'?'Play with passion, train with purpose.':'Quality is a commitment to every detail.';
 if(!p.extra&&p.division==='spices')p.extra=p.care;
 if(!p.extra&&p.division==='sports')p.extra='Discover training, teamwear and equipment options for your preferred collection.';
}
"""
pathlib.Path('web/catalogue.js').write_text(js)
with pathlib.Path('web/catalogue.js').open('a') as f:
 f.write("\nfor (const p of products) {if (p.id==='spc-001') p.extra='Fragrant pulao: rinse the rice, toast cumin in a little oil, add rice and water according to pack directions, simmer until tender, then rest and fluff.'; if(p.id==='spc-007') p.extra='Herbed rice: cook according to the supplied pack, then toss with toasted cumin, chopped herbs and a squeeze of lemon.';}\n")
legacy=pathlib.Path('catalogue/legacy_photos.json')
if legacy.exists():
 with pathlib.Path('web/catalogue.js').open('a') as f:
  f.write('\nconst legacyPhotos='+legacy.read_text()+';\nfor(const p of products)if(!p.photo&&!p.image&&!p.referencePhoto&&legacyPhotos[p.name])Object.assign(p,legacyPhotos[p.name]);\n')
