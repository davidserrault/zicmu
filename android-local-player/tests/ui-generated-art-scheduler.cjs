// Stress the real artwork rasterizer while PNG encoding is deliberately slow.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.ZICMU_TEST_BROWSER});
  const page=await browser.newPage(),checks=[];const check=(v,m)=>{if(!v)throw Error(m);checks.push(m);console.log('PASS '+m)};
  await page.setContent('<!doctype html><meta charset="utf-8"><p>Artwork scheduling test</p>');
  await page.addScriptTag({path:path.resolve(__dirname,'../ui-template/zicmu-covers.js')});
  await page.addScriptTag({path:path.resolve(__dirname,'../tools/ui-generated-art.js')});
  const report=await page.evaluate(async()=>{
    let generated=0,encoding=0,maxEncoding=0,timerRan=false;
    const generate=ZicmuCovers.generateCover;ZicmuCovers.generateCover=args=>{generated++;return generate(args)};
    const encode=HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob=function(callback,...args){encoding++;maxEncoding=Math.max(maxEncoding,encoding);encode.call(this,blob=>setTimeout(()=>{encoding--;callback(blob)},20),...args)};
    const first=zicmuGeneratedCoverUrl('queue-stress:0',64),jobs=[first];
    for(let i=1;i<100;i++)jobs.push(zicmuGeneratedCoverUrl('queue-stress:'+i,64));
    const duplicate=zicmuGeneratedCoverUrl('queue-stress:0',64),deduplicated=first===duplicate;
    setTimeout(()=>{timerRan=true},0);
    const results=await Promise.all(jobs);
    const pendingAfter= zicmuGeneratedCoverJobs.size,cacheSize=zicmuGeneratedCoverCache.size;
    // Exercise cleanup and retry after a real generator failure.
    ZicmuCovers.generateCover=()=>{throw Error('Deliberate generation failure')};
    let failed=false;try{await zicmuGeneratedCoverUrl('retry-cover',64)}catch{failed=true}
    await new Promise(resolve=>setTimeout(resolve,0));
    ZicmuCovers.generateCover=generate;
    const retry=await zicmuGeneratedCoverUrl('retry-cover',64);
    return {generated,maxEncoding,deduplicated,timerRan,validPngs:results.every(url=>url.startsWith('data:image/png;base64,')),cacheSize,pendingAfter,failed,retry:retry.startsWith('data:image/png;base64,')};
  });
  check(report.deduplicated&&report.generated===100,'A burst exceeding the LRU capacity generates each requested file only once');
  check(report.maxEncoding===2,'At most two real PNG encodes overlap during a 100-cover burst');
  check(report.timerRan,'Artwork work yields to the browser event loop');
  check(report.validPngs,'All queued jobs finish as valid PNG data URLs');
  check(report.cacheSize===64,'Only 64 completed cover images remain cached');
  check(report.pendingAfter===0,'Completed jobs release the pending job registry');
  check(report.failed&&report.retry,'A failed generation can be retried successfully');
  const visibility=await page.evaluate(async()=>{
    let generated=0,maxQueued=0;const generate=ZicmuCovers.generateCover;
    ZicmuCovers.generateCover=args=>{generated++;return generate(args)};
    const waits=[];
    for(let i=0;i<1000;i++){
      const image=document.createElement('img');image.style.cssText='position:fixed;top:0;left:0;width:32px;height:32px';
      image.dataset.generatedCoverKey='scroll-cover:'+i;image.dataset.generatedCoverSize='64';image.dataset.generatedCoverPending='true';image.dataset.coverKind='generated';document.body.append(image);
      waits.push(zicmuLoadCoverImage(image));maxQueued=Math.max(maxQueued,zicmuGeneratedCoverQueue.length);image.remove();
    }
    hydrateArtwork();await Promise.all(waits);
    const obsoleteGenerated=generated,queuedAfter=zicmuGeneratedCoverQueue.length;
    const image=document.createElement('img');image.style.cssText='position:fixed;top:0;left:0;width:32px;height:32px';
    image.dataset.generatedCoverKey='returning-cover';image.dataset.generatedCoverSize='64';image.dataset.generatedCoverPending='true';image.dataset.coverKind='generated';document.body.append(image);
    const waiting=zicmuLoadCoverImage(image);image.style.display='none';hydrateArtwork();await waiting;
    const reobserved=image.dataset.generatedCoverPending==='true';image.style.display='block';
    const loaded=new Promise((resolve,reject)=>{image.onload=()=>resolve(true);setTimeout(()=>reject(Error('Returning cover did not load')),3000)});
    hydrateArtwork();await loaded;const returned=image.src.startsWith('data:image/png;base64,');image.remove();
    return {maxQueued,obsoleteGenerated,queuedAfter,reobserved,returned};
  });
  check(visibility.maxQueued<=1&&visibility.queuedAfter===0,'A thousand rapidly detached image requests do not accumulate pending jobs');
  check(visibility.obsoleteGenerated===0,'Obsolete offscreen jobs are discarded before generating SVG or PNG data');
  check(visibility.reobserved&&visibility.returned,'A canceled offscreen image loads normally when it returns to view');
  const output=path.resolve(__dirname,'../../output/android/test-evidence/release-1.7.1-artwork-scheduler.json');
  fs.writeFileSync(output,JSON.stringify({checks,report,visibility},null,2)+'\n');await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
