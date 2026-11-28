'use strict';
importScripts('search-logic.js');
let generation=0,records=[];
self.onmessage=event=>{const message=event.data;if(message.kind==='reset'){generation=message.generation;records=[];return;}if(message.generation!==generation)return;if(message.kind==='upsert'){records.push(...message.records.map(ZicmuSearchLogic.prepare));return;}if(message.kind==='complete'){self.postMessage({kind:'ready',generation});return;}if(message.kind!=='search')return;const query=ZicmuSearchLogic.context(message),matches=records.filter(item=>ZicmuSearchLogic.matches(item,query));self.postMessage({kind:'results',generation,ticket:message.ticket,ids:ZicmuSearchLogic.order(matches,message).map(t=>t.id)});};
