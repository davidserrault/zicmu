// Android search widget integration and compact playback feedback. No audio/state mutations here.
let nativeSearchFrame18=null,nativeSearchWasVisible18=false,nativeSearchLastQuery18='',nativeSearchForce18=false,nativeSearchEntered18=false,nativeSearchFocusPending18=false;
function hasNativeSearch18(){return typeof AndroidPlayer.updateSearchField==='function';}
renderSearch=function(){
  if(!nativeSearchEntered18){nativeSearchEntered18=true;nativeSearchFocusPending18=true;}
  setHeader('Search','',true,true);
  return `<div class="stack search-screen"><div id="native-search-anchor" class="native-search-anchor"><label class="search-box">${icon('find')}<input type="search" id="search-input" aria-label="Search local tracks" placeholder="Title, artist, album or filename" value="${esc(state.query||'')}" autocomplete="off"><button type="button" data-action="clear-query" aria-label="Clear search">${icon('close')}</button></label></div><div id="search-results"></div></div>`;
};
renderers.search=renderSearch;
const searchResultsBeforeNative18=renderSearchResults;
renderSearchResults=function(){
  searchResultsBeforeNative18();
  const results=document.querySelector('#search-results');
  if(state.route==='search'&&state.searchScope?.kind!=='collection'&&results&&!results.querySelector('[data-action=search-entire]')){
    const action=document.createElement('button');action.type='button';action.className='text-button search-whole-collection';action.dataset.action='search-entire';action.textContent='Search the whole collection';results.querySelector('.count-line')?.after(action);
  }
  const availability=results?.querySelector('.count-line>span');
  if(availability){
    const button=document.createElement('button');button.type='button';button.className='text-button search-available-action';button.dataset.action='toggle-selection';
    const count=Number.parseInt(availability.textContent,10)||0;button.textContent=availability.textContent;button.hidden=!!state.searchPending;button.disabled=!!state.searchPending||(!state.selecting&&count===0);button.setAttribute('aria-pressed',String(!!state.selecting));
    button.setAttribute('aria-label',state.selecting?'Cancel track selection':`Select ${count} available tracks`);availability.replaceWith(button);
  }
  refreshNativeSearch18();
};
function searchAnchorVisible18(anchor){
  const r=anchor.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;
  for(let p=anchor.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowY+s.overflowX)){const b=p.getBoundingClientRect();if(r.top<b.top-1||r.bottom>b.bottom+1||r.left<b.left-1||r.right>b.right+1)return false;}}
  return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;
}
window.refreshNativeSearch18=function(){
  if(window.refreshNativeSearchFields181&&typeof AndroidPlayer.updateSearchFields==='function'){window.refreshNativeSearchFields181();return;}
  if(nativeSearchFrame18!==null)return;
  nativeSearchFrame18=requestAnimationFrame(()=>{
    nativeSearchFrame18=null;
    if(!hasNativeSearch18())return;
    const anchor=document.querySelector('#native-search-anchor'),visible=state.route==='search'&&!state.modal&&!!anchor&&searchAnchorVisible18(anchor);
    if(!visible){nativeSearchWasVisible18=false;try{AndroidPlayer.updateSearchField(JSON.stringify({visible:false}));}catch{}return;}
    const r=anchor.getBoundingClientRect();anchor.classList.add('uses-native-search');
    document.querySelector('#screen-content').style.setProperty('--native-search-height',r.height+'px');
    const value=String(state.query||''),changed=value!==nativeSearchLastQuery18;
    try{AndroidPlayer.updateSearchField(JSON.stringify({visible:true,x:r.x,y:r.y,width:r.width,height:r.height,viewportWidth:innerWidth,value,placeholder:'Title, artist, album or filename',focus:nativeSearchFocusPending18,forceValue:nativeSearchForce18||changed}));}catch{}
    nativeSearchWasVisible18=true;nativeSearchLastQuery18=value;nativeSearchForce18=false;nativeSearchFocusPending18=false;
  });
};
window.nativeSearchChanged18=function(value){
  if(state.route!=='search'||typeof value!=='string')return;
  if(state.query===value)return;
  state.query=value;nativeSearchLastQuery18=value;
  const fallback=document.querySelector('#search-input');if(fallback)fallback.value=value;
  if(!state.selecting)state.selected.clear();state.listPage=0;requestSearch(true);scheduleNavigationSnapshot18();
};
window.nativeSearchSubmit18=function(value){if(typeof value==='string')nativeSearchChanged18(value);if(state.route==='search')requestSearch(false);};
const sheetBeforeNativeSearch18=showSheet;
showSheet=function(...args){sheetBeforeNativeSearch18(...args);refreshNativeSearch18();};
const closeSheetBeforeNativeSearch18=closeModal;
closeModal=function(...args){closeSheetBeforeNativeSearch18(...args);refreshNativeSearch18();};
window.addEventListener('resize',refreshNativeSearch18,{passive:true});
document.addEventListener('scroll',refreshNativeSearch18,{capture:true,passive:true});
window.addEventListener('click',event=>{if(event.target.closest('[data-action=clear-query]'))nativeSearchForce18=true;refreshNativeSearch18();},true);

function playbackButtonState18(){
  const session=model.session||{},index=Math.max(0,Number(session.index)||0),length=Math.max(0,Number(session.queueLength??session.queue?.length)||0),unrestricted=!!session.shuffle||['one','all'].includes(session.repeat);
  return {previousDisabled:!unrestricted&&index<=0,nextDisabled:!unrestricted&&(length===0||index>=length-1)};
}
function updatePlayerFeedback18(){
  if(state.route!=='player')return;
  const track=currentTrack();if(!track)return;
  const active=Array.isArray(model.identificationActiveIds)&&model.identificationActiveIds.some(id=>Number(id)===track.id),cover=document.querySelector('.zicmu-player .player-cover');
  if(cover){
    cover.setAttribute('aria-busy',String(active));let spinner=cover.querySelector('.identification-spinner');
    if(active&&!spinner){spinner=document.createElement('div');spinner.className='identification-spinner';spinner.setAttribute('role','status');spinner.setAttribute('aria-label','Identifying track');spinner.innerHTML='<span class="identification-spinner-ring" aria-hidden="true"></span><span class="sr-only">Identifying track</span>';cover.append(spinner);}
    else if(!active&&spinner)spinner.remove();
  }
  const {previousDisabled,nextDisabled}=playbackButtonState18();
  for(const [action,disabled] of [['previous',previousDisabled],['next',nextDisabled]]){const button=document.querySelector(`.player-transport [data-action="${action}"]`);if(button){button.disabled=disabled;button.setAttribute('aria-disabled',String(disabled));}}
}
const renderBeforePlayerSearch18=render;
render=function(options={}){if(state.route!=='search'){nativeSearchEntered18=false;nativeSearchFocusPending18=false;}renderBeforePlayerSearch18(options);updatePlayerFeedback18();refreshNativeSearch18();};
const receiveStateBeforePlayerSearch18=receiveNativeState;
receiveNativeState=function(data){receiveStateBeforePlayerSearch18(data);updatePlayerFeedback18();refreshNativeSearch18();};
const receiveSessionBeforePlayerSearch18=receiveSession;
receiveSession=function(data){receiveSessionBeforePlayerSearch18(data);updatePlayerFeedback18();};
