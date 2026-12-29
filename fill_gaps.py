import urllib.request,urllib.parse,json,re,html,concurrent.futures,pathlib
P=pathlib.Path('catalogue')
def get(url,timeout=18):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 EXODUS discovery catalogue'}),timeout=timeout) as r:return r.read().decode('utf8','ignore')
 except: return ''
def parse_cat(u):
 t=get(u);rows=[]
 for m in re.finditer(r'<a data-card="" href="([^"]+)">(.*?)</a>',t,re.S):
  url,inner=m.groups(); name=re.search(r'<h3 data-title="">(.*?)</h3>',inner); im=re.search(r'<img[^>]*src="([^"]+)"',inner)
  if name and im:rows.append({'name':html.unescape(name[1]),'url':urllib.parse.urljoin(u,url),'photo':urllib.parse.urljoin(u,im[1])})
 return rows
start='https://noonsurgical.com'
s=get(start+'/instruments');paths=list(dict.fromkeys(re.findall(r'href="(/instruments/[^/"?#]+)"',s)))
rows=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as x:
 for cat in x.map(parse_cat,[start+p for p in paths]):
  rows.extend(cat);print('Noon indexed',len(rows),flush=True)
(P/'noon_sources.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
