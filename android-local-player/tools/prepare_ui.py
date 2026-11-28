from pathlib import Path
import re,shutil,json
from translate_ui import english,TRANSLATIONS,POST_TRANSLATIONS
root=Path(__file__).resolve().parents[1]; original=root/'ui-template'; assets=root/'app/src/main/assets';assets.mkdir(exist_ok=True,parents=True)
for n in ['zicmu-theme.css','app.css','ripple.css']:shutil.copy2(original/n,assets/n)
shutil.copytree(original/'fonts',assets/'fonts',dirs_exist_ok=True)
shutil.rmtree(assets/'logos',ignore_errors=True)
for name in ['zicmu-covers.js','zicmu-logos.js']:shutil.copy2(original/name,assets/name)
for stale in ['neo-foundation.css','neo-icons.css','neo-icons-extra.css']:(assets/stale).unlink(missing_ok=True)
html=(original/'index.html').read_text()
html=html.replace('<script src="fixtures.js"></script>','<nav id="screen-index" hidden></nav><script src="routes.js"></script>')
html=html.replace('</head>','<meta http-equiv="Content-Security-Policy" content="default-src \'self\' data:; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; font-src \'self\' data:; connect-src \'none\'; img-src \'self\' data:; object-src \'none\'; frame-src \'none\'; worker-src \'self\'; base-uri \'none\'"><link rel="stylesheet" href="native.css"><link rel="stylesheet" href="ripple.css"></head>')
(assets/'index.html').write_text(english(html).replace('lang="fr"','lang="en"'))
(assets/'native.css').write_text('html,body{width:100%;height:100%;min-height:0;overflow:hidden}.system-bar,.gesture-area,.prototype-guide,.presentation-note,#screen-index{display:none!important}')
screens=json.loads((root/'ui-template/screen-mapping.json').read_text());routes=['first-use','collection','sources','folder','search','playlists','playlist','editor','player','queue','details','identify','review','settings'];labels=['First launch','Zicmu','Folders','Folder','Search','Playlists','Playlist','Editor','Now playing','Queue','Details','Identification','Review','Settings']
routes.extend(['albums','album']);labels.extend(['Albums','Album']);screens.extend([{'id':'A01'},{'id':'A02'}])
(assets/'routes.js').write_text('const DEMO='+json.dumps({'tracks':[],'sources':[],'likes':[],'playlists':[],'screens':[[s['id'],r,l]for s,r,l in zip(screens,routes,labels)]},ensure_ascii=False)+';')
license_file=root/'vendor/chromaprint/LICENSE.md'
notices=license_file.read_text() if license_file.exists() else (root/'.tooling/chromaprint/LICENSE.md').read_text()
notices+='\n\n'+'\n\n'.join(p.name+'\n'+p.read_text() for p in sorted((root/'licenses').glob('*.txt')))
with (assets/'routes.js').open('a') as output:output.write('\nconst THIRD_PARTY_NOTICES='+json.dumps(notices)+';')

s=(original/'app.js').read_text();start=s.index('let model=initialModel();');end=s.index('let state=',start);s=s[:start]+"let nativeState=JSON.parse(AndroidPlayer.getState());let model={...initialModel(),...nativeState.model};DEMO.tracks=nativeState.tracks;let nativeFolders=nativeState.folders;\n"+s[end:]
s=s[:s.index('const initialRoute=')]+"\n"
s=re.sub(r'^setInterval\(\(\)=>\{const s=model.session.*$', '',s,flags=re.M)
s=s.replace("const trackById=id=>DEMO.tracks.find(t=>t.id===Number(id));","const trackById=id=>uiTrackById.get(Number(id));")
s=s.replace("const sourceById=id=>model.sources.find(s=>s.id===id);","const sourceById=id=>uiSourceById.get(id);")
s=s.replace("const playlistById=id=>model.playlists.find(p=>p.id===id);","const playlistById=id=>uiPlaylistById.get(id);")
s=s.replace("const activeTracks=()=>DEMO.tracks.filter(known);","const activeTracks=()=>uiActiveTracks;")
s=s.replace("const currentTrack=()=>model.session?trackById(model.session.queue[model.session.index]?.trackId):null;","const currentTrack=()=>model.session?trackById(model.session.currentTrackId??model.session.queue?.[model.session.index]?.trackId):null;")
s=s.replace("const known=t=>!!sourceById(t.source)&&!['new','scanning-new'].includes(sourceById(t.source).status);","const known=t=>!!t&&trackMembers(t).some(m=>{const s=sourceById(m.source);return s&&!['new','scanning-new'].includes(s.status);});")
s=s.replace("const available=t=>known(t)&&['ready','refreshing'].includes(sourceById(t.source).status);","const available=t=>!!t&&known(t)&&t.available;")
s=re.sub(r'^const trackPath=.*$',"const trackPath=t=>{if(!t)return '';const m=membership(t),s=m?sourceById(m.source):null;return (s?.name||t.lastSource||'Source retirée')+(m?.path?' / '+m.path:t.lastFolder?' / '+t.lastFolder:'');};",s,flags=re.M)
s=s.replace("  if(route==='review'&&!model.cache[state.params.id])model.cache[state.params.id]=candidateFor(state.params.id);",'')
s=s.replace("  if(['player','queue'].includes(route)&&!model.session&&availableTracks().length)createSession(availableTracks().map(t=>t.id),availableTracks()[0].id,false);",'')
s=s.replace("s.status==='unavailable'","['unavailable','access','failed'].includes(s.status)")
s=s.replace("'Lecture locale simulée'","'Lecture locale'")
s=s.replace('lookupEnabled:false','lookupEnabled:true,skipDuplicates:true').replace("'Nom A–Z'","'Titre ou nom A–Z'").replace("'Nom Z–A'","'Titre ou nom Z–A'")
s=s.replace("String(value??'')","(value!=null&&typeof value==='object'?JSON.stringify(value):String(value??''))")
s=s.replace('minutes(tracks.reduce((sum,t)=>sum+t.duration,0))','summaryDuration(tracks)').replace('minutes(tracks.reduce((a,t)=>a+t.duration,0))','summaryDuration(tracks)')
s=s.replace("${duration(t.duration)}","${t.duration>0?duration(t.duration):'Durée inconnue'}")
s=s.replace("${Math.min(100,s.position/t.duration*100)}","${t.duration>0?Math.min(100,s.position/t.duration*100):0}")
s=s.replace("const renderers={'first-use':","const renderers={albums:renderAlbums,album:renderAlbum,'first-use':")
s=re.sub(r"document.title=`[^`]+`;","document.title='Zicmu';",s)
# Replace complete top-level declarations while preserving independent view state and operations.
new=(root/'tools/ui-native.js').read_text();pattern=re.compile(r'^function (\w+)\(',re.M)
functions=list(pattern.finditer(new));extra=[]
for i,m in enumerate(functions):
 end=functions[i+1].start() if i+1<len(functions) else len(new);block=new[m.start():end].strip()+'\n';name=m.group(1);old=re.search(r'^function '+name+r'\(',s,re.M)
 if old:
  tail=s[old.end():];nxt=re.search(r'^(?:function |const |let |document\.|window\.|setInterval\(|render\(\);)',tail,re.M);stop=old.end()+nxt.start() if nxt else len(s);s=s[:old.start()]+block+s[stop:]
 else:extra.append(block)
# Remove developer-only guide and demo reset controls and dead fixture factories.
for name in ['candidateFor','guide','jump','chooseFolder','createSession','runJob']:
 old=re.search(r'^function '+name+r'\(',s,re.M)
 if old:
  nxt=re.search(r'^(?:function |const |let |document\.|window\.|setInterval\(|render\(\);)',s[old.end():],re.M);stop=old.end()+nxt.start() if nxt else len(s);s=s[:old.start()]+s[stop:]
s=re.sub(r"^    case '(?:reset-demo|reconnect|clear-cache|pause-job|resume-job|toggle-play|repeat|queue-play|queue-remove)':.*$",'',s,flags=re.M)
s=s.replace("    case 'guide':guide();break;",'').replace("    case 'jump':jump(id);break;",'').replace("    case 'choose-folder':chooseFolder(id);break;",'')
s=s.replace("source:t.source,path:t.folder", "source:membership(t)?.source,path:membership(t)?.path||''")
s=s.replace('aria-label="${isAvailable?\'Lire\':\'Voir la disponibilité de\'} ${esc(t.name)}"', 'aria-label="${isAvailable?\'Lire\':\'Voir la disponibilité de\'} ${esc(t.name)}${!isAvailable?\' · \'+esc(availabilityReason(t)):\'\'}"')
s=s.replace('\'<span class="error-reason" style="display:block">Stockage indisponible</span>\'', '`<span class="error-reason" style="display:block">${esc(availabilityReason(t))}</span>`')
s=s.replace('\'<p class="small danger" style="margin-bottom:12px">Stockage indisponible. Reconnectez le dossier pour lire ce fichier.</p>\'', '`<p class="small danger" style="margin-bottom:12px">${esc(availabilityReason(t))}. Rétablissez l’accès au dossier pour lire ce fichier.</p>`')
s=s.replace('<div class="sheet-menu">${menuItem(liked?', '<div class="sheet-menu">${!ok?menuItem(\'Gérer les dossiers\',\'sources\',undefined,\'folder\'):\'\'}${menuItem(liked?')


s=s.replace("${model.accepted[t.id]?.artist?' · '+esc(model.accepted[t.id].artist):''}", '')

s=s.replace('<div class="player-cover">${icon(\'file_doc\')}<strong>${esc(t.type)}</strong></div>', '${coverShell(t)}${model.accepted[t.id]?.album||model.accepted[t.id]?.release?`<p class="small muted album-label">${esc(model.accepted[t.id].album||model.accepted[t.id].release)}</p>`:\'\'}<p class="tiny muted" role="status">${esc(identificationStatus(t))}</p>')
s=s.replace('<span class="file-tile ${isAvailable?\'\':\'unavailable\'}">${icon(\'file_doc\')}</span>', '<span class="file-tile ${isAvailable?\'\':\'unavailable\'}">${coverImage(t)||icon(\'file_doc\')}</span>')
s=s.replace('<span class="file-tile" style="width:32px;height:40px">${icon(\'file_doc\')}</span>', '<span class="file-tile" style="width:32px;height:40px">${coverImage(t)||icon(\'file_doc\')}</span>')
s=s.replace('esc(t.name)','esc(trackLabel(t))').replace("model.likes.includes(t.id)","uiLiked.has(t.id)")
s+='\n'+''.join(extra)+'\n'+(root/'tools/ui-events.js').read_text()
s=re.sub(r'^const icon=.*$','',s,flags=re.M)
s=(root/'tools/zicmu-icons.js').read_text()+'\n'+(root/'tools/search-logic.js').read_text()+'\n'+(root/'tools/ui-performance.js').read_text()+'\n'+s+'\n'+(root/'tools/ui-updates.js').read_text()+'\n'+(root/'tools/ui-votes-scroll.js').read_text()+'\n'+(root/'tools/album-logic.js').read_text()+'\n'+(root/'tools/ui-albums16.js').read_text()+'\n'+(root/'tools/ui-zicmu17.js').read_text()+'\n'+(root/'tools/ui-generated-art.js').read_text()+'\n'+(root/'tools/ui-logo.js').read_text()+'\n'+(root/'tools/ui-features18.js').read_text()+'\n'+(root/'tools/ui-player-search18.js').read_text()+'\n'+(root/'tools/ui-ux181.js').read_text()+'\n'+(root/'tools/ui-ripple.js').read_text()+'\ninitializeUiPerformance();render();\n'
shutil.copy2(root/'tools/search-worker.js',assets/'search-worker.js')
for name in ['album-worker.js','album-logic.js','search-logic.js']:shutil.copy2(root/'tools'/name,assets/name)
s=s.replace("${menuItem(liked?'Retirer des favoris':'Ajouter aux favoris','menu-like',id,liked?'heart_active':'heart')}",'')
s=s.replace('likes:[...DEMO.likes],','likes:[...DEMO.likes],dislikes:[],')
s='const SYSTEM_TRANSLATIONS='+json.dumps({**TRANSLATIONS,**json.loads((root/'tools/native-messages-en.json').read_text()),**POST_TRANSLATIONS},ensure_ascii=False)+';\nconst SYSTEM_COPY=Object.entries(SYSTEM_TRANSLATIONS).sort((a,b)=>b[0].length-a[0].length);function systemText(value){let text=String(value||"");for(let pass=0;pass<2;pass++)for(const [source,target] of SYSTEM_COPY)text=text.split(source).join(target);return text;}\n'+english(s)
(assets/'app.js').write_text(s)
print('Production screens prepared:',len(s),'JavaScript characters')
