// Logo previews are local, separate from track metadata and preference snapshots.
let zicmuLogoDraft=null;
const zicmuSettingsWithMusic=renderSettings;
renderSettings=function(){return zicmuSettingsWithMusic().replace('<div class="stack settings-screen">','<div class="stack settings-screen"><section><p class="section-label">APPEARANCE</p>'+settingRow('App logo','Try generated designs and choose your Android icon','app-logo','collection')+'</section>');};
renderers.settings=renderSettings;
function zicmuLogoEntry(id){return ZICMU_LOGOS.find(item=>item.id===id)||ZICMU_LOGOS[0];}
function zicmuLogoPreviewImage(entry,size,description=''){
  return `<span class="logo-mask"><img src="${esc(entry.src)}" alt="${esc(description)}" width="${size}" height="${size}"></span>`;
}
function openLogoChooser(){
  let current='000';try{current=JSON.parse(AndroidPlayer.getLogoState()).id;}catch{}
  current=zicmuLogoEntry(current).id;
  zicmuLogoDraft={current,preview:current,history:[current],seen:new Set([current]),pending:false,error:'',message:''};
  renderLogoChooser();
}
function renderLogoChooser(){
  const draft=zicmuLogoDraft;if(!draft)return;
  const current=zicmuLogoEntry(draft.current),preview=zicmuLogoEntry(draft.preview),applied=draft.current===draft.preview;
  showSheet('App logo',`<div class="stack logo-chooser"><p class="small muted">Try different designs. Your current logo stays in place until you choose one.</p><div class="logo-preview">${zicmuLogoPreviewImage(preview,224,'Generated Zicmu logo preview')}<p class="small logo-preview-state">${applied?'✓ Current app logo':'New logo preview'}</p></div><div class="logo-current"><span class="small">Current logo</span><button type="button" class="logo-choice" data-action="logo-preview" data-id="${current.id}" aria-label="Preview current logo" aria-pressed="${applied}" ${draft.pending?'disabled':''}>${zicmuLogoPreviewImage(current,48)}</button></div>${draft.history.length>1?`<section><h3 class="small">Recent tries</h3><div class="logo-history" role="group" aria-label="Recent logo previews">${draft.history.slice(-12).map(id=>{const item=zicmuLogoEntry(id);return `<button type="button" class="logo-choice" data-action="logo-preview" data-id="${id}" aria-label="Preview logo ${Number(id)+1}${id===draft.current?', current logo':''}" aria-pressed="${id===draft.preview}" ${draft.pending?'disabled':''}>${zicmuLogoPreviewImage(item,48)}</button>`}).join('')}</div></section>`:''}<p class="small ${draft.error?'danger':'muted'}" role="status">${esc(draft.error||draft.message||'The selected design changes the Android launcher icon. Your launcher may take a moment to refresh.')}</p></div>`,btn(draft.pending?'Applying…':applied?'Current logo':'Use this logo','logo-apply',{variant:'primary',full:true,disabled:draft.pending||applied})+btn('Generate another','logo-generate',{full:true,disabled:draft.pending,icon:'refresh'})+btn('Restore default logo','logo-default',{variant:'tertiary',full:true,disabled:draft.pending||draft.current==='000'}),{type:'app-logo'});
}
function generateLogoPreview(){
  const draft=zicmuLogoDraft;if(!draft||draft.pending)return;
  let choices=ZICMU_LOGOS.filter(item=>!draft.seen.has(item.id));
  if(!choices.length){draft.seen=new Set([draft.current,draft.preview]);choices=ZICMU_LOGOS.filter(item=>!draft.seen.has(item.id));}
  const value=window.crypto?.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0]/4294967296:Math.random(),next=choices[Math.floor(value*choices.length)];
  draft.preview=next.id;draft.seen.add(next.id);draft.history.push(next.id);draft.history=draft.history.slice(-12);draft.error='';draft.message='';renderLogoChooser();
}
function applyLogoPreview(id){
  const draft=zicmuLogoDraft;if(!draft||draft.pending)return;
  draft.preview=zicmuLogoEntry(id||draft.preview).id;draft.pending=true;draft.error='';draft.message='';renderLogoChooser();nativeCommand('applyLogo',{id:draft.preview});
}
window.logoApplied=function(result){
  const draft=zicmuLogoDraft;if(!draft)return;
  draft.pending=false;
  if(result.error)draft.error=result.error;
  else{draft.current=zicmuLogoEntry(result.id).id;draft.preview=draft.current;draft.message='Logo selected. Your launcher may take a moment to refresh.';}
  if(state.modal?.type==='app-logo')renderLogoChooser();
};
document.addEventListener('click',event=>{
  const node=event.target.closest('[data-action]');if(!node||node.disabled)return;
  const action=node.dataset.action;if(!['app-logo','logo-generate','logo-apply','logo-preview','logo-default'].includes(action))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(action==='app-logo')openLogoChooser();
  else if(action==='logo-generate')generateLogoPreview();
  else if(action==='logo-apply')applyLogoPreview();
  else if(action==='logo-default')applyLogoPreview('000');
  else if(zicmuLogoDraft&&!zicmuLogoDraft.pending){zicmuLogoDraft.preview=zicmuLogoEntry(node.dataset.id).id;zicmuLogoDraft.error='';zicmuLogoDraft.message='';renderLogoChooser();}
},true);
