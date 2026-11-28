// Shared by the local screen and its background worker; no artwork or service data.
var ZicmuAlbumLogic=(()=>{
 const normalize=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function similarity(left,right){left=normalize(left);right=normalize(right);if(!left||!right)return 0;if(left===right)return 1;if(left.length<2||right.length<2)return 0;const pairs=new Map();for(let i=1;i<left.length;i++){const pair=left.slice(i-1,i+1);pairs.set(pair,(pairs.get(pair)||0)+1);}let overlap=0;for(let i=1;i<right.length;i++){const pair=right.slice(i-1,i+1),count=pairs.get(pair)||0;if(count){overlap++;pairs.set(pair,count-1);}}return 2*overlap/(left.length+right.length-2);}
 function related(album,target){return album.id!==target.id&&(similarity(album.title,target.title)>=.5||album.artists.some(artist=>target.artists.includes(artist)));}
 function matches(record,query){const text=normalize([record.title,record.artist,record.name].join(' '));return normalize(query).split(' ').filter(Boolean).every(word=>text.includes(word));}
 function execute(index,target,query){return {similar:index.albums.filter(album=>related(album,target)).map(album=>album.id),albums:query?index.albums.filter(album=>album.id!==target.id&&matches(album,query)).map(album=>album.id):[],tracks:query?(index.tracks||[]).filter(track=>track.album!==target.id&&matches(track,query)).map(track=>track.id):[]};}

 function identityKeys(tracks,accepted,org={}){
  const parent=new Map(),legacy=new Map(),tokens=new Map(),normalizeIdentity=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s\u00a0]+/g,' ').trim();
  const find=id=>{let root=id;while(parent.get(root)!==root)root=parent.get(root);while(id!==root){const next=parent.get(id);parent.set(id,root);id=next;}return root;};
  for(const track of tracks){const id=track.id,m=accepted[id];if(!m||m.stale||!m.title?.trim()||!m.album?.trim())continue;
   parent.set(id,id);const base=JSON.stringify([normalizeIdentity(m.album),normalizeIdentity(m.group?.trim()||m.artist?.trim()||'Unknown artist')]);legacy.set(id,base);const evidence=['name:'+base];
   if(m.releaseId)evidence.push((m.releaseKind||'release')+':'+m.releaseId);if(m.coverGroupId)evidence.push('group:'+m.coverGroupId);const hash=m.artwork?.sha256||m.artwork?.cacheKey;if(/^[a-f0-9]{64}$/.test(hash||''))evidence.push('cover:'+normalizeIdentity(m.album)+'\u0000'+hash);
   for(const token of evidence){if(tokens.has(token)){const a=find(id),b=find(tokens.get(token));if(a!==b)parent.set(a,b);}else tokens.set(token,id);}
  }
  const priority=key=>['labels','orders','aliases'].some(field=>Object.hasOwn(org[field]||{},key))?0:1,chosen=new Map();for(const [id,key] of legacy){const root=find(id),old=chosen.get(root);if(old===undefined||priority(key)<priority(legacy.get(old))||priority(key)===priority(legacy.get(old))&&id<old)chosen.set(root,id);}
  return new Map([...legacy.keys()].map(id=>[id,legacy.get(chosen.get(find(id)))]));
 }
 return {normalize,similarity,related,matches,execute,identityKeys};
})();
