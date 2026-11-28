'use strict';
importScripts('album-logic.js');
let index={albums:[],tracks:[]};
self.onmessage=event=>{const data=event.data;if(data.kind==='index'){index=data.index;return;}if(data.kind==='tracks'){index.tracks=data.tracks;return;}if(data.kind==='find')self.postMessage({...ZicmuAlbumLogic.execute(index,data.target,data.query),ticket:data.ticket,key:data.key,query:data.query});};
