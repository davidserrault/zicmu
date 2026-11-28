const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.ZICMU_TEST_BROWSER}),context=await browser.newContext({viewport:{width:412,height:900}}),assets=path.resolve(__dirname,'../app/src/main/assets'),checks=[],errors=[];
 const check=(value,message)=>{if(!value){const file=path.resolve(__dirname,'../../output/android/test-evidence/release-'+(process.env.ZICMU_TEST_RELEASE||'1.7.0')+'-ui'+(process.argv.includes('--fallback')?'-fallback':'')+'.json');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify({checks,errors,failure:message,fixture:'10,000 simulated local tracks and a mocked native bridge'},null,2));throw Error(message);}checks.push(message);console.log('PASS '+message)};
 await context.route('https://app.local/**',route=>{const n=new URL(route.request().url()).pathname.slice(1)||'index.html';return route.fulfill({path:path.join(assets,n),contentType:n.endsWith('.js')?'application/javascript':n.endsWith('.css')?'text/css':n.endsWith('.woff2')?'font/woff2':n.endsWith('.ttf')?'font/ttf':n.endsWith('.jpg')?'image/jpeg':'text/html'})});
 if(process.argv.includes('--fallback'))await context.addInitScript(()=>{window.Worker=class{constructor(){throw Error('Fallback test')}}});
 await context.addInitScript(()=>{const tracks=Array.from({length:10000},(_,i)=>({id:i+1,name:i===5?'Unidentified special.mp3':'File '+(i+1),duration:120,available:true,members:[{source:'s',path:''}]})),accepted={1:{title:'First track',artist:'Artist A',album:'Morning',trackNumber:1},2:{title:'Second track',artist:'Artist A',album:'Morning',trackNumber:2},3:{title:'Third track',artist:'Artist B',album:'Morning Deluxe',trackNumber:1},4:{title:'Fourth track',artist:'Artist A',album:'Night',trackNumber:1},5:{title:'Fifth track',artist:'Artist C',album:'Very distant',trackNumber:1}};for(let i=7;i<=10000;i++)accepted[i]={title:'Bulk track '+i,artist:'Bulk artist',album:'Bulk album',trackNumber:i};window.fixture={sources:[{id:'s',name:'Music',status:'ready'}],likes:[1],dislikes:[],playlists:[],accepted,cache:{1:{createdAt:123,revision:'r',candidates:[{title:'First track',artist:'Artist A',releases:[{title:'Morning'}]}]}},previousMetadata:{},sorts:{},lookupEnabled:false,session:null,collectionRevision:1,metadataRevision:1};window.commands=[];
 window.AndroidPlayer={getState:()=>JSON.stringify({tracks,folders:[],model:fixture}),getSession:()=>JSON.stringify(fixture.session),getQueue:()=>JSON.stringify(fixture.session),saveUI:text=>{Object.assign(fixture,JSON.parse(text));return 'ok'},command:text=>{const command=JSON.parse(text),a=command.args;commands.push(command);if(command.action==='reviewOptions'){const recording=a.recording===17?17:0;setTimeout(()=>receiveReviewOptions({id:a.id,ticket:a.ticket,lookupTime:123,source:'full',recordings:[{value:0,label:'First track · Artist A'},{value:17,label:'Alternate track · Artist B'}],recording,albums:recording===17?[{value:'17:23',label:'Uncapped album'}]:[{value:'0:0',label:'Morning'},{value:'0:1',label:'Morning Deluxe'}],album:recording===17?'17:23':'0:0'}),15);}if(command.action==='albumOperation'){const old=JSON.parse(JSON.stringify(fixture.albumOrganization||{})),org=JSON.parse(JSON.stringify(old));for(const k of ['aliases','assignments','labels','orders'])org[k]||={};if(a.operation==='undo'){Object.assign(org,old.previous);delete org.previous;}else{const target=albumByKey(a.album);org.labels[a.album]={title:target.title,artist:target.artist};org.previous=Object.fromEntries(['aliases','assignments','labels','orders'].map(k=>[k,old[k]||{}]));if(a.operation==='merge'){org.aliases[a.source]=a.album;org.orders[a.album]=[...a.order,...a.sourceOrder];}if(a.operation==='add'){org.assignments[a.track]=a.album;org.orders[a.album]=[...a.order,a.track];}if(a.operation==='move'){const ids=[...a.order],from=ids.indexOf(a.track);[ids[from],ids[from+a.delta]]=[ids[from+a.delta],ids[from]];org.orders[a.album]=ids;}if(a.operation==='reset')delete org.orders[a.album];}org.revision=(old.revision||0)+1;fixture.albumOrganization=org;setTimeout(()=>albumOperationFinished({serial:a.serial,organization:org}),20);}}};});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('https://app.local/index.html');await page.waitForFunction(()=>uiSearchReady);
 check(await page.locator('.track-row').count()<=60,'10,000-track collection retains a bounded continuous scroll window');

 const lastId=await page.evaluate(()=>visibleTracks().at(-1).id);
 await page.evaluate(()=>{const root=document.querySelector('#screen-content');root.scrollTop=root.scrollHeight});
 await page.waitForFunction(id=>!!document.querySelector(`.track-row[data-track="${id}"]`),lastId);
 check(await page.locator('.track-row').count()<=60,'Continuous scrolling reaches the end of 10,000 files without expanding the DOM');
 await page.evaluate(()=>{document.querySelector('#screen-content').scrollTop=0});
 await page.waitForFunction(()=>!!document.querySelector(`.track-row[data-track="${visibleTracks()[0].id}"]`));
 check(await page.locator('.track-row').count()<=60,'Continuous scrolling returns to the beginning with the same bounded window');
 await page.evaluate(()=>{state.searchScope={kind:'collection'};state.query='';go('search')});
 await page.locator('#search-input').fill('Bulk track 9999');
 await page.waitForFunction(()=>!state.searchPending&&state.searchIds?.length===1);
 check(await page.evaluate(()=>state.searchIds[0]===9999),'Asynchronous search finds the correct item in 10,000 local tracks');
 await page.evaluate(()=>{state.query='';go('collection')});
 check((await page.locator('#bottom-nav button').allTextContents()).join('|')==='Zicmu|Albums|Playlists|Folders','The four actual application tabs and their order remain available');
 check(await page.locator('#screen-content [data-action=filters],#screen-content [data-action=sort]').count()===0,'The main collection still omits filters and sorting controls');
 await page.evaluate(()=>go('review',{id:1}));await page.waitForFunction(()=>!state.reviewLoading&&state.simpleReview?.recordings?.length===2);
 check(await page.locator('#review-form select').count()===2,'Correction contains two native select controls');
 check((await page.locator('#review-form button').allTextContents()).join('|')==='Apply metadata|Keep current values','Correction has only Apply metadata and Keep current values');
 check(await page.locator('#review-form input[type=checkbox],#review-form input[type=radio],#album-choice-search').count()===0,'Correction removes field checkboxes, recording cards and search clutter');
 await page.locator('#recording-choice').selectOption('17');await page.waitForFunction(()=>!state.reviewLoading&&state.simpleReview?.recording===17);
 check(await page.locator('#album-choice').inputValue()==='17:23','Changing recording updates the album selector without losing full-response indices');
 await page.locator('#review-form button[type=submit]').click();check(await page.evaluate(()=>commands.at(-1).args.fullCandidate===17&&commands.at(-1).args.fullRelease===23&&commands.at(-1).args.title&&commands.at(-1).args.artist),'Apply sends the selected complete recording and album');
 const appliesBeforeKeep=await page.evaluate(()=>commands.filter(c=>c.action==='applyMetadata').length),before=await page.evaluate(()=>JSON.stringify(model.accepted));await page.locator('#review-form [data-action=back]').click();check(await page.evaluate(()=>JSON.stringify(model.accepted))===before,'Keep current values leaves accepted metadata unchanged');check(await page.evaluate(()=>commands.filter(c=>c.action==='applyMetadata').length)===appliesBeforeKeep,'Keep current values sends no metadata mutation');
 await page.evaluate(()=>{state.targetAlbum=albumGroups().find(a=>a.title==='Morning').id;go('album',{id:state.targetAlbum},{resetFilters:true})});
 check(await page.locator('#screen-content [data-action=open-search],#screen-content [data-action=filters],#screen-content [data-action=toggle-selection]').count()===0,'Album detail has no search, filter or track-selection controls');
 await page.waitForFunction(()=>uiRelatedData?.similar?.length===2);
 check(await page.evaluate(()=>ZicmuAlbumLogic.similarity('Morning','Morning Deluxe')>=.5),'Name similarity has a defined 50% threshold');
 await page.locator('[data-action=album-section][data-id=similar]').click();await page.waitForFunction(()=>document.querySelectorAll('.merge-album').length===2);
 check((await page.locator('.merge-album').allTextContents()).some(t=>t.includes('Morning Deluxe'))&&(await page.locator('.merge-album').allTextContents()).some(t=>t.includes('Night')),'Suggestions include similar names or the same artist');
 check(await page.locator('.merge-album [data-action=play-current-album]').count()===2&&await page.locator('.merge-album [data-action=merge-album]').count()===2,'Every suggested album has Play album and Merge albums');
 await page.locator('.merge-album [data-action=merge-album]').first().click();await page.locator('[data-action=confirm]').click();await page.waitForFunction(()=>!uiOrgBusy&&albumByKey(state.targetAlbum).tracks.length===3);
 check(await page.evaluate(()=>albumGroups().filter(a=>a.title==='Morning Deluxe').length===0),'Merged source disappears as a separate album');
 check(await page.evaluate(()=>JSON.stringify(model.accepted))===before,'Merge preserves original recording metadata');
 await page.locator('#merge-search').fill('very distant');await page.waitForFunction(()=>uiRelatedData?.query==='very distant'&&uiRelatedData.albums.length===1);
 check((await page.locator('.merge-album').innerText()).includes('Very distant'),'Merge search finds an album outside the similarity suggestions');
 await page.locator('#merge-search').fill('unidentified special');await page.waitForFunction(()=>uiRelatedData?.query==='unidentified special'&&uiRelatedData.tracks.length===1);
 await page.locator('[data-action=merge-track]').click();await page.waitForFunction(()=>!uiOrgBusy&&albumByKey(state.targetAlbum).tracks.length===4);
 check(await page.evaluate(()=>albumForTrack(trackById(6)).id===state.targetAlbum),'Merge search can add a previously unidentified local track');
 await page.locator('[data-action=album-section][data-id=tracks]').click();await page.locator('[data-action=album-order-toggle]').click();await page.locator('[data-action=album-move-up][data-id="6"]').click();await page.waitForFunction(()=>!uiOrgBusy);
 check(await page.evaluate(()=>albumByKey(state.targetAlbum).tracks.map(t=>t.id).join(',')==='1,2,6,3'),'Inline order controls change the complete album sequence');check(await page.locator('.track-row .filename').allTextContents().then(names=>names.every((name,index)=>name.startsWith((index+1)+'. '))),'Customized album rows show their current sequence positions');
 await page.locator('[data-action=play-current-album]').first().click();check(await page.evaluate(()=>commands.at(-1).action==='start'&&commands.at(-1).args.ids.join(',')==='1,2,6,3'),'Album playback uses the customized order');
 await page.evaluate(()=>{fixture.session={queue:[{id:'q',trackId:1}],currentTrackId:1,index:0,playing:false,position:0,repeat:'one',shuffle:true,queueLength:1,queueRevision:1};receiveSession(fixture.session);go('player')});
 check(await page.locator('.player-votes button').count()===2,'Player retains two separate thumb-vote controls beside the track identity');
 check((await page.locator('.player-votes button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')))).join('|')==='Thumbs up|Thumbs down','Icon-only vote controls retain descriptive accessible names');
 check(await page.locator('.player-transport button').count()===5,'Mockup transport row retains Shuffle, Previous, Play/Pause, Next and Repeat');
 check((await page.locator('.player-transport button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')))).join('|')==='Shuffle|Previous track|Play|Next track|Repeat: one','Transport controls retain accessible names and current mode states');
 check(await page.locator('.player-transport .repeat-one').innerText()==='1','Repeat-one remains visible as a non-color mode indicator');
 check(await page.evaluate(()=>{const art=document.querySelector('.player-cover').getBoundingClientRect(),identity=document.querySelector('.player-identity').getBoundingClientRect(),seek=document.querySelector('.player-seek').getBoundingClientRect(),transport=document.querySelector('.player-transport').getBoundingClientRect();return art.bottom<=identity.top+1&&identity.bottom<=seek.top+1&&seek.bottom<=transport.top+1}),'Player follows the mockup hierarchy: artwork, identity/votes, seek and transport');
 check(await page.locator('.player-identification-status').innerText()!=='','Identification feedback remains available on the redesigned player');
 for(const action of ['shuffle','previous','toggle-play','next','repeat']){await page.locator(`.player-transport [data-action="${action}"]`).click();check(await page.evaluate(action=>commands.at(-1).action===({shuffle:'shuffle',previous:'previous','toggle-play':'toggle',next:'next',repeat:'repeat'})[action],action),'Transport action remains connected: '+action);}
 await page.locator('.player-votes [data-vote=down]').click();
 check(await page.evaluate(()=>uiDisliked.has(1)&&!uiLiked.has(1)),'Thumbs down remains mutually exclusive with thumbs up');
 await page.evaluate(()=>{go('collection');state.collectionView='all';state.liked=false;uiVisibleCache=null;render()});
 check(await page.evaluate(()=>!visibleTracks().some(t=>t.id===1)),'Thumbs-down track remains excluded from the main All tracks list');
 await page.locator('[data-action=collection-view][data-id=down]').click();
 check(await page.evaluate(()=>visibleTracks().map(t=>t.id).join(',')==='1'),'Thumbs-down segment still exposes rejected tracks for explicit access');
 await page.evaluate(()=>go('player'));await page.locator('.player-votes [data-vote=up]').click();
 check(await page.evaluate(()=>uiLiked.has(1)&&!uiDisliked.has(1)),'Thumbs up can restore a rejected track and add it to favorites');
 await page.evaluate(()=>{go('collection');state.collectionView='favorites';state.liked=true;uiVisibleCache=null;render()});
 check(await page.evaluate(()=>visibleTracks().some(t=>t.id===1)),'Restored track remains reachable through Favorites');
 await page.evaluate(()=>go('player'));
 await page.evaluate(()=>trackMenu(1));check(await page.locator('[data-action=track-album]').count()===1,'Identified track options offer Open album');await page.locator('[data-action=track-album]').click();check(await page.evaluate(()=>state.route==='album'&&state.params.id===state.targetAlbum),'Open album uses the merged local destination');
 await page.locator('[data-action=album-menu]').click();await page.locator('[data-action=album-undo]').click();await page.waitForFunction(()=>!uiOrgBusy);check(await page.evaluate(()=>albumByKey(state.targetAlbum).tracks.map(t=>t.id).join(',')==='1,2,3,6'),'Album options provide Undo for the last order change');
 await page.locator('[data-action=album-order-toggle]').click();await page.locator('[data-action=album-move-up][data-id="6"]').click();await page.locator('[data-action=album-move-up][data-id="6"]').click();check(await page.evaluate(()=>albumByKey(state.targetAlbum).tracks.map(t=>t.id).join(',')==='1,6,2,3'),'Rapid inline moves remain usable while a save is pending');await page.waitForFunction(()=>!uiOrgBusy);check(await page.evaluate(()=>albumByKey(state.targetAlbum).tracks.map(t=>t.id).join(',')==='1,6,2,3'),'Coalesced order save preserves the final rapid-move sequence');
 await page.evaluate(()=>{go('review',{id:1});});await page.waitForFunction(()=>!state.reviewLoading);await page.evaluate(()=>{state.simpleReview={error:'No saved choices',recordings:[],albums:[]};render()});check(await page.locator('#recording-choice').isDisabled()&&await page.locator('#album-choice').isDisabled()&&(await page.locator('#review-form').innerText()).includes('No saved choices'),'Unavailable correction choices show a clear disabled state');
 await page.evaluate(()=>{go('search');document.querySelector('#search-input').focus();document.querySelector('#search-input').value='Typing stays';uiOrgBusy=true;albumOperationFinished({serial:uiOrgSerial,organization:model.albumOrganization||{}})});check(await page.evaluate(()=>document.activeElement.id==='search-input'&&document.activeElement.value==='Typing stays'),'A delayed album save does not interrupt typing on another screen');
 check(await page.evaluate(()=>{model.accepted[4].artist='!!!';model.accepted[5].artist='†††';uiAlbums=null;const albums=albumToolsIndex(),left=albums.find(a=>a.title==='Night'),right=albums.find(a=>a.title==='Very distant');return left.artists.includes('!!!')&&right.artists.includes('†††')&&!ZicmuAlbumLogic.related(left,right)}),'Artist matching preserves punctuation-only artist identities');

 const routes=await page.evaluate(()=>DEMO.screens.map(s=>s[1]));
 check(routes.length===16&&new Set(routes).size===16,'All sixteen application routes remain registered');
 const failures=[];
 async function visit(route){
  await page.evaluate(route=>{closeModal();state.query='';state.draft=null;state.selecting=false;state.collectionView='all';state.liked=false;state.searchScope={kind:'collection'};state.filters={liked:false,available:false,sources:[]};state.advanced={title:'',artist:'',album:'',genre:''};const params=route==='album'?{id:albumGroups().find(a=>a.title==='Morning').id}:route==='playlist'||route==='editor'?{id:'layout-playlist'}:route==='details'||route==='review'?{id:1}:route==='identify'?{ids:[1,2]}:route==='folder'?{source:'s',path:''}:{};go(route,params,{resetFilters:true})},route);
  if(route==='review')await page.waitForFunction(()=>!state.reviewLoading);
  if(route==='search')await page.waitForFunction(()=>!state.searchPending);
  await page.evaluate(async()=>{await document.fonts.ready;document.activeElement?.blur();document.querySelector('#screen-content').scrollTop=0});
 }
 await page.evaluate(()=>{const playlist={id:'layout-playlist',name:'Layout checks',tracks:[1,2,3,6]};model.playlists.push(playlist);refreshUiPreferences();state.simpleReview=null;state.reviewKey='';});
 for(const width of [360,412]){
  await page.setViewportSize({width,height:900});
  for(const route of routes){
   await visit(route);
   const result=await page.evaluate(()=>{
    const root=document.documentElement,screen=document.querySelector('#screen-content'),computed=getComputedStyle(root),visibleText=document.body.innerText;
    const theme={canvas:computed.getPropertyValue('--color-background-canvas').trim().toLowerCase(),feature:computed.getPropertyValue('--color-background-feature').trim().toLowerCase(),family:getComputedStyle(document.body).fontFamily};
    const small=[];
    for(const el of document.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),label.check-row,label.radio-row')){
     if(el.matches('input[type=checkbox],input[type=radio]')&&el.closest('label'))continue;
     const r=el.getBoundingClientRect(),style=getComputedStyle(el);
     if(!el.getClientRects().length||style.visibility==='hidden'||r.width===0||r.height===0)continue;
     if(r.width<47.5||r.height<47.5)small.push({tag:el.tagName,label:el.getAttribute('aria-label')||el.textContent.trim().slice(0,55)||el.id,width:r.width,height:r.height});
    }
    return {route:state.route,hook:root.dataset.route,theme,oldBrand:/\b(?:neo|bpce)\b/i.test(visibleText),overflow:root.scrollWidth>innerWidth+1||screen.scrollWidth>screen.clientWidth+1,small};
   });
   if(result.route!==route||result.hook!==route)failures.push({width,route,kind:'route hook',result});
   if(result.theme.canvas!=='#fffaf0'||result.theme.feature!=='#ffed00'||!result.theme.family.includes('Archivo'))failures.push({width,route,kind:'theme',result:result.theme});
   if(result.oldBrand)failures.push({width,route,kind:'legacy branding'});
   if(result.overflow)failures.push({width,route,kind:'horizontal overflow'});
   if(result.small.length)failures.push({width,route,kind:'touch targets',controls:result.small.slice(0,12)});
  }
 }
 check(!failures.some(f=>f.kind==='route hook'),'Every route applies the correct design-state hook at 360 and 412 pixels');
 check(!failures.some(f=>f.kind==='theme'),'Every route uses Archivo and the supplied Zicmu canvas/player tokens');
 check(!failures.some(f=>f.kind==='legacy branding'),'All sixteen routes omit Neo/BPCE branding from visible interface text');
 check(!failures.some(f=>f.kind==='horizontal overflow'),'All sixteen routes fit 360- and 412-pixel screens without horizontal overflow');
 if(failures.some(f=>f.kind==='touch targets'))console.log(JSON.stringify(failures.filter(f=>f.kind==='touch targets'),null,2));
 check(!failures.some(f=>f.kind==='touch targets'),'Enabled controls keep at least 48 × 48 pixel targets across all routes');
 await visit('player');
 check(await page.locator('.player-play').evaluate(el=>{const r=el.getBoundingClientRect();return r.width>=72&&r.height>=72}),'Large Play/Pause control keeps a minimum 72-pixel target');
 await page.emulateMedia({reducedMotion:'reduce'});await visit('first-use');
 check(await page.locator('.btn.primary').first().evaluate(el=>getComputedStyle(el).transitionDuration.split(',').every(v=>parseFloat(v)<=0.001)&&getComputedStyle(el).animationDuration.split(',').every(v=>parseFloat(v)<=0.001)),'Reduced motion removes button animation and transition movement');
 await page.emulateMedia({reducedMotion:'no-preference'});
 const scaleFailures=[];
 for(const width of [360,412]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  for(const route of ['first-use','collection','albums','album','player','review','playlists','settings']){
   await visit(route);
   const result=await page.evaluate(()=>{const screen=document.querySelector('#screen-content'),clipped=[...document.querySelectorAll('h1,h2,label:not(.sr-only),.btn,.nav-label')].filter(el=>{const s=getComputedStyle(el);return el.getClientRects().length&&s.overflow==='hidden'&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)}).map(el=>el.textContent.trim().slice(0,60));const overflow=document.documentElement.scrollWidth>innerWidth+1||screen.scrollWidth>screen.clientWidth+1;const offenders=overflow?[...screen.querySelectorAll('*')].map(el=>({el,r:el.getBoundingClientRect()})).filter(({el,r})=>r.width>0&&(r.right>innerWidth+1||r.left< -1)).slice(0,10).map(({el,r})=>({tag:el.tagName,cls:el.className,text:el.textContent.trim().slice(0,60),x:r.x,right:r.right,width:r.width})):[];return {overflow,clipped,offenders}});
   if(result.overflow||result.clipped.length)scaleFailures.push({width,route,...result});
  }
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 }
 if(scaleFailures.length)console.log(JSON.stringify(scaleFailures,null,2));
 check(scaleFailures.length===0,'Key interfaces remain readable at 200% text size on 360- and 412-pixel screens');
 check(errors.length===0,'No JavaScript runtime errors');
 const evidence=path.resolve(__dirname,'../../output/android/test-evidence/release-'+(process.env.ZICMU_TEST_RELEASE||'1.7.0')+'-ui'+(process.argv.includes('--fallback')?'-fallback':'')+'.json');
 fs.mkdirSync(path.dirname(evidence),{recursive:true});fs.writeFileSync(evidence,JSON.stringify({checks,errors,fixture:'10,000 simulated local tracks and a mocked native bridge; no live recognition request',viewports:[360,412],textScalePercent:200,routes,layoutFailures:failures,textScaleFailures:scaleFailures},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
