const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.connectOverCDP('http://127.0.0.1:9222'),page=browser.contexts()[0].pages()[0],checks=[],timings={};
 const check=(value,message)=>{if(!value)throw Error(message);checks.push(message);console.log('PASS '+message)};
 await page.waitForFunction(()=>typeof uiSearchReady!=='undefined'&&uiSearchReady,{},{timeout:30000});
 check(await page.evaluate(()=>activeTracks().length===10000),'Native collection contains ten thousand simulated index records');
 
 let start=Date.now();await page.evaluate(()=>nativeCommand('start',{ids:activeTracks().map(t=>t.id),startId:1,shuffle:false}));await page.waitForFunction(()=>model.session?.playing&&model.session.currentTrackId===1,{},{timeout:15000});timings.fullQueueAudioStartMs=Date.now()-start;
 check(await page.evaluate(()=>JSON.parse(AndroidPlayer.getQueue()).queue.length===10000),'Off-screen tracks remain part of the complete playback queue');
 check(await page.locator('.track-row').count()<=60,'Native initial scroll window is bounded');
 await page.evaluate(()=>{window.gaps15=[];window.phase15='scroll';window.last15=performance.now();window.stopFrames15=false;const frame=now=>{gaps15.push({ms:now-last15,phase:phase15});last15=now;if(!stopFrames15)requestAnimationFrame(frame)};requestAnimationFrame(frame)});
 for(let i=0;i<25;i++){await page.evaluate(i=>{const root=document.querySelector('#screen-content');root.scrollTop=(i%2?1:0.1)*(root.scrollHeight-root.clientHeight)},i);await page.waitForTimeout(80);}
 check(await page.locator('.track-row').count()<=60,'Native scrolling recycles distant rows');
 check(await page.evaluate(()=>model.session.playing),'Actual local playback continues during large collection scrolling');
 await page.evaluate(()=>{phase15='search';last15=performance.now();state.searchScope={kind:'collection'};state.query='';go('search')});await page.waitForFunction(()=>!state.searchPending);
 start=Date.now();await page.locator('#search-input').fill('Rare Native Search');await page.waitForFunction(()=>!state.searchPending&&state.searchIds.length===1);timings.debouncedSearchMs=Date.now()-start;
 check(await page.evaluate(()=>state.searchIds[0]===9999),'Asynchronous native search finds an off-screen record');
 check(await page.locator('[data-action=more-tracks],[data-action=previous-tracks]').count()===0,'Native search results have no track pagination controls');
 await page.evaluate(()=>{phase15='vote';last15=performance.now();state.query='';go('player')});start=Date.now();await page.locator('[data-vote=down]').click();timings.voteInteractionMs=Date.now()-start;
 await page.evaluate(()=>{state.collectionView='all';go('collection')});check(await page.evaluate(()=>model.session.playing),'Normal playback remains active while a negative vote is saved');
 check(await page.locator('.track-row[data-track="1"]').count()===0,'Negative vote immediately updates a large collection');
 await page.waitForFunction(()=>uiPendingPreferenceSaves===0,{},{timeout:20000});timings.voteDurableSaveMs=Date.now()-start;
 const frameSamples=await page.evaluate(()=>{stopFrames15=true;return gaps15});
 check(await page.evaluate(()=>JSON.parse(AndroidPlayer.getState()).model.dislikes.includes(1)),'Large-library vote is durably saved');
 timings.compactPoll=await page.evaluate(()=>{const start=performance.now();let bytes=0;for(let i=0;i<100;i++)bytes+=AndroidPlayer.getSession().length;return {averageMs:(performance.now()-start)/100,averageBytes:bytes/100}});
 const stats=values=>{values.sort((a,b)=>a-b);return {samples:values.length,p95Ms:values[Math.floor(values.length*.95)],maxMs:values.at(-1),over100Ms:values.filter(v=>v>100).length}};timings.frames=stats(frameSamples.map(sample=>sample.ms));timings.framesByPhase=Object.fromEntries(['scroll','search','vote'].map(phase=>[phase,stats(frameSamples.filter(sample=>sample.phase===phase).map(sample=>sample.ms))]));
 await page.screenshot({path:path.resolve(__dirname,'../../output/android/test-evidence/performance-1.5.0-native-10000.png')});await page.evaluate(()=>nativeCommand('pause'));
 fs.writeFileSync(path.resolve(__dirname,'../../output/android/test-evidence/performance-1.5.0-native-10000.json'),JSON.stringify({checks,timings,fixture:'10000 simulated records backed by three genuine synthetic local WAV files; not a distinct-file scan'},null,2));await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
