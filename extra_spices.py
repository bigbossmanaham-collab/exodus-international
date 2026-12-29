import json, pathlib, urllib.request, concurrent.futures,re,html
from html.parser import HTMLParser
p=pathlib.Path('catalogue/final.json');e=json.loads(p.read_text())
slugs={'Chinese black cardamom':'red-cardamom-cao-guo','Ajwain (carom)':'ground-carom-seeds','Caraway':'caraway-seed','Brown mustard seeds':'brown-mustard-seed','Yellow mustard seeds':'yellow-mustard-seed','Celery seed':'celery-seed','White pepper':'white-peppercorns','Green peppercorns':'green-peppercorns','Long pepper':'long-pepper','Sichuan pepper':'sichuan-peppercorns','Smoked pimentón':'smoked-spanish-paprika-hot','Galangal':'galangal-whole','Garlic flakes':'minced-garlic','Onion flakes':'minced-onion','Mace':'ground-mace','Mexican vanilla':'mexican-vanilla-beans','Makrut lime leaves':'kaffir-lime-leaves','Cajun seasoning':'cajun-seasoning','Jerk seasoning':'jamaican-jerk-seasoning'}
class M(HTMLParser):
 def __init__(self):super().__init__();self.image=''
 def handle_starttag(self,t,a):
  d=dict(a)
  if t=='meta' and d.get('property')=='og:image':self.image=d.get('content','')
def get(kv):
 name,slug=kv;u='https://www.spicejungle.com/'+slug
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as r:
   s=r.read().decode('utf-8','ignore')
  m=M();m.feed(s)
  im=m.image
  if im.startswith('https://') and not 'logo' in im.lower():return name,{'referenceUrl':u,'referencePhoto':im,'referenceName':'SpiceJungle ingredient reference'}
 except Exception:pass
 return name,{'referenceUrl':u,'referenceName':'SpiceJungle ingredient reference'}
out={}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
 for k,v in ex.map(get,slugs.items()):out[k]=v;print(k, v.get('referencePhoto','link only'),flush=True)
for x in e:
 if x['name'] in out and not x.get('photo'):x.update(out[x['name']])
# Exclude non-photographic or visually unrelated article lead images.
for x in e:
 if x['name'] in ['Billiards','Breaking'] and x.get('photo'):x.pop('photo')
# Avoid linking absent Wikipedia article pages.
wiki=json.loads(pathlib.Path('catalogue/wiki_cache.json').read_text())
for x in e:
 if x['topic'] not in wiki and not x.get('photo'):x.pop('topicUrl',None)
p.write_text(json.dumps(e,ensure_ascii=False,indent=2))
print('Reference images added:',sum('referencePhoto' in v for v in out.values()))
