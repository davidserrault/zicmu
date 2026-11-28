// Consistent native search editors and stable artwork presentation; music/data rules stay unchanged.
window.capturePlayerArtwork181=function(){return state.route==='player'?document.querySelector('.zicmu-player .player-cover'):null;};
window.restorePlayerArtwork181=function(previous){
  if(state.route!=='player')return;
  const next=document.querySelector('.zicmu-player .player-cover'),track=currentTrack();if(!next||!track)return;
  next.dataset.trackId=String(track.id);
  if(!previous||previous.dataset.trackId!==String(track.id))return;
  const oldImage=previous.querySelector('img.album-image'),desired=next.querySelector('img.album-image');
  if(!oldImage||!desired)return;
  const changed=oldImage.dataset.coverIdentity!==desired.dataset.coverIdentity;
  next.replaceWith(previous);
  if(changed){
    // The decoded current picture remains visible while the new official/fallback picture loads.
    for(const key of ['generatedCoverKey','generatedCoverSize','coverKind','coverIdentity','coverSrc']){
      if(desired.dataset[key]!==undefined)oldImage.dataset[key]=desired.dataset[key];else delete oldImage.dataset[key];
    }
    oldImage.alt=desired.alt;oldImage.dataset.generatedCoverPending='true';
    zicmuLoadCoverImage(oldImage);
  }
};

let nativeQueryFrame181=null,nativeQueryDescriptors181=new Map(),nativeQueryValues181=new Map();
const nativeQueryFocus181=new Set();let nativeQueryFocused181=null;
function revealFocusedQuery181(){const descriptor=nativeQueryDescriptors181.get(nativeQueryFocused181);if(descriptor?.slot.isConnected)descriptor.slot.scrollIntoView({block:'nearest',behavior:'instant'});}
window.nativeSearchFieldFocused181=function(id){nativeQueryFocused181=id;if(document.documentElement.dataset.keyboardVisible==='true'){revealFocusedQuery181();refreshNativeSearchFields181();}};
window.setKeyboardVisibility181=function(visible){
  const value=visible?'true':'false';
  document.documentElement.dataset.keyboardVisible=value;
  if(visible)revealFocusedQuery181();
  refreshNativeSearchFields181();
};
function nativeQuerySlot181(input){
  let slot=input.closest('.native-query-slot');if(slot)return slot;
  slot=input.closest('.search-box');
  if(!slot){slot=document.createElement('div');input.before(slot);slot.append(input);}
  slot.classList.add('native-query-slot');
  input.classList.add('native-query-fallback');
  return slot;
}
window.refreshNativeSearchFields181=function(){
  if(nativeQueryFrame181!==null)return;
  nativeQueryFrame181=requestAnimationFrame(()=>{
    nativeQueryFrame181=null;
    if(typeof AndroidPlayer.updateSearchFields!=='function')return;
    const area=document.querySelector(state.modal?'#modal-root':'#screen-content'),fields=[],descriptors=new Map();
    for(const input of area?.querySelectorAll('input[type="search"]')||[]){
      if(!input.id)continue;
      const slot=nativeQuerySlot181(input);slot.classList.add('uses-native-query');input.tabIndex=-1;input.setAttribute('aria-hidden','true');
      const label=input.labels?.[0]?.textContent?.trim(),placeholder=input.placeholder||label||'Search tracks';
      const descriptor={id:input.id,input,slot,placeholder};descriptors.set(input.id,descriptor);
    }
    // The collection/folder/playlist search entry uses the same editor and keeps its scope.
    if(!state.modal){
      const trigger=area?.querySelector('[data-action="open-search"]');
      if(trigger){trigger.classList.add('native-query-trigger');descriptors.set('search-input',{id:'search-input',trigger,slot:trigger,placeholder:trigger.textContent.trim()||'Search tracks'});}
    }
    for(const [id,descriptor] of descriptors){
      const {slot,input,placeholder}=descriptor;
      if(!searchAnchorVisible18(slot)){fields.push({id,visible:false});continue;}
      const r=slot.getBoundingClientRect(),value=input?.value||'',changed=nativeQueryValues181.get(id)!==value;
      fields.push({id,visible:true,x:r.x,y:r.y,width:r.width,height:r.height,viewportWidth:innerWidth,value,placeholder,label:input?.labels?.[0]?.textContent?.trim()||input?.getAttribute('aria-label')||placeholder,maxLength:input?.maxLength>0?input.maxLength:4096,focus:nativeQueryFocus181.has(id),forceValue:changed});
      nativeQueryValues181.set(id,value);nativeQueryFocus181.delete(id);
    }
    nativeQueryDescriptors181=descriptors;
    for(const id of nativeQueryValues181.keys())if(!descriptors.has(id))nativeQueryValues181.delete(id);
    try{AndroidPlayer.updateSearchFields(JSON.stringify({fields}));}catch{}
  });
};
window.nativeSearchFieldChanged181=function(id,value){
  if(typeof value!=='string')return;
  const descriptor=nativeQueryDescriptors181.get(id);if(!descriptor)return;
  if(descriptor.trigger){
    // Reuse the existing navigation path, including selection and folder/playlist scope.
    descriptor.trigger.click();
    const input=document.querySelector('#search-input');if(!input)return;
    nativeQueryDescriptors181.set('search-input',{id:'search-input',input,slot:input.closest('#native-search-anchor'),placeholder:input.placeholder});
  }
  const input=id==='search-input'?document.querySelector('#search-input'):descriptor.input;
  if(!input?.isConnected)return;
  const limit=input.maxLength>0?input.maxLength:4096;
  input.value=value.slice(0,limit);nativeQueryValues181.set(id,input.value);
  input.dispatchEvent(new Event('input',{bubbles:true}));
  refreshNativeSearchFields181();
};
window.nativeSearchFieldSubmit181=function(id,value){
  nativeSearchFieldChanged181(id,value);
  if(id==='search-input'&&state.route==='search')requestSearch(false);
  if(id==='albums-search')requestAlbumSearch(false);
  if(id==='merge-search')requestAlbumTools(false);
};
const renderUxBefore181=render;
render=function(options={}){renderUxBefore181(options);refreshNativeSearchFields181();};
// Sheets and lazy list updates also change editor geometry.
new MutationObserver(refreshNativeSearchFields181).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
window.addEventListener('resize',()=>{if(document.documentElement.dataset.keyboardVisible==='true')revealFocusedQuery181();refreshNativeSearchFields181();},{passive:true});
document.addEventListener('scroll',refreshNativeSearchFields181,{capture:true,passive:true});
document.addEventListener('click',event=>{
  const label=event.target.closest('label[for]');
  if(label&&nativeQueryDescriptors181.has(label.htmlFor)&&typeof AndroidPlayer.updateSearchFields==='function'){event.preventDefault();nativeQueryFocus181.add(label.htmlFor);}
  setTimeout(refreshNativeSearchFields181,0);
});
