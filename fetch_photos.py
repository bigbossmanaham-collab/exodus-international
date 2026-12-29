import urllib.request,urllib.parse,json,re,concurrent.futures,time,pathlib,html
P=pathlib.Path('catalogue')
entries=[]
for div in ('spices','surgical','sports'):
 cat=''
 for line in (P/(div+'.txt')).read_text().splitlines():
  if not line.strip(): continue
  if line.startswith('# '):cat=line[2:];continue
  fields=line.split('|');entries.append(dict(division=div,category=cat,name=fields[0],topic=fields[1],description=fields[2],extra=fields[3] if len(fields)>3 else ''))
def api(host,params):
 params.update(format='json',formatversion=2)
 url='https://'+host+'/w/api.php?'+urllib.parse.urlencode(params)
 for i in range(2):
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'EXODUS Catalogue Research/1.0 (educational product catalogue; contact: teamexodus@gmail.com)'}),timeout=25) as res:d=json.load(res)
   if 'error' not in d:return d
  except Exception as e: pass
 return {}
def batches(xs,n):return [xs[i:i+n] for i in range(0,len(xs),n)]
topics=list(dict.fromkeys(e['topic'] for e in entries))
def wiki(ts):
 d=api('en.wikipedia.org',dict(action='query',titles='|'.join(ts),redirects=1,prop='pageimages|images',piprop='thumbnail|name',pithumbsize=500,pilicense='free',pilimit=50,imlimit=500))
 q=d.get('query',{}); lookup={p['title']:p for p in q.get('pages',[]) if not p.get('missing')};aliases={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])}
 out={}
 for t in ts:
  k=t;seen=set()
  while k in aliases and k not in seen:seen.add(k);k=aliases[k]
  if k in lookup:out[t]=lookup[k]
 return out
wiki_data={}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as exe:
 for x in exe.map(wiki,batches(topics,22)):
  wiki_data.update(x); print('Wikipedia topics resolved:',len(wiki_data),flush=True)
(P/'wiki_cache.json').write_text(json.dumps(wiki_data,ensure_ascii=False))
# Build conservative ranks: select photograph files first, reject diagrams, branding and generic icons.
bad=re.compile(r'(?i)(\.svg$|\.gif$|\.pdf$|\bmap\b|\bflag\b|\bicon\b|logo|symbol|coat.of.arms|chart|illustrat|diagram|drawing|Köhler|Koehler|medizinal|botanical|herbarium|stamp|pictogram|\.ogg$|\.webm$|\.ogv$|\bposter\b|\bpatent\b|\bstatue\b|\bpainting\b|wikipedia|\broute\b|\bmap\b)')
def normalize(s):return re.sub(r'[^a-z0-9]+',' ',s.lower().replace('_',' '))
stop={'spice','sport','sports','surgical','instrument','equipment','tool','no','of','and','the','style','family','black','white','green','red','powder','seed','seeds','leaf','leaves','dried','fresh','ground','whole','unit','set','type','pattern'}
def score(e,f,main):
 n=normalize(f); nwords=set(n.split()); topic=normalize(e['topic']); tokens=[w for w in normalize(e['name']).split() if len(w)>2 and w not in stop]
 score=0
 if f==main:score+=8
 if topic in n:score+=13
 score+=sum(5 for w in tokens if w in nwords)
 if e['division']=='spices':
  if any(w in nwords for w in ['seed','seeds','pods','spice','powder','dried','corns','peppercorns','quills','sticks','ground','root','rhizome','bark','fruit','berries']):score+=6
  if any(w in nwords for w in ['plant','flower','flowers','tree','habitat','cultivation','garden','bloom']):score-=5
 if e['division']=='surgical' and e['topic'] in ['Scalpel','Forceps','Hemostat','Surgical scissors','Retractor (medical)','Needle holder','Speculum (medical)','Towel clamp','Rongeur','Suction (medicine)','Osteotome','Periosteal elevator','Bone saw']:
  # a generic family photo is only a valid exact choice if the filename includes a variant term.
  if not any(w in nwords for w in tokens if w not in normalize(e['topic']).split()):score-=12
 if bad.search(f) or not re.search(r'\.(jpe?g|png|webp|tif?f)$',f,re.I):return -999
 return score
ranked={};allfiles=set()
for e in entries:
 w=wiki_data.get(e['topic'],{});main=w.get('pageimage','').replace('_',' ')
 files=list(dict.fromkeys(([main] if main else [])+[i['title'].removeprefix('File:').replace('_',' ') for i in w.get('images',[])]))
 choices=sorted(((score(e,f,main),f) for f in files),reverse=True)
 # At most 3 plausible candidates per item; one verified image per entry.
 choices=[f for s,f in choices if s>=7][:3]
 ranked[e['division']+'|'+e['name']]=choices;allfiles.update(choices)
print('Candidate photo files:',len(allfiles),flush=True)
def commons(fs):
 d=api('commons.wikimedia.org',dict(action='query',titles='|'.join('File:'+f for f in fs),prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=500))
 out={}
 for p in d.get('query',{}).get('pages',[]):
  ii=(p.get('imageinfo') or [{}])[0];ext=ii.get('extmetadata',{});lic=ext.get('LicenseShortName',{}).get('value','');url=ii.get('thumburl') or ii.get('url','')
  if not url or not (lic.startswith('CC ') or lic.lower().startswith('public domain') or lic=='CC0'):continue
  if not (url.startswith('https://upload.wikimedia.org/') or url.startswith('https://thumb.wikimedia.org/')):continue
  def clean(val):return html.unescape(re.sub('<[^>]+>','',val)).strip()
  out[p['title'].removeprefix('File:').replace('_',' ')]={'url':url,'page':ii.get('descriptionurl'),'file':p['title'].removeprefix('File:'),'license':lic,'licenseUrl':ext.get('LicenseUrl',{}).get('value',''),'author':clean(ext.get('Artist',{}).get('value',''))[:160]}
 return out
photos={}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
 for x in ex.map(commons,batches(sorted(allfiles),35)):
  photos.update(x);print('Verified freely licensed files:',len(photos),flush=True)
(P/'commons_cache.json').write_text(json.dumps(photos,ensure_ascii=False))
used=set();matches=0
for e in entries:
 for f in ranked[e['division']+'|'+e['name']]:
  if f in photos and f not in used:
   e['photo']=photos[f];used.add(f);matches+=1;break
 e['topicUrl']='https://en.wikipedia.org/wiki/'+urllib.parse.quote(wiki_data.get(e['topic'],{}).get('title',e['topic']).replace(' ','_'),safe='()')
(P/'enriched.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
print('Unique verified photos:',matches,'of',len(entries),flush=True)
