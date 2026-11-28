// Android-only fault test. Uses the existing disposable emulator and real native playback.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),adb=path.join(root,'.tooling/sdk/platform-tools/adb'),pkg='com.zicmu.app';
const run=(...args)=>execFileSync(adb,['-s','emulator-5554',...args],{encoding:'utf8',timeout:15000,maxBuffer:4*1024*1024});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
  const checks=[],errors=[];let browser,page;
  const check=(value,message)=>{if(!value)throw Error(message);checks.push(message);console.log('PASS '+message)};
  async function reconnect(){
    const deadline=Date.now()+20000;
    while(Date.now()<deadline){
      try{browser=await chromium.connectOverCDP('http://127.0.0.1:9222',{timeout:1500});page=browser.contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('app.local'));if(!page){await browser.close();throw Error('No local view yet')};await page.waitForFunction(()=>typeof uiSearchReady!=='undefined'&&uiSearchReady,{},{timeout:2000});return;}
      catch(error){await delay(200);}
    }
    throw Error('Replacement WebView did not become ready');
  }
  async function crash(){const cdp=await page.context().newCDPSession(page);await Promise.race([cdp.send('Page.crash').catch(()=>{}),delay(1200)]);try{await browser.close()}catch{};}
  const pid=run('shell','pidof',pkg).trim();check(!!pid,'The controlled application process is running');await reconnect();
  const track=await page.evaluate(()=>activeTracks().filter(available).sort((a,b)=>(b.duration||0)-(a.duration||0))[0]);check(!!track,'A real available local audio fixture exists');
  await page.evaluate(id=>{nativeCommand('start',{ids:[id],startId:id,shuffle:false,originLabel:'WebView recovery verification'});go('albums');},track.id);
  await page.waitForFunction(()=>model.session?.playing&&JSON.parse(AndroidPlayer.getNavigation()).route==='albums');
  const before=await page.evaluate(()=>({track:model.session.currentTrackId,position:model.session.position,queue:model.session.queueRevision}));
  await crash();await reconnect();
  check(run('shell','pidof',pkg).trim()===pid,'A renderer crash preserves the native Android application process');
  await page.waitForFunction(()=>model.session?.playing&&state.route==='albums');
  check(await page.evaluate(id=>model.session.currentTrackId===id,track.id),'Real native audio continues on the same file after renderer replacement');
  check(await page.evaluate(()=>state.route==='albums'),'The new interface restores the saved navigation destination');
  check(await page.evaluate(()=>model.session.queueRevision)===before.queue,'Restoring the interface does not replay queue construction');
  check(await page.evaluate(()=>document.fonts.check('400 16px Archivo')),'The replacement WebView loads bundled interface fonts');
  check(await page.evaluate(()=>JSON.parse(AndroidPlayer.getNavigation()).route==='albums'),'Navigation snapshots remain available after replacement');
  await crash();await reconnect();await page.waitForFunction(()=>model.session?.playing);
  check(run('shell','pidof',pkg).trim()===pid,'A second renderer crash recovers without terminating audio or the host');
  await crash();await delay(400);
  check(run('shell','pidof',pkg).trim()===pid,'Repeated renderer crashes retain the native process');
  let xml='';for(let attempt=0;attempt<2;attempt++){try{run('shell','uiautomator','dump','/sdcard/zicmu-recovery-window.xml');xml=run('shell','cat','/sdcard/zicmu-recovery-window.xml');if(xml.includes('Reload interface'))break;}catch{}await delay(250)}
  check(xml.includes('Reload interface'),'The automatic retry budget falls back to a native Reload interface panel');
  const button=xml.match(/<node[^>]*text="Reload interface"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);check(!!button,'The native recovery action remains accessible without a renderer');
  run('shell','input','tap',String(Math.round((+button[1]+ +button[3])/2)),String(Math.round((+button[2]+ +button[4])/2)));await reconnect();
  await page.waitForFunction(()=>model.session?.playing&&state.route==='albums');check(true,'Manual reload restores the interface while keeping native playback and navigation');
  run('shell','input','keyevent','3');await delay(250);await crash();
  check(run('shell','pidof',pkg).trim()===pid,'A renderer crash while the activity is hidden preserves the native host');
  run('shell','am','start','-f','0x00020000','-n',pkg+'/.MainActivity');await reconnect();await page.waitForFunction(()=>model.session?.playing&&state.route==='albums');
  check(true,'A pending background recovery rebuilds the interface on return');
  await page.evaluate(()=>nativeCommand('pause'));await page.waitForFunction(()=>!model.session.playing);await page.evaluate(()=>go('collection'));
  const version=process.env.ZICMU_TEST_RELEASE||'1.8.0',file=path.resolve(root,'../output/android/test-evidence/release-'+version+'-webview-recovery.json');
  fs.writeFileSync(file,JSON.stringify({checks,errors,fixture:'Disposable Android17/API37 emulator; existing genuine local audio; deliberate DevTools renderer crashes; no live identification request.',nativeProcessPreserved:pid},null,2)+'\n');await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
