// Regression checks for the bottom-anchored player and the simplified album heading.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.ZICMU_TEST_BROWSER});
  const context=await browser.newContext(),assets=path.resolve(__dirname,'../app/src/main/assets'),checks=[],layouts=[],errors=[];
  const check=(v,m)=>{if(!v)throw Error(m);checks.push(m);console.log('PASS '+m)};
  await context.route('https://app.local/**',route=>{const name=new URL(route.request().url()).pathname.slice(1)||'index.html';return route.fulfill({path:path.join(assets,name),contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':name.endsWith('.ttf')?'font/ttf':'text/html'});});
  await context.addInitScript(()=>{
    const track={id:1,key:'local-file:one',name:'Original.wav',duration:180,available:true,members:[{source:'s',path:'Music'}]};
    window.fixture={sources:[{id:'s',name:'Music',status:'ready'}],accepted:{1:{title:'A track title',artist:'An artist',album:'An album',trackNumber:1}},likes:[],dislikes:[],playlists:[],cache:{},previousMetadata:{},sorts:{},lookupEnabled:false,session:{currentTrackId:1,queue:[{trackId:1,id:'q'}],queueLength:1,index:0,position:24,playing:false,repeat:'off',queueRevision:1},collectionRevision:1,metadataRevision:1};
    window.AndroidPlayer={getState:()=>JSON.stringify({tracks:[track],folders:[],model:fixture}),getSession:()=>JSON.stringify(fixture.session),getQueue:()=>JSON.stringify(fixture.session),saveUI:()=>{},command:()=>{}};
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto('https://app.local/index.html');await page.waitForFunction(()=>uiSearchReady);
  for(const viewport of [{width:360,height:640},{width:412,height:900},{width:412,height:720},{width:640,height:360}]){
    await page.setViewportSize(viewport);
    for(const scale of [100,200]){
      await page.evaluate(scale=>{document.documentElement.style.fontSize=(16*scale/100)+'px';model.accepted[1].title='A long track title repeated to test wrapping and accessibility '.repeat(4);model.accepted[1].artist='Artist with a long name '.repeat(3);model.accepted[1].album='Album with a long name '.repeat(3);go('player');},scale);
      await page.evaluate(()=>document.fonts.ready);
      const result=await page.evaluate(()=>{
        const root=document.querySelector('#screen-content'),overview=document.querySelector('.player-overview'),controls=document.querySelector('.player-controls'),box=controls.getBoundingClientRect(),frame=root.getBoundingClientRect(),queue=document.querySelector('.player-queue').getBoundingClientRect();
        const controlsInside=[...controls.querySelectorAll('button,input')].every(el=>{const r=el.getBoundingClientRect();return r.top>=frame.top-1&&r.bottom<=frame.bottom+1&&r.left>=0&&r.right<=innerWidth;});
        const before=box.y;overview.scrollTop=overview.scrollHeight;root.scrollTop=root.scrollHeight;
        return {controlsInside,bottomGap:frame.bottom-queue.bottom,outerScroll:root.scrollTop,stationary:Math.abs(controls.getBoundingClientRect().y-before)<1,scrollableIdentity:overview.scrollHeight>overview.clientHeight,fontSize:getComputedStyle(document.querySelector('.player-name')).fontSize,fontWeight:getComputedStyle(document.querySelector('.player-name')).fontWeight,overflow:root.scrollWidth>root.clientWidth+1,overviewHeight:overview.clientHeight,controlsTop:box.top,frameBottom:frame.bottom};
      });
      layouts.push({viewport,scale,...result});
      check(result.controlsInside&&result.bottomGap>=0&&result.bottomGap<=20,`Seek, playback and Queue stay visible at ${viewport.width}×${viewport.height}, ${scale}% text`);
      check(result.stationary&&result.outerScroll===0,`Scrolling long metadata keeps controls in place at ${viewport.width}×${viewport.height}, ${scale}% text`);
      check(!result.overflow&&result.fontSize===(22*scale/100)+'px'&&Number(result.fontWeight)>=700,'Track title stays smaller and bold without horizontal overflow');
    }
  }
  await page.setViewportSize({width:412,height:900});await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size');go('album',{id:albumGroups()[0].id});});
  check(await page.locator('#app-header h1').innerText()==='Album'&&await page.locator('#app-header p').count()===0,'Album header contains the page title without duplicated album or artist');
  check(await page.locator('.album-summary h2').count()===1&&await page.locator('.album-summary p').count()===1,'Album identity remains available once below the artwork');
  check(errors.length===0,'No JavaScript runtime errors');
  fs.writeFileSync(path.resolve(__dirname,'../../output/android/test-evidence/release-'+(process.env.ZICMU_TEST_RELEASE||'1.7.1')+'-layout.json'),JSON.stringify({checks,layouts,errors},null,2)+'\n');
  await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
