import json,pathlib,urllib.request,urllib.parse,concurrent.futures,html,re
P=pathlib.Path('catalogue');path=P/'final.json';d=json.loads(path.read_text())
noon=json.loads((P/'noon_sources.json').read_text());cst=json.loads((P/'cst_sources.json').read_text())
e=json.loads((P/'selected_external.json').read_text())
nmap={'Scalpel handle no. 3 long':'Scalpel Handle No. 3L','Doyen intestinal forceps':'Doyen Intestinal Clamp Forceps','Cheatle transfer forceps':'Cheatle Sterilizing Forceps','Desjardin forceps':'Desjardins Gall Stone Forceps','Backhaus towel clamp':'Backhaus Towel Clamp','Jones towel clamp':'Jones Towel Clamp','Hooklet retractor':'Cushing Saddle Hooklet','Alm retractor':'Alm Self-Retaining Retractor','Surgical chisel':'Alexander Bone Chisel','Surgical gouge':'Alexander Bone Gouge'}
for k,n in nmap.items():
 q=next(x for x in noon if x['name']==n);e[k]={'url':q['photo'],'page':q['url'],'title':q['name'],'group':'Noon Surgical'}
q=next(x for x in cst if x['name']=='Right Angle Clamp');e['Right-angle clamp']={'url':q['photo'],'page':q['url'],'title':q['name'],'group':'CSTSetup'}
commons={'Tenpin bowling':'20160511 High backswing in bowling - John Hughes - Armed Forces Sports.jpg','Billiards':'Carom Billiards EC Brandenburg Havel-GER 2013-04-20 24-Leppens.JPG','Canoeing':'Women C-2.jpg','Alpine skiing':'20170213 HIRSCHER MARCEL C6864.jpg','Freestyle skiing':'Акробатика Фристайл.JPG','Nordic combined':'20180128 FIS NC Worldcup Seefeld Ilka Herola 850 2666.jpg','BMX freestyle':'Glenn Salyers.jpg','Rifle shooting':'02 - 2023 Welsh 50Metre Smallbore Rifle Championship.jpg','Pistol shooting':'Celine Goberville during Air Pistol match at London 2012 Summer Olympic Games.jpg','Trap shooting':'Walton Eller at 2008 Summer Olympics double trap finals.JPG','Skeet shooting':'Hancock9008 (28327862343).jpg','Equestrian':'WEG 2010 - Dressage Qualifying.jpg','Hunting':'BedaleHunt2005.jpg','Gaelic games':"Aidan O'Mahony & Eoin Bradley.jpg"}
def qcommons():
 params=dict(action='query',titles='|'.join('File:'+f for f in commons.values()),prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=700,format='json',formatversion=2)
 u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'EXODUS catalogue research/1.0'}),timeout=25) as z:j=json.load(z)
 except Exception as exc:print('Commons',exc);return {}
 out={}
 for p in j.get('query',{}).get('pages',[]):
  ii=(p.get('imageinfo') or [{}])[0];m=ii.get('extmetadata',{});lic=m.get('LicenseShortName',{}).get('value','')
  if not (lic.startswith('CC ') or lic.lower().startswith('public domain') or lic=='CC0'):continue
  f=p['title'][5:];u=ii.get('thumburl') or ii.get('url','')
  if u:out[f]={'url':u,'page':ii.get('descriptionurl'),'file':f,'license':lic,'licenseUrl':m.get('LicenseUrl',{}).get('value',''),'author':html.unescape(re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')))[:160]}
 return out
photo=qcommons()
used=set(x.get('photo',{}).get('url') or x.get('referencePhoto') for x in d)
new=0
for x in d:
 k=x['name']
 if x.get('photo') or x.get('referencePhoto'):continue
 f=commons.get(k)
 if f in photo and photo[f]['url'] not in used:
  x['photo']=photo[f];used.add(photo[f]['url']);new+=1;continue
 if k in e and e[k]['url'] not in used:
  r=e[k];x['referencePhoto']=r['url'];x['referenceUrl']=r['page'];x['referenceName']=urllib.parse.urlparse(r['page']).netloc+' · source photograph';used.add(r['url']);new+=1
path.write_text(json.dumps(d,ensure_ascii=False,indent=2))
for x in d:
 if not(x.get('photo') or x.get('referencePhoto')):print('MISSING',x['name'])
print('NEW',new)
