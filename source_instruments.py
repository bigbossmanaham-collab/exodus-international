import urllib.request,concurrent.futures,re,html,json, pathlib,difflib,urllib.parse
P=pathlib.Path('catalogue')
cats=['accessory','clamping-occluding','cutting-dissecting','grasping-holding','retracting-exposing','suctioning','suturing-stapling','equipment','supplies','dilating','probing','viewing']
def get(cat):
 u='https://cstsetup.com/instruments/'+cat
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as r:s=r.read().decode()
 except Exception:return []
 out=[]
 for m in re.finditer(r'<a\b[^>]*class="fg-item"[^>]*href="(/instrument/[^"]+)"[^>]*>(.*?)</a>',s,re.S):
  url,inner=m.groups();im=re.search(r'<img\b[^>]*src="([^"]+)"',inner);b=re.search(r'<b>(.*?)</b>',inner,re.S)
  if im and b:out.append({'name':html.unescape(re.sub('<[^>]+>','',b[1])),'url':'https://cstsetup.com'+url,'photo':'https://cstsetup.com'+im[1],'category':cat})
 return out
rows=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
 for x in ex.map(get,cats):rows.extend(x);print('Instrument source index:',len(rows),flush=True)
(P/'cst_sources.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('Total',len(rows))
