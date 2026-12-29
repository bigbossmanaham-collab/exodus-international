import urllib.request,urllib.parse,json,re,html,concurrent.futures,pathlib
P=pathlib.Path('catalogue')
q={'Baseball5':'baseball5 game','Tenpin bowling':'ten pin bowling player','Billiards':'billiards pool balls table','Breaking':'breakdance competition bboy','Canoeing':'canoe racing competition','Alpine skiing':'alpine skiing slalom','Freestyle skiing':'freestyle skiing moguls','Nordic combined':'nordic combined skiing','BMX freestyle':'BMX freestyle competition','Motorboat racing':'powerboat racing','Rifle shooting':'sport shooting competition','Pistol shooting':'pistol shooting olympic competition','Trap shooting':'trap shooting competition','Skeet shooting':'skeet shooting competitor','Equestrian':'equestrian show jumping competition','Hunting':'hunting outdoors wildlife conservation','Gaelic games':'Gaelic football match','Mahlep':'mahleb seeds','White cardamom':'white cardamom pods','Brown mustard seeds':'Brassica juncea mustard seeds','Kashmiri red chili':'Kashmiri red chilli dried'}
def search(item):
 k,t=item
 args=dict(action='query',generator='search',gsrsearch=t+' filetype:bitmap',gsrnamespace=6,gsrlimit=10,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=600,format='json',formatversion=2)
 u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(args)
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'EXODUS catalogue research/1.0'}),timeout=20) as z:d=json.load(z)
 except:return k,[]
 arr=[]
 for x in sorted(d.get('query',{}).get('pages',[]),key=lambda x:x.get('index',99)):
  f=x['title'][5:]
  if not re.search(r'\.(jpe?g|png|webp)$',f,re.I) or re.search('logo|diagram|flag|icon|map|pictogram|illustration',f,re.I):continue
  ii=x.get('imageinfo',[{}])[0];e=ii.get('extmetadata',{});lic=e.get('LicenseShortName',{}).get('value','')
  if not (lic.startswith('CC ') or lic.lower().startswith('public domain') or lic=='CC0'):continue
  url=ii.get('thumburl') or ii.get('url','')
  if not url:continue
  arr.append(dict(url=url,page=ii.get('descriptionurl'),file=f,license=lic,licenseUrl=e.get('LicenseUrl',{}).get('value',''),author=html.unescape(re.sub('<[^>]+>','',e.get('Artist',{}).get('value','')))[:160]))
 return k,arr
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 data=dict(ex.map(search,q.items()))
(P/'gap_candidates.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
for k,v in data.items():print(k,':',' | '.join(x['file'] for x in v)[:400])
