const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
 const assets=path.resolve(__dirname,'../app/src/main/assets'),out=path.resolve(__dirname,'../../output/zicmu-1.9.2-review'),checks=[],errors=[];fs.mkdirSync(out,{recursive:true});
 const check=(value,text)=>{if(!value)throw Error(text);checks.push(text);console.log('PASS '+text)};
 const browser=await chromium.launch({headless:true,executablePath:process.env.ZICMU_TEST_BROWSER});
 const context=await browser.newContext({viewport:{width:360,height:640},deviceScaleFactor:3});
 await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!=='https://app.local')return route.abort();const name=decodeURIComponent(url.pathname).slice(1)||'index.html',file=path.join(assets,name);if(!file.startsWith(assets+path.sep))return route.abort();return route.fulfill({path:file,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':name.endsWith('.ttf')?'font/ttf':name.endsWith('.webp')?'image/webp':'text/html'});});
 await context.addInitScript({path:path.join(__dirname,'ui-release192-fixture.js')});
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));await page.goto('https://app.local/index.html');await page.waitForFunction(()=>uiSearchReady);await page.evaluate(()=>restoreNavigation18({route:'collection'}));
 check(await page.evaluate(()=>typeof showSort==='undefined'&&typeof showFilters==='undefined'&&typeof toolbar==='undefined'),'Sort/filter panel implementations are removed');
 for(const route of ['collection','albums','playlist','folder','search']){
  await page.evaluate(route=>{if(route==='search'){state.query='river';state.searchScope={kind:'collection'};}go(route,route==='playlist'?{id:'morning'}:route==='folder'?{source:'music',path:''}:{});},route);if(route==='search')await page.waitForFunction(()=>!state.searchPending);
  check(await page.locator('[data-action="sort"],[data-action="filters"],[data-action="albums-order"],.album-sort-segments,.chips').count()===0,'No sorting/filter toolbar on '+route);
 }
 check(await page.locator('#search-results>.stack>.count-line+ .button-pair').count()===1,'Search playback actions sit immediately below the count');
 check(await page.locator('#search-results [data-action="toggle-selection"]').count()===1,'Selection remains available through the available-count action');
 check(await page.locator('#search-results .track-row').count()===3,'Standard text query finds all three River tracks');
 const rects=await page.evaluate(()=>{const r=document.querySelector('#search-results .count-line').getBoundingClientRect(),a=document.querySelector('#search-results .button-pair').getBoundingClientRect(),t=document.querySelector('.track-row').getBoundingClientRect(),header=document.querySelector('#app-header').getBoundingClientRect(),q=document.querySelector('#search-input').getBoundingClientRect();return {countBottom:r.bottom,actionsTop:a.top,actionsBottom:a.bottom,trackTop:t.top,headerBottom:header.bottom,queryTop:q.top}});
 check(rects.actionsTop-rects.countBottom<=13&&rects.trackTop-rects.actionsBottom<=13,'Removed toolbar leaves no reserved vertical gap');
 check(rects.queryTop-rects.headerBottom<=6,'Search query starts close below the header');
 await page.locator('.search-available-action').click();check(await page.locator('#selection-actions').count()===1,'Available count still opens the standard multi-selection actions');
 await page.evaluate(()=>{navigationRestored18=false;restoreNavigation18({route:'search',query:'river',searchScope:{kind:'collection'},filters:{liked:true,available:true,sources:['gone']},advanced:{title:'impossible'}})});await page.waitForFunction(()=>!state.searchPending);
 check(await page.locator('.track-row').count()===3,'Old hidden criteria are ignored when restoring navigation');
 check(await page.evaluate(()=>!Object.hasOwn(navigationSnapshot18(),'filters')&&!Object.hasOwn(navigationSnapshot18(),'advanced')),'Navigation no longer stores removed criteria');
 check(await page.evaluate(()=>visibleTracks().map(t=>t.id).join(','))==='10,2,6','Old descending-duration preference cannot change standard ordering');
 await page.evaluate(()=>{state.searchScope={kind:'playlist',id:'morning'};state.query='';go('search')});await page.waitForFunction(()=>!state.searchPending);check(await page.evaluate(()=>visibleTracks().map(t=>t.id).join(','))==='1,2,5,7,9','Playlist search preserves manual playback order');
 await page.evaluate(()=>{state.searchScope={kind:'liked'};state.query='';go('search')});await page.waitForFunction(()=>!state.searchPending);check(await page.evaluate(()=>visibleTracks().length)===3,'Favorites stays a standard search scope');
 await page.evaluate(()=>{state.searchScope={kind:'collection'};state.query='';go('search')});await page.waitForFunction(()=>!state.searchPending);check(await page.evaluate(()=>visibleTracks().length)===11,'Standard collection search preserves Thumbs down exclusion');
 await page.locator('#search-input').fill('no match anywhere');await page.waitForFunction(()=>!state.searchPending);check((await page.locator('#search-results').innerText()).includes('Try another')&&!/filter|sorting/i.test(await page.locator('#search-results').innerText()),'Empty search offers standard query guidance');
 await page.evaluate(()=>{go('albums');state.albumQuery='Morning';requestAlbumSearch(false)});await page.waitForFunction(()=>!state.albumSearching&&uiAlbumSearchMatches?.length===1);check(await page.locator('.album-card').count()===1&&await page.locator('.album-sort-segments').count()===0,'Album text search works without Albums/Artists ordering controls');
 for(const width of [360,412])for(const scale of [1,2]){
  await page.setViewportSize({width,height:800});await page.evaluate(scale=>{document.documentElement.style.fontSize=(16*scale)+'px';state.query='river';state.searchScope={kind:'collection'};go('search')},scale);await page.waitForFunction(()=>!state.searchPending);check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Search fits '+width+'px at '+(scale*100)+'% text');
 }
 await page.setViewportSize({width:360,height:640});await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 const captures=[['01-now-playing','player'],['02-collection','collection'],['03-albums','albums'],['04-track-search','search'],['05-playlists','playlists'],['06-album-search','albums']];
 for(const [name,route] of captures){await page.evaluate(({name,route})=>{state.selecting=false;state.selected.clear();state.query=route==='search'?'river':'';state.searchScope={kind:'collection'};state.albumQuery=name==='06-album-search'?'Morning':'';uiAlbumSearchKey='';go(route);if(route==='albums')requestAlbumSearch(false)}, {name,route});if(route==='search')await page.waitForFunction(()=>!state.searchPending);if(route==='albums')await page.waitForFunction(()=>!state.albumSearching);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);await page.screenshot({path:path.join(out,name+'.png')});}
 check(errors.length===0,'No JavaScript errors during updated journeys');
 fs.writeFileSync(path.resolve(__dirname,'../../output/android/test-evidence/release-1.9.2-ui.json'),JSON.stringify({checks,errors,geometry:rects,captures:captures.map(([name])=>name+'.png'),scope:'Bundled production HTML/CSS/JavaScript in isolated Chromium; synthetic offline Android bridge. Not native Android device captures.'},null,2)+'\n');await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
