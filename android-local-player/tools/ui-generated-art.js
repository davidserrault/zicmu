// Local generated artwork. Generated covers never enter the metadata store or backups.
const zicmuGeneratedCoverCache = new Map();
const ZICMU_GENERATED_COVER_LIMIT = 64;
// Pending jobs are separate from the completed-image LRU so eviction cannot duplicate work.
const zicmuGeneratedCoverJobs = new Map();
const zicmuGeneratedCoverQueue = [];
const ZICMU_GENERATED_COVER_CONCURRENCY = 2;
let zicmuGeneratedCoverActive = 0;
let zicmuGeneratedCoverScheduled = false;
let zicmuGeneratedArtObserver = null;
let zicmuGeneratedArtFrame = null;

function zicmuCanonicalCoverUri(uri) {
  const value=String(uri||'');
  const document=value.indexOf('/document/');
  if(document<0)return value;
  try{return value.slice(0,value.indexOf('/',value.indexOf('://')+3))+':'+decodeURIComponent(value.slice(document+10));}
  catch{return value;}
}

function zicmuCoverSeed(track) {
  if(!track)return '';
  // The native document key identifies a file independently of its accepted metadata.
  if(typeof track.key==='string'&&track.key.trim())return 'zicmu-track:'+track.key;
  const uris=(track.members||[]).map(member=>zicmuCanonicalCoverUri(member?.uri)).filter(Boolean).sort();
  const uri=uris[0]||zicmuCanonicalCoverUri(track.uri);
  return uri?'zicmu-track:'+uri:'zicmu-track-id:'+String(track.id);
}

async function zicmuRasterizeCover(seed,size) {
  const image=new Image();let canvas=null;
  image.decoding='async';
  try{
    const generated=ZicmuCovers.generateCover({seed,size});
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Generated artwork unavailable'));image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(generated.svg);});
    canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    canvas.getContext('2d').drawImage(image,0,0,size,size);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('Generated artwork unavailable')),'image/png'));
    return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
  }finally{
    // Release decoded SVG and canvas surfaces on both success and failure.
    if(canvas){canvas.width=1;canvas.height=1;}
    image.onload=null;image.onerror=null;image.removeAttribute('src');
  }
}

function zicmuPruneGeneratedCovers() {
  for(let index=zicmuGeneratedCoverQueue.length-1;index>=0;index--){
    const job=zicmuGeneratedCoverQueue[index];
    if(job.required)continue;
    job.waiters=job.waiters.filter(needed=>needed());
    if(job.waiters.length)continue;
    zicmuGeneratedCoverQueue.splice(index,1);zicmuGeneratedCoverJobs.delete(job.key);
    const error=new Error('Artwork is no longer visible');error.name='AbortError';job.reject(error);
  }
}

function zicmuScheduleGeneratedCovers() {
  if(zicmuGeneratedCoverScheduled||!zicmuGeneratedCoverQueue.length||zicmuGeneratedCoverActive>=ZICMU_GENERATED_COVER_CONCURRENCY)return;
  zicmuGeneratedCoverScheduled=true;
  const start=()=>{
    zicmuGeneratedCoverScheduled=false;zicmuPruneGeneratedCovers();
    while(zicmuGeneratedCoverQueue.length&&zicmuGeneratedCoverActive<ZICMU_GENERATED_COVER_CONCURRENCY){
      const job=zicmuGeneratedCoverQueue.shift();zicmuGeneratedCoverActive++;
      zicmuRasterizeCover(job.seed,job.size).then(url=>{
        zicmuGeneratedCoverCache.set(job.key,Promise.resolve(url));
        while(zicmuGeneratedCoverCache.size>ZICMU_GENERATED_COVER_LIMIT)zicmuGeneratedCoverCache.delete(zicmuGeneratedCoverCache.keys().next().value);
        job.resolve(url);
      },job.reject).finally(()=>{
        zicmuGeneratedCoverJobs.delete(job.key);zicmuGeneratedCoverActive--;zicmuScheduleGeneratedCovers();
      });
    }
  };
  // Give touch, scrolling and playback updates a turn before starting raster work.
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(start,{timeout:100});
  else setTimeout(start,0);
}

function zicmuGeneratedCoverUrl(seed,size=256,needed=null) {
  if(needed)zicmuPruneGeneratedCovers();
  const key=size+':'+seed;
  if(zicmuGeneratedCoverCache.has(key)){
    const cached=zicmuGeneratedCoverCache.get(key);
    zicmuGeneratedCoverCache.delete(key);zicmuGeneratedCoverCache.set(key,cached);return cached;
  }
  const pending=zicmuGeneratedCoverJobs.get(key);
  if(pending){if(needed)pending.waiters.push(needed);else pending.required=true;return pending.promise;}
  let resolve,reject;
  const promise=new Promise((done,fail)=>{resolve=done;reject=fail;});
  const job={key,seed,size,promise,resolve,reject,required:!needed,waiters:needed?[needed]:[]};
  zicmuGeneratedCoverJobs.set(key,job);zicmuGeneratedCoverQueue.push(job);
  zicmuScheduleGeneratedCovers();return promise;
}

function coverImage(track,extra='') {
  if(!track)return '';
  const metadata=model.accepted[track.id];
  const artwork=metadata?.artwork;
  const cacheKey=metadata?.stale||artwork?.available===false?'':artwork?.cacheKey||artwork?.sha256;
  const official=/^[a-f0-9]{64}$/.test(cacheKey||'');
  const seed=zicmuCoverSeed(track);
  const label=official?'Album artwork for '+(metadata.album||metadata.title||track.name||'this track'):'Generated artwork for '+(track.name||'this track');
  return `<img class="album-image ${esc(extra)}" data-generated-cover-key="${esc(seed)}" data-generated-cover-size="${extra.includes('cover-large')?512:256}" data-cover-identity="${esc((official?cacheKey:'generated')+':'+seed+':'+(extra.includes('cover-large')?512:256))}" data-generated-cover-pending="true" data-cover-kind="${official?'official':'generated'}"${official?` data-cover-src="https://app.local/cover/${cacheKey}.jpg"`:''} alt="${esc(label)}" loading="lazy" decoding="async">`;
}

function coverShell(track,extra='') {
  const image=coverImage(track,'cover-large');
  return image?`<div class="player-cover has-art ${esc(extra)}">${image}</div>`:'';
}

function zicmuGeneratedCoverFailure(image,error) {
  if(error?.name==='AbortError'){
    if(image.isConnected){image.dataset.generatedCoverPending='true';zicmuGeneratedArtObserver?.observe(image);}
    return;
  }
  if(image.dataset.coverReady!=='true'){image.dataset.coverKind='failed';image.style.visibility='hidden';}
}

const zicmuCoverLoadTokens=new WeakMap();
async function zicmuDecodeCover(url){
  const decoded=new Image();decoded.decoding='async';
  await new Promise((resolve,reject)=>{decoded.onload=resolve;decoded.onerror=()=>reject(new Error('Artwork unavailable'));decoded.src=url;});
  if(decoded.decode)await decoded.decode();
  return decoded;
}
async function zicmuLoadCoverImage(image) {
  if(!image.isConnected||!image.dataset.generatedCoverPending)return;
  const token={},official=image.dataset.coverSrc;zicmuCoverLoadTokens.set(image,token);
  delete image.dataset.generatedCoverPending;delete image.dataset.coverSrc;
  const needed=()=>image.isConnected&&zicmuCoverLoadTokens.get(image)===token&&zicmuCoverIsVisible(image);
  const generated=()=>zicmuGeneratedCoverUrl(image.dataset.generatedCoverKey,Number(image.dataset.generatedCoverSize)||256,needed);
  try{
    let decoded,kind=official?'official':'generated';
    try{decoded=await zicmuDecodeCover(official||await generated());}
    catch(error){if(!official)throw error;kind='generated';decoded=await zicmuDecodeCover(await generated());}
    if(!image.isConnected||zicmuCoverLoadTokens.get(image)!==token)return;
    image.src=decoded.src;image.dataset.coverKind=kind;image.dataset.coverReady='true';image.style.removeProperty('visibility');
  }catch(error){if(zicmuCoverLoadTokens.get(image)===token)zicmuGeneratedCoverFailure(image,error);}
}

function zicmuCoverIsVisible(image) {
  const rect=image.getBoundingClientRect();
  return rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<(window.innerHeight||document.documentElement.clientHeight)&&rect.left<(window.innerWidth||document.documentElement.clientWidth);
}

function hydrateArtwork() {
  zicmuPruneGeneratedCovers();
  const images=[...document.querySelectorAll('img[data-generated-cover-pending]')];
  if(!('IntersectionObserver' in window)){
    for(const image of images)if(zicmuCoverIsVisible(image))zicmuLoadCoverImage(image);
    return;
  }
  if(!zicmuGeneratedArtObserver)zicmuGeneratedArtObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){zicmuLoadCoverImage(entry.target);zicmuGeneratedArtObserver.unobserve(entry.target);}
  },{root:null,rootMargin:'0px',threshold:0});
  zicmuGeneratedArtObserver.disconnect();
  for(const image of images)zicmuGeneratedArtObserver.observe(image);
}

// Never expose the browser's broken-image glyph/alt text while an image is pending.
document.addEventListener('load',event=>{const image=event.target;if(image?.matches?.('img.album-image')&&image.naturalWidth>0){image.dataset.coverReady='true';image.style.removeProperty('visibility');}},true);
document.addEventListener('error',event=>{
  const image=event.target;if(!image?.matches?.('img.album-image'))return;
  delete image.dataset.coverReady;
  if(image.dataset.coverKind==='official'&&image.dataset.generatedCoverKey){image.dataset.coverKind='generated';image.dataset.generatedCoverPending='true';delete image.dataset.coverSrc;zicmuLoadCoverImage(image);}
  else image.style.visibility='hidden';
},true);

// The asynchronous fallback also remains lazy in engines without IntersectionObserver.
function zicmuScheduleArtworkVisibility() {
  if('IntersectionObserver' in window||zicmuGeneratedArtFrame!==null)return;
  zicmuGeneratedArtFrame=requestAnimationFrame(()=>{zicmuGeneratedArtFrame=null;hydrateArtwork();});
}
document.addEventListener('scroll',zicmuScheduleArtworkVisibility,{capture:true,passive:true});
window.addEventListener('resize',zicmuScheduleArtworkVisibility,{passive:true});
