import json,pathlib,urllib.request,urllib.parse,re,html
p=pathlib.Path('catalogue/final.json');e=json.loads(p.read_text())
topics={
'Rugby league':'Rugby league','Ice hockey':'Ice hockey','Baseball5':'Baseball5','Tenpin bowling':'Ten-pin bowling','Billiards':'Cue sports','Combined events':'Combined track and field events','Breaking':'Breakdancing','Canoeing':'Canoeing','Alpine skiing':'Alpine skiing','Freestyle skiing':'Freestyle skiing','Nordic combined':'Nordic combined','Road cycling':'Road bicycle racing','BMX freestyle':'Freestyle BMX','Automobile racing (Formula 1)':'Formula One','Motorboat racing':'Powerboat racing','Equestrian':'Equestrianism','Dog sports':'Dog agility','Kite sports':'Kite landboarding','Flying disc sports':'Ultimate (sport)','Gaelic games':'Gaelic games'}
def api(host,q):
 q.update(format='json',formatversion=2)
 u='https://'+host+'/w/api.php?'+urllib.parse.urlencode(q)
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'EXODUS Catalogue/1.0 (reference photos; contact teamexodus@gmail.com)'}),timeout=25) as r:return json.load(r)
 except Exception:return {}
r=api('en.wikipedia.org',dict(action='query',titles='|'.join(topics.values()),redirects=1,prop='pageimages',piprop='thumbnail|name',pithumbsize=500,pilicense='free',pilimit=50))
q=r.get('query',{});aliases={a['from']:a['to'] for a in q.get('normalized',[])+q.get('redirects',[])};pages={a['title']:a for a in q.get('pages',[])}
files={}
for x,t in topics.items():
 while t in aliases and aliases[t]!=t:t=aliases[t]
 f=pages.get(t,{}).get('pageimage')
 if f and re.search(r'\.(jpe?g|png|webp)$',f,re.I) and not re.search(r'(logo|flag|map|diagram|montage|statue|icon|pictogram|formation)',f,re.I):files[x]=f.replace('_',' ')
print(files)
r=api('commons.wikimedia.org',dict(action='query',titles='|'.join('File:'+f for f in set(files.values())),prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=500))
verified={}
for a in r.get('query',{}).get('pages',[]):
 i=(a.get('imageinfo') or [{}])[0];ext=i.get('extmetadata',{});lic=ext.get('LicenseShortName',{}).get('value','')
 if not lic or not (lic.startswith('CC ') or lic.lower().startswith('public domain') or lic=='CC0'):continue
 u=i.get('thumburl') or i.get('url','')
 if not u.startswith(('https://upload.wikimedia.org/','https://thumb.wikimedia.org/')):continue
 f=a['title'].removeprefix('File:').replace('_',' ')
 verified[f]=dict(url=u,page=i.get('descriptionurl'),file=f,license=lic,licenseUrl=ext.get('LicenseUrl',{}).get('value',''),author=html.unescape(re.sub('<[^>]+>','',ext.get('Artist',{}).get('value','')))[:160])
used={(x.get('photo') or {}).get('file') for x in e};n=0
for x in e:
 f=files.get(x['name'])
 if not x.get('photo') and f in verified and f not in used:
  x['photo']=verified[f];used.add(f);n+=1
p.write_text(json.dumps(e,ensure_ascii=False,indent=2))
print('Added',n,'sports photos')
