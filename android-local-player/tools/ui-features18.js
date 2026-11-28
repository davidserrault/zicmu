// Local playlist visuals and selection tools; audio and identification remain native operations.
function playlistDefaultSeed18(playlist){return 'zicmu-playlist:'+String(playlist.id||playlist.newId||'draft');}
function playlistSeed18(playlist){return typeof playlist.artworkSeed==='string'&&playlist.artworkSeed.trim()?playlist.artworkSeed:playlistDefaultSeed18(playlist);}
function playlistArtwork18(playlist,size=256,description=''){
  return `<img class="album-image" data-generated-cover-key="${esc(playlistSeed18(playlist))}" data-generated-cover-size="${size}" data-generated-cover-pending="true" data-cover-kind="generated" alt="${esc(description||'Generated artwork for '+(playlist.name||'this playlist'))}" loading="lazy" decoding="async">`;
}
function playlistDraft18(){const draft=state.draft;if(!draft)return null;draft.newId||=draft.id||uid();if(!Object.prototype.hasOwnProperty.call(draft,'artworkSeed'))draft.artworkSeed=playlistById(draft.id)?.artworkSeed||'';return draft;}

renderPlaylists=function(){
  setHeader('My playlists','Created on this device');
  return `<div class="stack zicmu-playlists">${model.playlists.length?btn('Create playlist','create-playlist',{variant:'primary',full:true,icon:'add'}):''}${model.playlists.length?model.playlists.map(playlist=>{const tracks=playlistTracks(playlist);return `<article class="playlist-card"><button class="playlist-open" data-action="open-playlist" data-id="${esc(playlist.id)}"><span class="playlist-cover">${playlistArtwork18(playlist)}</span><span class="grow"><span class="playlist-title">${esc(playlist.name)}</span><span class="small muted playlist-count">${tracks.length} files · ${tracks.filter(available).length} available</span><span class="tiny muted playlist-duration">${summaryDuration(tracks)}</span></span></button>${iconButton('more','Options for playlist '+playlist.name,'playlist-menu',playlist.id,true)}</article>`;}).join(''):empty('Your first playlist','Organize files from your collection without moving them.','create-playlist','Create playlist','list',true)}<p class="tiny muted">Playlists stay on this device. They do not copy or move audio files.</p></div>`;
};
renderers.playlists=renderPlaylists;
const renderPlaylistBefore18=renderPlaylist;
renderPlaylist=function(){const playlist=playlistById(state.params.id);const html=renderPlaylistBefore18();if(!playlist)return html;return html.replace(/<div class="playlist-cover large">[\s\S]*?<\/div>/,`<button type="button" class="playlist-cover large" data-action="playlist-artwork" data-id="${esc(playlist.id)}" aria-label="Change playlist artwork">${playlistArtwork18(playlist,512)}</button>`);};
renderers.playlist=renderPlaylist;
const renderEditorBefore18=renderEditor;
renderEditor=function(){const draft=playlistDraft18();const html=renderEditorBefore18();if(!draft)return html;return html.replace('<form id="playlist-form" class="stack">',`<form id="playlist-form" class="stack"><div class="row playlist-editor-artwork"><span class="playlist-cover">${playlistArtwork18({...draft,id:draft.id||draft.newId})}</span>${btn('Change artwork','playlist-artwork',{id:'draft',icon:'refresh'})}</div>`).replace('id="save-playlist"','id="save-playlist" '+(featureSave18?'disabled':''));};
renderers.editor=renderEditor;
playlistMenu=function(id){const playlist=playlistById(id||state.params.id);if(!playlist)return;showSheet(playlist.name,`<div class="sheet-menu">${menuItem('Change artwork','playlist-artwork',playlist.id,'refresh')}${menuItem('Edit playlist','edit-playlist',playlist.id,'edit')}${menuItem('Rename','rename-playlist',playlist.id,'edit')}${menuItem('Duplicate','duplicate-playlist',playlist.id,'copy')}${menuItem('Delete playlist','delete-playlist',playlist.id,'delete')}</div>`,btn('Cancel','close-sheet',{variant:'tertiary',full:true}),{type:'playlist-menu',id:playlist.id});};
const duplicatePlaylistBefore18=duplicatePlaylist;
duplicatePlaylist=function(id){const seed=playlistById(id)?.artworkSeed;duplicatePlaylistBefore18(id);if(state.draft&&seed){state.draft.artworkSeed=seed;render({keepScroll:true});}};

let featureSave18=null;
function saveFeature18(change,complete){
  if(featureSave18||uiPendingPreferenceSaves){notify('Wait for the current changes to finish saving.');return false;}
  featureSave18={complete};
  try{change();save();if(!uiPendingPreferenceSaves){featureSave18=null;complete(null);}return true;}
  catch(error){featureSave18=null;complete(error.message||'Changes could not be saved.');return false;}
}
const preferenceFinishedBefore18=window.preferenceSaveFinished;
window.preferenceSaveFinished=function(error){preferenceFinishedBefore18(error);if(featureSave18){const task=featureSave18;featureSave18=null;task.complete(error||null);}else if(state.modal?.type==='playlist-artwork')renderPlaylistArtworkChooser18();};
savePlaylist=function(){
  if(featureSave18||!validatePlaylist()){$('#playlist-name')?.focus();return;}
  const draft=playlistDraft18(),id=draft.id||draft.newId;
  saveFeature18(()=>{let playlist=playlistById(id);if(!playlist){playlist={id,name:draft.name.trim(),tracks:[...new Set(draft.tracks)]};model.playlists.push(playlist);}else{playlist.name=draft.name.trim();playlist.tracks=[...new Set(draft.tracks)];}if(draft.artworkSeed)playlist.artworkSeed=draft.artworkSeed;else delete playlist.artworkSeed;},error=>{if(error){render({keepScroll:true});notify('Playlist could not be saved: '+error);return;}state.draft=null;state.selecting=false;state.selected.clear();go('playlist',{id},{record:false});notify('Playlist saved on this device.');});
  if(featureSave18)$('#save-playlist')?.setAttribute('disabled','');
};

let playlistArtDraft18=null;
function openPlaylistArtwork18(id){
  const editing=id==='draft',playlist=editing?playlistDraft18():playlistById(id);if(!playlist)return;
  const visual={...playlist,id:playlist.id||playlist.newId},current=playlistSeed18(visual);
  playlistArtDraft18={id,editing,defaultSeed:playlistDefaultSeed18(visual),current,preview:current,history:[current],pending:false,error:''};renderPlaylistArtworkChooser18();
}
function playlistPreviewImage18(seed,size=256){return playlistArtwork18({id:'preview',artworkSeed:seed,name:'playlist preview'},size,'Generated playlist artwork preview');}
function renderPlaylistArtworkChooser18(){
  const draft=playlistArtDraft18;if(!draft)return;const applied=draft.preview===draft.current;
  showSheet('Playlist artwork',`<div class="stack playlist-art-chooser"><p class="small muted">Try different designs. The current artwork stays in place until you choose one.</p><div class="logo-preview"><span class="playlist-art-preview">${playlistPreviewImage18(draft.preview,512)}</span><p class="small logo-preview-state">${applied?'✓ Current artwork':'New artwork preview'}</p></div>${draft.history.length>1?`<section><h3 class="small">Recent tries</h3><div class="logo-history" role="group" aria-label="Recent playlist artwork previews">${draft.history.map((seed,index)=>`<button type="button" class="logo-choice playlist-art-choice" data-action="playlist-art-preview" data-id="${index}" aria-label="Preview artwork ${index+1}" aria-pressed="${seed===draft.preview}" ${draft.pending?'disabled':''}>${playlistPreviewImage18(seed)}</button>`).join('')}</div></section>`:''}<p class="small ${draft.error?'danger':'muted'}" role="status">${esc(draft.error||'Generated locally. Audio files and track metadata stay unchanged.')}</p></div>`,btn(draft.pending?'Saving…':applied?'Current artwork':'Use this artwork','playlist-art-apply',{variant:'primary',full:true,disabled:draft.pending||applied||uiPendingPreferenceSaves>0})+btn('Generate another','playlist-art-generate',{full:true,icon:'refresh',disabled:draft.pending})+btn('Restore default artwork','playlist-art-default',{variant:'tertiary',full:true,disabled:draft.pending||draft.current===draft.defaultSeed}),{type:'playlist-artwork'});hydrateArtwork();
}
function generatePlaylistArtwork18(){const draft=playlistArtDraft18;if(!draft||draft.pending)return;draft.preview=draft.defaultSeed+':'+(crypto.randomUUID?crypto.randomUUID():uid());draft.history.push(draft.preview);draft.history=draft.history.slice(-12);draft.error='';renderPlaylistArtworkChooser18();}
function applyPlaylistArtwork18(seed){
  const draft=playlistArtDraft18;if(!draft||draft.pending)return;const value=seed||draft.preview;
  if(draft.editing){const editor=playlistDraft18();if(!editor)return;editor.artworkSeed=value===draft.defaultSeed?'':value;editor.dirty=true;closeModal();render({keepScroll:true});return;}
  draft.pending=true;draft.error='';
  const started=saveFeature18(()=>{const playlist=playlistById(draft.id);if(!playlist)throw Error('This playlist no longer exists.');if(value===draft.defaultSeed)delete playlist.artworkSeed;else playlist.artworkSeed=value;},error=>{draft.pending=false;if(error){draft.current=playlistSeed18(playlistById(draft.id)||{id:draft.id});draft.error='Artwork could not be saved. '+error;if(state.modal?.type==='playlist-artwork')renderPlaylistArtworkChooser18();return;}closeModal();render({keepScroll:true});notify('Playlist artwork updated.');});
  if(!started&&draft.pending)draft.pending=false;
  if(state.modal?.type==='playlist-artwork')renderPlaylistArtworkChooser18();
}

const trackRowBefore18=trackRow;
trackRow=function(track,options={}){let html=trackRowBefore18(track,options);if(!state.selecting)return html;const selected=state.selected.has(track.id);html=html.replace('class="track-row ',`class="track-row ${selected?'selected-track ':''}`);return html.replace(/(<button class="track-main"[^>]*aria-label=")[^"]*"/,`$1${esc((selected?'Deselect ':'Select ')+trackLabel(track))}" aria-pressed="${selected}" ${available(track)?'':'disabled'}`);};

albumResults=function(){
  const all=albumGroups(),matches=(state.albumQuery?.trim()?uiAlbumSearchMatches||[]:all),size=50,max=Math.max(0,Math.ceil(matches.length/size)-1);state.albumPage=Math.min(state.albumPage||0,max);const start=state.albumPage*size;
  return `<div class="count-line" role="status"><strong>${state.albumSearching?'Searching…':`${matches.length} ${matches.length===1?'album':'albums'}`}</strong></div>${matches.length?`<div class="album-list">${matches.slice(start,start+size).map(album=>`<button class="album-card" data-action="open-album" data-id="${esc(album.id)}"><span class="album-thumbnail">${coverImage(album.cover||album.tracks[0])}</span><span class="grow"><strong class="album-primary">${esc(album.title)}</strong><span class="small muted album-secondary">${esc(album.artist)}</span><span class="tiny muted">${album.tracks.length} ${album.tracks.length===1?'track':'tracks'}</span></span>${icon('chevron_right')}</button>`).join('')}</div>${trackPagination(start,size,matches.length,'previous-albums','more-albums')}`:empty(state.albumSearching?'Searching albums…':all.length?'No matching albums':'No identified albums',all.length?'Try another album or artist name.':'Identify tracks or import metadata to find albums here.',all.length?null:'collection',all.length?null:'Browse Zicmu','list',true)}`;
};
const collectionActionsBefore18=collectionActions;
function selectedIds18(){const selected=state.selected,ordered=visibleTracks().filter(t=>selected.has(t.id)&&available(t)).map(t=>t.id),included=new Set(ordered);for(const id of selected)if(!included.has(id)&&available(trackById(id)))ordered.push(id);return ordered;}
collectionActions=function(){if(!state.selecting)return collectionActionsBefore18();const ids=selectedIds18(),pending=state.route==='search'&&state.searchPending,busy=!!featureSave18;return `<section id="selection-actions" class="selection-bar" aria-label="Selected track actions"><div class="selection-heading"><strong role="status">${ids.length} ${ids.length===1?'track':'tracks'} selected</strong><div class="row"><button type="button" class="text-button" data-action="select-all" ${pending||busy?'disabled':''}>Select all</button><button type="button" class="text-button" data-action="selection-clear" ${!state.selected.size||busy?'disabled':''}>Clear</button></div></div>${state.selected.size>ids.length?'<p class="tiny">Unavailable selections are excluded from actions.</p>':''}<div class="selection-action-grid">${btn('Identify','identify-selection',{icon:'find',disabled:!ids.length||busy})}${btn('Play','selection-play',{icon:'media_play',disabled:!ids.length||busy})}${btn('New playlist','selection-new-playlist',{icon:'add',disabled:!ids.length||busy})}${btn('Add to playlist','selection-add-playlist',{icon:'list',disabled:!ids.length||busy})}</div></section>`;};
function refreshSelection18(){const focused=document.activeElement?.closest('[data-action=select-track],[data-action=select-track-row],[data-action=toggle-selection]'),action=focused?.dataset.action,id=focused?.dataset.id;if(state.route==='search')renderSearchResults();else render({keepScroll:true});if(id)document.querySelector(`[data-action="${action}"][data-id="${id}"]`)?.focus({preventScroll:true});else if(action==='toggle-selection')document.querySelector('#search-results [data-action=toggle-selection]')?.focus({preventScroll:true});}
function finishSelection18(){state.selecting=false;state.selected.clear();}
function selectionPlaylistPicker18(wanted=null,error=''){const ids=wanted||selectedIds18();if(!ids.length)return;showSheet('Add selection to playlist',`<p class="small">${ids.length} ${ids.length===1?'track':'tracks'} selected</p>${error?`<p class="small danger" role="status">${esc(error)}</p>`:''}<div class="sheet-menu">${model.playlists.map(playlist=>{const existing=new Set(playlist.tracks),count=ids.filter(id=>!existing.has(id)).length;return menuItem(playlist.name+(count?' · '+count+' to add':' · Already included'),'selection-add-target',playlist.id,'list',!count);}).join('')||'<p class="small muted">No playlists yet. Create one from this selection.</p>'}${menuItem('New playlist','selection-new-playlist',undefined,'add')}</div>`,btn('Cancel','close-sheet',{full:true,variant:'tertiary'}),{type:'selection-playlist-picker',ids});}
function addSelectionToPlaylist18(id){const ids=state.modal?.ids||selectedIds18(),playlist=playlistById(id);if(!playlist)return;const wanted=ids.filter(id=>available(trackById(id)));saveFeature18(()=>{playlist.tracks=[...new Set([...playlist.tracks,...wanted])];},error=>{if(error){if(state.modal?.type==='selection-playlist-picker')selectionPlaylistPicker18(ids,'Tracks could not be added. '+error);notify('Tracks could not be added: '+error);return;}finishSelection18();if(state.modal?.type==='selection-playlist-picker')closeModal();render({keepScroll:true});notify('Selection added to '+playlist.name+'.');});if(featureSave18&&state.modal?.type==='selection-playlist-picker'){document.querySelectorAll('#modal-root .sheet-menu button').forEach(button=>button.disabled=true);const message=document.createElement('p');message.className='small';message.setAttribute('role','status');message.textContent='Saving selection…';document.querySelector('#modal-root .sheet-body')?.append(message);}}
const routeSnapshotBefore18=routeSnapshot;
routeSnapshot=function(){return {...routeSnapshotBefore18(),selecting:state.selecting,selected:new Set(state.selected)};};
const goBefore18=go;
go=function(route,params={},options={}){const preserve=state.selecting&&route==='search',selection=preserve?new Set(state.selected):null;goBefore18(route,params,options);if(preserve){state.selecting=true;state.selected=selection;render({keepScroll:true});}};

// The identification explanation is half as long while keeping readable type.
const renderIdentifyBefore18=renderIdentify;
renderIdentify=function(){return renderIdentifyBefore18().replace(/<div class="card accent stack">[\s\S]*?<\/div>/,`<div class="card accent stack identify-intro"><h3>Identify or correct your music</h3><p class="small">The best match is added automatically. AcoustID receives a fingerprint and duration; audio and filenames stay on this device. Available covers come from Cover Art Archive.</p></div>`);};
renderers.identify=renderIdentify;

document.addEventListener('click',event=>{
  const node=event.target.closest('[data-action]');if(!node||node.disabled)return;const action=node.dataset.action;
  const actions=['playlist-artwork','playlist-art-generate','playlist-art-preview','playlist-art-apply','playlist-art-default','toggle-selection','select-track','select-track-row','select-all','selection-clear','identify-selection','selection-play','selection-new-playlist','selection-add-playlist','selection-add-target'];if(!actions.includes(action))return;
  event.preventDefault();event.stopImmediatePropagation();const id=Number(node.dataset.id);
  if(action==='playlist-artwork')openPlaylistArtwork18(node.dataset.id);
  else if(action==='playlist-art-generate')generatePlaylistArtwork18();
  else if(action==='playlist-art-preview'){if(playlistArtDraft18&&!playlistArtDraft18.pending){playlistArtDraft18.preview=playlistArtDraft18.history[id];playlistArtDraft18.error='';renderPlaylistArtworkChooser18();}}
  else if(action==='playlist-art-apply')applyPlaylistArtwork18();
  else if(action==='playlist-art-default')applyPlaylistArtwork18(playlistArtDraft18?.defaultSeed);
  else if(action==='toggle-selection'){state.selecting=!state.selecting;state.selected.clear();refreshSelection18();}
  else if(action==='select-track'||action==='select-track-row'){if(!available(trackById(id)))return;if(action==='select-track'){if(node.checked)state.selected.add(id);else state.selected.delete(id);}else{state.selected.has(id)?state.selected.delete(id):state.selected.add(id);}refreshSelection18();}
  else if(action==='select-all'){for(const track of visibleTracks())if(available(track))state.selected.add(track.id);refreshSelection18();}
  else if(action==='selection-clear'){state.selected.clear();refreshSelection18();}
  else if(action==='identify-selection')openIdentify(selectedIds18());
  else if(action==='selection-play'){const ids=selectedIds18();if(!ids.length)return;finishSelection18();nativeCommand('start',{ids,startId:ids[0],shuffle:false,originLabel:'Selected tracks'});go('player');}
  else if(action==='selection-new-playlist'){const ids=state.modal?.ids||selectedIds18();if(!ids.length)return;state.draft={id:null,newId:uid(),name:'',tracks:[...ids],dirty:true};go('editor');}
  else if(action==='selection-add-playlist')selectionPlaylistPicker18();
  else if(action==='selection-add-target')addSelectionToPlaylist18(node.dataset.id);
},true);

// A renderer can be replaced without changing playback or repeating user operations.
let navigationRestored18=typeof AndroidPlayer.getNavigation!=='function';
function navigationScope18(value){
  if(!value||!['collection','liked','disliked','folder','playlist','album'].includes(value.kind))return {kind:'collection'};
  const result={kind:value.kind};for(const key of ['id','source','path']){const item=value[key];if(typeof item==='string'&&item.length<=1024||typeof item==='number'&&Number.isFinite(item))result[key]=item;}
  return result;
}
function navigationSnapshot18(){const params={};for(const key of ['id','source','path']){const value=state.params?.[key];if(typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=1024)params[key]=value;}return {route:state.route,params,tab:state.tab,query:String(state.query||'').slice(0,1024),albumQuery:String(state.albumQuery||'').slice(0,1024),collectionView:collectionView(),searchScope:navigationScope18(state.searchScope),scroll:Math.max(0,Math.min(1000000,$('#screen-content').scrollTop))};}
function saveNavigationSnapshot18(){
  if(!navigationRestored18||typeof AndroidPlayer.saveNavigation!=='function')return;
  try{let snapshot=navigationSnapshot18(),text=JSON.stringify(snapshot);if(new TextEncoder().encode(text).length>16384){const route=['albums','album'].includes(snapshot.route)?'albums':['playlist','playlists','editor'].includes(snapshot.route)?'playlists':['sources','folder'].includes(snapshot.route)?'sources':'collection';text=JSON.stringify({route,params:{},tab:snapshot.tab});}AndroidPlayer.saveNavigation(text);}catch{}
}
let navigationTimer18=null;
function scheduleNavigationSnapshot18(){clearTimeout(navigationTimer18);navigationTimer18=setTimeout(saveNavigationSnapshot18,200);}
// Window capture observes typing before document handlers stop propagation; the delayed snapshot reads the resulting state.
window.addEventListener('input',event=>{if(event.target.matches('#search-input,#albums-search'))scheduleNavigationSnapshot18();},true);
window.addEventListener('scroll',event=>{if(event.target===document.querySelector('#screen-content'))scheduleNavigationSnapshot18();},{capture:true,passive:true});
const renderBeforeNavigation18=render;
render=function(options={}){renderBeforeNavigation18(options);saveNavigationSnapshot18();};
window.restoreNavigation18=function(value){
  if(navigationRestored18)return;navigationRestored18=true;
  let snapshot=value;if(typeof snapshot==='string')try{snapshot=JSON.parse(snapshot)}catch{snapshot={};}
  if(!snapshot||typeof snapshot!=='object')snapshot={};let route=DEMO.screens.some(screen=>screen[1]===snapshot.route)?snapshot.route:'collection',params=snapshot.params&&typeof snapshot.params==='object'?snapshot.params:{};
  if(route==='editor'){route=params.id?'playlist':'playlists';state.draft=null;}
  if(route==='identify'){if(model.job?.ids?.length)params={ids:[...model.job.ids]};else{route='collection';params={};}}
  if(['playlist','album'].includes(route)&&!params.id){route=route==='playlist'?'playlists':'albums';params={};}
  state.query=typeof snapshot.query==='string'?snapshot.query.slice(0,1024):'';state.albumQuery=typeof snapshot.albumQuery==='string'?snapshot.albumQuery.slice(0,1024):'';state.collectionView=['all','favorites','down'].includes(snapshot.collectionView)?snapshot.collectionView:'all';state.liked=state.collectionView==='favorites';state.searchScope=navigationScope18(snapshot.searchScope);if(route==='search'){const scope=state.searchScope;if(scope.kind==='folder'&&!sourceById(scope.source)){route='sources';params={};}else if(scope.kind==='playlist'&&!playlistById(scope.id)){route='playlists';params={};}else if(scope.kind==='album'&&!albumByKey(scope.id)){route='albums';params={};}}if(['collection','albums','playlists','sources'].includes(snapshot.tab))state.tab=snapshot.tab;
  go(route,params,{record:false});$('#screen-content').scrollTop=Math.max(0,Math.min(1000000,Number(snapshot.scroll)||0));saveNavigationSnapshot18();
};
