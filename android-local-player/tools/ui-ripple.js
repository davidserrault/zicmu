// Delegated presentation only: new rows/sheets automatically share the same effect.
(()=>{
  const selector='button,a[href],input:not([type="hidden"]),select,textarea,summary,label,[role="button"],[role="switch"],[role="tab"],[data-action],[tabindex]:not([tabindex="-1"])';
  const active=new Map(),recent=new WeakMap(),motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const maximum=6;
  function control(node){
    if(!node||typeof node.closest!=='function')return null;
    let target=node.closest(selector);if(!target)return null;
    if(target.matches('input[type="checkbox"],input[type="radio"]'))target=target.closest('label')||target;
    if(target.matches('label')&&!(target.control||target.querySelector('input,select,textarea')))return null;
    if(target.closest('[inert],[hidden],[aria-disabled="true"]')||target.matches(':disabled')||target.querySelector('input:disabled'))return null;
    return target;
  }
  function remove(entry){
    clearTimeout(entry.safety);clearTimeout(entry.fade);entry.surface.remove();
    if(active.get(entry.key)===entry)active.delete(entry.key);
  }
  function clear(){for(const entry of [...active.values()])remove(entry);}
  function start(target,x,y,key){
    if(!target||!target.isConnected||motion?.matches)return;
    if(active.has(key))remove(active.get(key));
    while(active.size>=maximum)remove(active.values().next().value);
    const rect=target.getBoundingClientRect(),style=getComputedStyle(target);
    if(rect.width<=0||rect.height<=0||style.visibility==='hidden'||style.display==='none')return;
    x=Number.isFinite(x)?Math.max(0,Math.min(rect.width,x-rect.left)):rect.width/2;
    y=Number.isFinite(y)?Math.max(0,Math.min(rect.height,y-rect.top)):rect.height/2;
    const radius=Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y)),surface=document.createElement('span'),wave=document.createElement('span');
    surface.className='interaction-ripple-surface';surface.setAttribute('aria-hidden','true');
    Object.assign(surface.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:style.borderRadius,color:style.color});
    wave.className='interaction-ripple-wave';Object.assign(wave.style,{left:x-radius+'px',top:y-radius+'px',width:radius*2+'px',height:radius*2+'px'});
    surface.append(wave);document.body.append(surface);
    const entry={key,target,surface,born:performance.now(),originX:x+rect.left,originY:y+rect.top};
    entry.safety=setTimeout(()=>remove(entry),1200);active.set(key,entry);recent.set(target,performance.now());
  }
  function release(key){
    const entry=active.get(key);if(!entry||entry.released)return;
    if(!entry.target.isConnected){remove(entry);return;}
    entry.released=true;
    entry.fade=setTimeout(()=>{
      if(!entry.target.isConnected){remove(entry);return;}
      entry.surface.classList.add('is-released');
      // Read the shared CSS duration so theme overrides retain correct cleanup.
      const value=getComputedStyle(entry.surface).transitionDuration||'.16s',duration=value.split(',').reduce((max,item)=>Math.max(max,parseFloat(item)*(item.trim().endsWith('ms')?1:1000)||0),0);
      entry.fade=setTimeout(()=>remove(entry),duration+40);
    },Math.max(0,90-(performance.now()-entry.born)));
  }
  function prune(){for(const entry of [...active.values()])if(!entry.target.isConnected)remove(entry);}
  window.addEventListener('pointerdown',event=>{
    if(event.isPrimary===false||event.button!==0)return;
    start(control(event.target),event.clientX,event.clientY,event.pointerId);
  },{capture:true,passive:true});
  window.addEventListener('pointerup',event=>release(event.pointerId),{capture:true,passive:true});
  window.addEventListener('pointercancel',event=>{const entry=active.get(event.pointerId);if(entry)remove(entry);},{capture:true,passive:true});
  window.addEventListener('pointermove',event=>{const entry=active.get(event.pointerId);if(entry&&Math.hypot(event.clientX-entry.originX,event.clientY-entry.originY)>10)remove(entry);},{capture:true,passive:true});
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||!['Enter',' '].includes(event.key))return;
    const target=control(event.target);if(!target||target.matches('input,select,textarea')||event.target?.isContentEditable)return;
    start(target,NaN,NaN,'keyboard');
  },{capture:true,passive:true});
  window.addEventListener('keyup',event=>{if(['Enter',' '].includes(event.key))release('keyboard');},{capture:true,passive:true});
  window.addEventListener('click',event=>{
    const target=control(event.target);
    if(event.detail===0&&target&&performance.now()-(recent.get(target)??-Infinity)>500){start(target,NaN,NaN,'accessible');release('accessible');}
    requestAnimationFrame(prune);
  },{capture:true,passive:true});
  window.addEventListener('scroll',clear,{capture:true,passive:true});
  window.addEventListener('resize',clear,{passive:true});window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  motion?.addEventListener?.('change',()=>{if(motion.matches)clear();});
})();
