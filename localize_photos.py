import json, pathlib, urllib.request, concurrent.futures, hashlib, tempfile, subprocess, os
p=pathlib.Path('catalogue/final.json');e=json.loads(p.read_text());out=pathlib.Path('web/assets');jobs=[]
# Localize primary browsing images for every division while keeping the remaining Wikimedia thumbnails source-linked.
for div in ('spices','surgical','sports'):
 jobs.extend([x for x in e if x['division']==div and 'photo' in x][:18])
extra={'Tenpin bowling','Billiards','Canoeing','Alpine skiing','Freestyle skiing','Nordic combined','BMX freestyle','Rifle shooting','Pistol shooting','Trap shooting','Skeet shooting','Equestrian','Hunting','Gaelic games'}
jobs.extend([x for x in e if x['name'] in extra and x.get('photo') and not x['photo'].get('local')])
def photo(x):
 ph=x['photo'];filename='ref-'+hashlib.sha256(ph['file'].encode()).hexdigest()[:12]+'.webp';dest=out/filename
 try:
  if dest.exists():ph['local']=filename;return True
  with urllib.request.urlopen(urllib.request.Request(ph['url'],headers={'User-Agent':'EXODUS Catalogue/1.0 (reference images; contact teamexodus@gmail.com)'}),timeout=13) as r:
   b=r.read(2_000_000)
  with tempfile.NamedTemporaryFile() as f:
   f.write(b);f.flush();subprocess.run(['convert',f.name,'-auto-orient','-resize','480x380>','-strip','-quality','62',str(dest)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=18)
  if dest.stat().st_size<100:raise ValueError()
  ph['local']=filename;return True
 except Exception:
  dest.unlink(missing_ok=True);return False
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
 results=list(ex.map(photo,jobs))
p.write_text(json.dumps(e,ensure_ascii=False,indent=2));print('Local photos cached',sum(results),'of',len(jobs))
