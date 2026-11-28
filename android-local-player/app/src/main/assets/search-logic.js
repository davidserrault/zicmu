// Standard text search shared by the worker and its asynchronous fallback.
var ZicmuSearchLogic=(()=>{
 const normalize=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('en').replace(/\s+/g,' ').trim();
 const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'}),rank=value=>/^[\p{L}\p{N}]/u.test(String(value||'').trim())?0:1;
 function prepare(item){return {...item,text:normalize([item.name,item.path,item.title,item.artist,item.group,item.album,item.genre].join(' '))};}
 function context(request){return {scope:request.scope||{kind:'collection'},words:normalize(request.query).split(' ').filter(Boolean),liked:new Set(request.liked||[]),disliked:new Set(request.disliked||[]),ids:request.scopeIds?new Set(request.scopeIds):null};}
 function matches(item,query){const {scope,liked,disliked,ids,words}=query;return (scope.kind!=='collection'||!disliked.has(item.id))&&(scope.kind!=='disliked'||disliked.has(item.id))&&(scope.kind!=='liked'||liked.has(item.id))&&(!ids||ids.has(item.id))&&(scope.kind!=='folder'||item.members.some(m=>m.source===scope.source&&(!scope.path||m.path===scope.path||m.path.startsWith(scope.path+'/'))))&&words.every(word=>item.text.includes(word));}
 function order(items,request){if(['album','playlist'].includes(request.scope?.kind)){const positions=new Map((request.scopeIds||[]).map((id,index)=>[id,index]));return items.sort((a,b)=>(positions.get(a.id)??Infinity)-(positions.get(b.id)??Infinity));}return items.sort((a,b)=>rank(a.title||a.name)-rank(b.title||b.name)||collator.compare(a.title||a.name,b.title||b.name)||collator.compare(a.name,b.name)||a.id-b.id);}
 return {normalize,prepare,context,matches,order};
})();
