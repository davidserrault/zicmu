// Zicmu presentation layer. Data, actions, workers and native operations stay in their existing modules.
function zicmuArtworkTone(value){let hash=0;for(const character of String(value||''))hash=(hash*31+character.codePointAt(0))|0;return (hash&1)?'teal':'pink';}

function setHeader(title,subtitle='',isBack=false,settings=true,extra=''){
  const header=$('#app-header');
  header.className='app-header'+(isBack?' has-back':'');
  header.innerHTML=`${isBack?iconButton('chevron_left','Back','back',undefined,true):''}<div class="header-title"><h1>${esc(title)}</h1>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div>${extra}${settings?iconButton('cogwheel','Open settings','settings',undefined,true):''}`;
}

function renderFirstUse(){
  setHeader('Zicmu','Zicmu · Your local music',false,true);
  return `<div class="empty-state zicmu-first-use"><div class="empty-symbol">${icon('folder_add')}</div><h2>Your music.<br>Your folders.</h2><p class="first-use-intro">Select folders on this device or local removable storage. Subfolders are included.</p>${btn('Add folder','folder-picker',{variant:'primary',full:true,icon:'folder_add'})}<p class="first-use-listening">Listen, search and create playlists offline.</p><p class="first-use-privacy">Online identification is on by default: playback sends a fingerprint and duration to AcoustID, then retrieves available artwork from Cover Art Archive. Audio and filenames stay on this device.</p>${btn('Identification settings','settings',{variant:'tertiary',full:true})}</div>`;
}

function renderCollection(){
  setHeader('Zicmu','Your local collection');
  if(!model.sources.length&&!model.likes.length&&!(model.dislikes||[]).length)return renderFirstUse();
  const tracks=visibleTracks(),view=collectionView();
  return `<div class="stack zicmu-collection"><div class="count-line"><strong>${tracks.length} ${tracks.length===1?'track':'tracks'}</strong><button class="text-button" data-action="toggle-selection">${state.selecting?'Cancel selection':'Select tracks'}</button></div><div class="segments collection-segments" role="tablist" aria-label="Zicmu collection">${[['all','All tracks'],['favorites','Favorites'],['down','Thumbs down']].map(([key,label])=>`<button role="tab" tabindex="${view===key?0:-1}" aria-selected="${view===key}" data-action="collection-view" data-id="${key}">${label}</button>`).join('')}</div>${searchTrigger('Search tracks')}${collectionActions()}${tracks.length?listResults():empty(view==='favorites'?'No favorites yet':view==='down'?'No thumbs-down tracks':'Your collection is empty',view==='all'?'Add a folder or finish scanning.':'Vote from the Now playing screen.','sources','Selected folders','folder',true)}</div>`;
}

function identifiedCaption(track){
  const meta=model.accepted[track.id];if(!meta)return '';
  const album=albumForTrack(track),values=[meta.artist||meta.group,state.route==='album'?'':album?.title||meta.album].filter(Boolean);
  return values.length?`<span class="track-credit metadata-caption tiny muted">${esc(values.join(' · '))}${meta.stale?' · Identify again':''}</span>`:'';
}

function trackRow(track,options={}){
  const isAvailable=available(track),current=currentTrack()?.id===track.id,name=trackLabel(track),meta=model.accepted[track.id],prefix=albumTrackPrefix(track);
  const tile=`<span class="file-tile ${isAvailable?'':'unavailable'}" data-artwork-tone="${zicmuArtworkTone(meta?.album||name)}">${coverImage(track)||icon('file_doc')}</span>`;
  const selection=`<label class="check-row track-selection"><input type="checkbox" data-action="select-track" data-id="${track.id}" aria-label="Select ${esc(name)}" ${state.selected.has(track.id)?'checked':''} ${isAvailable?'':'disabled'}></label>`;
  return `<div class="track-row ${isAvailable?'':'unavailable'} ${current?'current':''}" data-track="${track.id}">${state.selecting?selection:''}<button class="track-main" data-action="${state.selecting?'select-track-row':'play-track'}" data-id="${track.id}" aria-label="${isAvailable?'Play':'View availability of'} ${esc(name)}${!isAvailable?' · '+esc(availabilityReason(track)):''}">${state.selecting?'':tile}<span class="track-info"><span class="filename">${esc(prefix+name)}</span>${identifiedCaption(track)}<span class="path">${esc(collectionContext(track))}</span>${isAvailable?'':`<span class="error-reason">${esc(availabilityReason(track))}</span>`}</span></button>${state.selecting?'':state.route==='album'&&state.albumOrdering?albumOrderButtons(track):iconButton('more','Options for '+name,'track-menu',track.id,true)}</div>`;
}

function albumResults(){
  const all=albumGroups(),matches=state.albumQuery?.trim()?uiAlbumSearchMatches||[]:all,size=50,max=Math.max(0,Math.ceil(matches.length/size)-1);
  state.albumPage=Math.min(state.albumPage||0,max);const start=state.albumPage*size;let placeholder=0;
  return `<div class="count-line" role="status"><strong>${state.albumSearching?'Searching…':`${matches.length} ${matches.length===1?'album':'albums'}`}</strong></div>${matches.length?`<div class="album-list">${matches.slice(start,start+size).map(album=>`<button class="album-card" data-action="open-album" data-id="${esc(album.id)}"><span class="album-thumbnail" data-artwork-tone="${album.cover?zicmuArtworkTone(album.title):placeholder++%2?'teal':'pink'}">${coverImage(album.cover||album.tracks[0])}</span><span class="grow"><strong>${esc(album.title)}</strong><span class="small muted">${esc(album.artist)}</span><span class="tiny muted">${album.tracks.length} ${album.tracks.length===1?'track':'tracks'} · ${album.tracks.filter(available).length} available</span></span>${icon('chevron_right')}</button>`).join('')}</div>${trackPagination(start,size,matches.length,'previous-albums','more-albums')}`:empty(state.albumSearching?'Searching albums…':all.length?'No matching albums':'No identified albums',all.length?'Try another album or artist name.':'Identify tracks or import metadata to find albums here.',all.length?null:'collection',all.length?null:'Browse Zicmu','list',true)}`;
}

function renderAlbums(){
  setHeader('Albums','Identified albums on this device');
  if(state.albumQuery?.trim()&&uiAlbumSearchKey!==JSON.stringify([uiCollectionRevision,uiMetadataRevision,state.albumQuery]))setTimeout(()=>requestAlbumSearch(false),0);
  return `<div class="stack zicmu-albums"><div class="field"><label for="albums-search">Search albums</label><input id="albums-search" type="search" placeholder="Album or artist" autocomplete="off" value="${esc(state.albumQuery||'')}"></div><div id="albums-results" class="stack">${albumResults()}</div></div>`;
}

function renderAlbum(){
  const album=albumByKey(state.params.id);
  setHeader('Album','',true,false,album?iconButton('more','Album options','album-menu',album.id,true):'');
  if(!album)return empty('Album unavailable','Its local membership has changed.','albums','Browse albums','list');
  state.params.id=album.id;setTimeout(()=>requestAlbumTools(false),0);
  const count=uiRelatedData?.key===albumToolsKey(album)?uiRelatedData.similar.length:'…',related=state.albumSection==='similar';
  return `<div class="stack zicmu-album"><div class="album-summary">${coverShell(album.cover||album.tracks[0],'details-cover')}<h2>${esc(album.title)}</h2><p class="small muted">${esc(album.artist)} · ${album.tracks.length} ${album.tracks.length===1?'track':'tracks'}</p></div><div class="button-pair">${btn('Play album','play-current-album',{id:album.id,variant:'primary',icon:'media_play',disabled:!album.tracks.some(available)})}${btn('Shuffle','shuffle-current-album',{id:album.id,icon:'exchange',disabled:!album.tracks.some(track=>available(track)&&!uiDisliked.has(track.id))})}</div><div class="segments album-segments" role="tablist" aria-label="Album content"><button role="tab" aria-selected="${!related}" data-action="album-section" data-id="tracks">Tracks (${album.tracks.length})</button><button role="tab" aria-selected="${related}" data-action="album-section" data-id="similar">Similar albums (<span id="similar-album-count">${count}</span>)</button></div>${related?`<div class="field"><label for="merge-search">Find an album or track to merge</label><input type="search" id="merge-search" placeholder="Search all local albums and tracks" autocomplete="off" value="${esc(state.mergeQuery||'')}"></div><div id="album-related-results" aria-live="polite">${relatedAlbumResults()}</div>`:`<div class="row spread album-order-heading"><p class="small muted">${state.albumOrdering?'Use the arrows to move tracks.':'Album playback follows this list.'}</p><button class="text-button" data-action="album-order-toggle">${state.albumOrdering?'Done':'Change order'}</button></div>${uiOrgBusy?'<p class="tiny muted" role="status">Saving album change…</p>':''}${listResults()}`}</div>`;
}

function renderPlaylists(){
  setHeader('My playlists','Created on this device');
  return `<div class="stack zicmu-playlists">${model.playlists.length?btn('Create playlist','create-playlist',{variant:'primary',full:true,icon:'add'}):''}${model.playlists.length?model.playlists.map((playlist,index)=>{const tracks=playlistTracks(playlist);return `<article class="playlist-card"><button class="playlist-open" data-action="open-playlist" data-id="${esc(playlist.id)}"><span class="playlist-cover" data-artwork-tone="${index%2?'teal':'pink'}">${icon('list')}</span><span class="grow"><span class="playlist-title">${esc(playlist.name)}</span><span class="small muted playlist-count">${tracks.length} files · ${tracks.filter(available).length} available</span><span class="tiny muted playlist-duration">${summaryDuration(tracks)}</span></span></button>${iconButton('more','Options for playlist '+playlist.name,'playlist-menu',playlist.id,true)}</article>`;}).join(''):empty('Your first playlist','Organize files from your collection without moving them.','create-playlist','Create playlist','list',true)}<p class="tiny muted">Playlists stay on this device. They do not copy or move audio files.</p></div>`;
}

function renderReview(){
  const id=Number(state.params.id),track=trackById(id),cache=model.cache[id],key=JSON.stringify([id,cache?.createdAt]);
  if(state.reviewKey!==key){state.reviewKey=key;state.simpleReview=null;state.reviewLoading=false;}
  state.reviewSnapshot={id,cache:clone(cache||{})};
  setHeader('Correct identification','Choose a recording and album',true,false);
  if(!state.simpleReview&&!state.reviewLoading)setTimeout(()=>requestReviewChoices(),0);
  const data=state.simpleReview,disabled=state.reviewLoading||!data||!!data.error||!data.recordings?.length;
  return `<form id="review-form" class="stack zicmu-review"><div class="review-track"><h2 class="wrap">${esc(track?trackLabel(track):'Track unavailable')}</h2><p class="small muted">${esc(track?.name||'')}</p></div><div class="field"><label for="recording-choice">Recording</label><select id="recording-choice" ${disabled?'disabled':''}>${data?.recordings?.map(item=>`<option value="${item.value}" ${item.value===data.recording?'selected':''}>${esc(item.label)}</option>`).join('')||(data?'<option>No recording choices</option>':'<option>Loading recordings…</option>')}</select></div><div class="field"><label for="album-choice">Album</label><select id="album-choice" ${disabled?'disabled':''}>${data?.albums?.map(item=>`<option value="${item.value}" ${item.value===data.album?'selected':''}>${esc(item.label)}</option>`).join('')||(data?'<option>No album choices</option>':'<option>Loading albums…</option>')}</select></div>${data?.error?`<p class="small danger">${esc(data.error)}</p>`:data?.notice?`<p class="tiny muted">${esc(data.notice)}</p>`:''}<button class="btn primary full" type="submit" ${disabled||!data?.recordings?.length?'disabled':''}>Apply metadata</button>${btn('Keep current values','back',{full:true,variant:'tertiary'})}</form>`;
}

function zicmuPlayerVotes(track){
  return `<div class="player-votes" role="group" aria-label="Track vote">${[['up','Thumbs up',uiLiked.has(track.id)],['down','Thumbs down',uiDisliked.has(track.id)]].map(([vote,label,selected])=>`<button type="button" class="icon-button ${selected?'selected':''}" data-action="vote-track" data-id="${track.id}" data-vote="${vote}" aria-label="${label}" title="${label}" aria-pressed="${selected}">${thumbIcon(vote==='down')}</button>`).join('')}</div>`;
}

function renderPlayer(){
  const track=currentTrack(),session=model.session;
  setHeader('Now playing','',true,false,iconButton('more','Current track options','track-menu',track?.id,true));
  if(!track)return empty('Nothing playing','Choose a track from your collection.','collection','Browse Zicmu','file_doc');
  const meta=model.accepted[track.id]||{},album=albumForTrack(track),remaining=Math.max(0,(session.queueLength??session.queue?.length??0)-(session.index||0)-1),repeat=session.repeat||'off';
  return `<div class="zicmu-player"><div class="player-overview">${coverShell(track)}<div class="player-identity"><div class="grow"><h2 class="player-name">${esc(trackLabel(track))}</h2><p class="small">${esc(meta.artist||meta.group||collectionContext(track))}</p>${album||meta.album?`<p class="small">${esc(album?.title||meta.album)}</p>`:''}</div>${zicmuPlayerVotes(track)}</div><p class="tiny player-identification-status" role="status">${esc(identificationStatus(track))}</p></div><div class="player-controls"><div class="player-seek"><label for="seek" class="sr-only">Position in track</label><input class="seek" id="seek" type="range" min="0" max="${track.duration||0}" value="${Math.min(session.position||0,track.duration||0)}" aria-label="Playback position"><div class="row spread tiny"><span class="elapsed">${duration(session.position||0)}</span><span>${track.duration>0?duration(track.duration):'Unknown duration'}</span></div></div><div class="player-transport transport" role="group" aria-label="Playback controls"><button type="button" class="icon-button ${session.shuffle?'selected':''}" data-action="shuffle" aria-label="Shuffle" title="Shuffle" aria-pressed="${!!session.shuffle}">${icon('exchange')}</button>${iconButton('reach_the_start','Previous track','previous',undefined,true)}<button type="button" class="icon-button player-play" data-action="toggle-play" aria-label="${session.playing?'Pause':'Play'}" title="${session.playing?'Pause':'Play'}">${icon(session.playing?'media_pause':'media_play')}</button>${iconButton('reach_the_end','Next track','next',undefined,true)}<button type="button" class="icon-button ${repeat!=='off'?'selected':''}" data-action="repeat" aria-label="Repeat: ${repeat==='one'?'one':repeat==='all'?'all':'off'}" title="Repeat: ${repeat}" aria-pressed="${repeat!=='off'}">${icon('repeat')}${repeat==='one'?'<span class="repeat-one" aria-hidden="true">1</span>':''}</button></div><div class="player-queue">${btn(`Queue · ${remaining} upcoming`,'queue',{full:true,icon:'list'})}</div></div></div>`;
}

function updateMiniPlayer(){
  const target=$('#mini-player'),track=currentTrack(),session=model.session;if(!target)return;
  const hidden=['player','queue','first-use'].includes(state.route),signature=JSON.stringify([hidden,track?.id,track?trackLabel(track):'',track?model.accepted[track.id]?.artist:'',track?model.accepted[track.id]?.artwork?.cacheKey:'',session?.playing]);
  if(target.dataset.signature===signature)return;
  target.dataset.signature=signature;
  target.innerHTML=track&&!hidden?`<div class="mini-player"><div class="mini-progress" style="width:${track.duration>0?Math.min(100,session.position/track.duration*100):0}%"></div><button class="mini-summary" data-action="player" aria-label="Open player for ${esc(trackLabel(track))}"><span class="file-tile mini-thumbnail" data-artwork-tone="${zicmuArtworkTone(model.accepted[track.id]?.album||track.name)}">${coverImage(track)||icon('file_doc')}</span><span class="grow"><span class="filename">${esc(trackLabel(track))}</span><span class="tiny">${esc(model.accepted[track.id]?.artist||trackPath(track))}</span></span></button>${iconButton(session.playing?'media_pause':'media_play',session.playing?'Pause':'Resume playback','toggle-play')}${iconButton('reach_the_end','Next track','next',undefined,true)}</div>`:'';
  hydrateArtwork();
}

function updateZicmuNavigation(){
  const target=$('#bottom-nav'),fullPlayer=['player','queue'].includes(state.route),key=state.tab+'|'+fullPlayer;
  if(target.dataset.zicmuKey===key)return;
  target.dataset.zicmuKey=key;
  target.innerHTML=[['collection','collection','Zicmu'],['albums','album','Albums'],['playlists','playlist','Playlists'],['sources','folder','Folders']].map(([route,name,label])=>`<button type="button" data-action="root-nav" data-id="${route}" ${state.tab===route?'aria-current="page"':''}>${icon(name)}<span class="nav-label">${label}</span></button>`).join('');
}

let zicmuNativeRoute17=null;
function updateZicmuProgress(){const seek=document.querySelector('#seek');if(seek)seek.style.setProperty('--played',Number(seek.max)>0?Number(seek.value)/Number(seek.max):0);}
const zicmuProgress17=updateProgress;
updateProgress=function(){zicmuProgress17();updateZicmuProgress();};
const zicmuRender17=render;
render=function(options={}){
  document.documentElement.dataset.route=state.route;
  $('#app-content').dataset.route=state.route;
  zicmuRender17(options);
  updateZicmuNavigation();
  updateZicmuProgress();
  if(window.AndroidPlayer?.setAppearance&&zicmuNativeRoute17!==state.route){zicmuNativeRoute17=state.route;AndroidPlayer.setAppearance(state.route);}
};

const zicmuConfirm17=confirmSheet;
confirmSheet=function(title,text,label,callback){zicmuConfirm17(title,text,label,callback);if(/^(Delete|Clear|Remove|Discard)\b/.test(label)){const sheet=document.querySelector('#modal-root .sheet');if(sheet)sheet.dataset.intent='destructive';}};
