import json,re,pathlib,unicodedata,urllib.parse,collections
p=pathlib.Path('catalogue')
entries=json.loads((p/'enriched.json').read_text())
photos=json.loads((p/'commons_cache.json').read_text())
cst=json.loads((p/'cst_sources.json').read_text())
# Remove misleading variants, generic industrial tools, diagrams, procedures or unrelated file matches.
reject=set('White cardamom|Chinese black cardamom|Ajwain (carom)|Brown mustard seeds|Celery seed|Mahlep|Green peppercorns|Long pepper|Sichuan pepper|Smoked pimentón|Garlic flakes|Galangal|Mexican vanilla|Mace|Makrut lime leaves|Cajun seasoning|Scalpel handle no. 3 long|Scalpel blade no. 10|Scalpel blade no. 11|Iris scissors|K-wire cutter|Pin cutter|Wire cutter|Gerald forceps|Bulldog clamp|Javid carotid clamp|Davis mouth gag|Ryder needle holder|Hemoclip applier|Surgical stapler|Skin clip applier|Surgical reamer|Surgical caliper|Hoke osteotome|Sauerbruch rongeur|Rigid endoscope|Flexible endoscope|Cystoscope|Arthroscope|Articulating laparoscopic instrument|Rugby league|Ice hockey|Tenpin bowling|Marathon|Javelin throw|Taekwondo|Rifle shooting|Pistol shooting|Trap shooting|Skeet shooting|Hunting|Gaelic football|Automobile racing (Formula 1)'.split('|'))
# Prefer photographed ingredients and active-play images over generic article lead images.
replace={'Cumin':'Cumin.JPG','Sesame seeds':'Sa white sesame seeds.jpg','Black pepper':'Dried Peppercorns.jpg','Allspice':'AllspiceBowl.JPG','Turmeric':'Turmeric-powder.jpg','Mediterranean bay leaf':'Bay Leaves.JPG','Tennis':'Tennis shake hands after match.jpg','Table tennis':'Competitive table tennis.jpg','Marathon':'Commgames 2006 Mens Marathon.jpg','Javelin throw':'Thomas Röhler 2011.jpg','Taekwondo':'Milad Kharchegani at the 2016 Summer Olympics.jpg','Gaelic football':'Gaelic football ball on pitch.jpg'}
# Explicit matches from the linked professional instrument reference.
aliases={
'Scalpel handle no. 3':'3-knife-handle','Scalpel handle no. 7':'7-knife-handle','Mayo scissors (straight)':'straight-mayo-scissor','Mayo scissors (curved)':'curved-mayo-scissor','Metzenbaum scissors':'metzenbaum-scissor','Iris scissors':'curved-iris-scissor','Tenotomy scissors':'stevens-tenotomy-scissor','Potts scissors':'potts-smith-scissors','Adson forceps (plain)':'smooth-adson','Adson-Brown forceps':'adson-brown-forceps','DeBakey forceps':'debakey-tissue-forceps','Russian tissue forceps':'russian-tissue-forceps','Allis tissue forceps':'allis-forceps','Babcock forceps':'babcock-tissue-forceps','Perforating towel clip':'towel-clamp','Mosquito hemostat':'hartman-mosquito-forceps','Crile hemostat':'crile-forceps','Kelly hemostatic forceps':'kelly-forceps','Rochester-Pean clamp':'rochester-pean-forceps','Kocher clamp':'kocher-forceps','Mixter clamp':'mixter-forceps','Fogarty vascular clamp':'fogarty-clamp','Army-Navy retractor':'army-navy-retractor','Richardson retractor':'richardson-retractor','Deaver retractor':'deaver-retractor-with-a-hollow-handle','Senn retractor':'senn-retractor','Weitlaner retractor':'weitlaner-retractor','Balfour retractor':'balfour-retractor','Bookwalter system':'bookwalter-retractor','Weighted vaginal speculum':'auvard-vaginal-speculum','Mayo-Hegar needle holder':'mayo-hegar-needle-holder-2','Olsen-Hegar needle holder':'olsen-hegar-needle-holder','Castroviejo needle holder':'castroviejo-needle-holder','Ryder needle holder':'ryder-needle-holder','Crile-Wood needle holder':'crile-wood-needle-holder','Heaney needle holder':'heaney-needle-holder','Hemoclip applier':'hemostatic-clip-applier','Yankauer suction tip':'yankauer-suction-tube','Ferguson-Frazier suction tip':'ferg-frazier-suction','Poole suction tip':'poole-suction-probe','Suction-irrigator':'suction-irrigator','Surgical drill':'stryker-drill','Depth gauge':'orthopedic-depth-gauge','Surgical caliper':'orthopedic-calipers','Freer periosteal elevator':'freer-elevator','Penfield dissector no. 3':'penfield-3','Penfield dissector no. 4':'penfield-4','Trocar':'laparoscopic-trocar','Cystoscope':'cystoscope-30-degree','Arthroscope':'arthroscope-sinuscope','Ureteral stent':'double-j-ureteral-stent','Uterine sound':'uterine-sound','Uterine manipulator':'uterine-manipulator','Robotic surgical console':'da-vinci-xi-surgical-system','Monopolar electrosurgical unit':'electrosurgical-unit','Bipolar diathermy unit':'bipolar-electrosurgical-generator','Kirschner wire (K-wire)':'kirschner-wire','Surgical stapler':'linear-cutter-stapler','Skin clip applier':'skin-stapler-2','Rigid endoscope':'laparoscope','Flexible endoscope':'flexible-gastroscope','Right-angle clamp':'mixter-forceps'
}
tms={'Dunhill clamp':'Dunhill-clip.jpg','Lane tissue forceps':'Tissue-Lanes.jpg','Littlewood forceps':'Littlewoods-forceps.jpg','Sawtell clamp':'Sawtell-scissors.jpg','Spencer Wells forceps':'Spencer-Wells.jpg','Gillies tissue forceps':'Gillies-forceps.jpg','Langenbeck retractor':'Langenbeck-all.jpg','Norfolk & Norwich retractor':'Retractor-Norfolk-and-Norwich.jpg','Travers retractor':'Retractor-Travers.jpg','Rampley sponge-holding forceps':'Sponge-Holding-Rampley.jpg'}
cstby={r['url'].split('/')[-1]:r for r in cst}
used=set()
for e in entries:
 name=e['name']; div=e['division']
 if name in reject:e.pop('photo',None)
 if name in replace and replace[name] in photos:e['photo']=photos[replace[name]]
 if div=='surgical':
  target=cstby.get(aliases.get(name,''))
  if target:
   e['referenceUrl']=target['url'];e['referencePhoto']=target['photo'];e['referenceName']='CSTSetup'
  elif name in tms:
   e['referenceUrl']='https://teachmesurgery.com/skills/surgical-equipment/surgical-instruments/';e['referencePhoto']='https://teachmesurgery.com/wp-content/uploads/2021/03/'+tms[name];e['referenceName']='TeachMeSurgery'
  else:
   e['referenceUrl']='https://cstsetup.com/instruments';e['referenceName']='CSTSetup instrument index'
 elif div=='spices':
  e['referenceUrl']='https://www.spicejungle.com/list-of-spices';e['referenceName']='SpiceJungle A–Z'
 else:
  e['referenceUrl']='https://en.wikipedia.org/wiki/List_of_sports';e['referenceName']='Global sports index'
 if 'photo' in e:
  f=e['photo']['file']
  if f in used:e.pop('photo',None)
  else:used.add(f)
 # No firearms, hunting or related target-sport sales.
 e['informational']=div=='sports' and ('Informational' in e['extra'] or name in ['Biathlon','Modern pentathlon','Fencing','Kendo','Horse racing','Hunting'])
# Additional safe image references are external links, not copied if license is unknown.
(p/'final.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
print('Entries',len(entries),'photos',sum('photo' in e for e in entries),'exact linked references',sum('referencePhoto' in e for e in entries))
