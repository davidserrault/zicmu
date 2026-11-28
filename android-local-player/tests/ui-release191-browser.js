// Runs on the bundled production screens in a real browser with a synthetic Android bridge.
(async()=>{
 const checks=[],check=(ok,text)=>{if(!ok)throw Error(text);checks.push(text);},settle=()=>new Promise(resolve=>setTimeout(resolve,50));
 try{
  await settle();
  go('playlists');check(document.querySelectorAll('[data-action="create-playlist"]').length===1,'Empty playlists has one Create playlist action');
  model.playlists=[{id:'one',name:'Morning',tracks:[1,2]}];refreshUiPreferences();render();check(document.querySelectorAll('[data-action="create-playlist"]').length===1,'Populated playlists retains its toolbar Create playlist action');
  go('settings');const sections=[...document.querySelectorAll('.settings-screen>section')],section=name=>sections.find(s=>s.querySelector('.section-label')?.textContent===name);
  check(section('IMPORT')?.querySelectorAll('[data-action="import-metadata"],[data-action="import-artwork"]').length===2,'Import section groups JSON and artwork');
  check(section('EXPORT')?.querySelectorAll('[data-action="export-metadata"],[data-action="export-artwork"]').length===2,'Export section groups JSON and artwork');
  check(document.querySelectorAll('[data-action="app-logo"]').length===1,'Settings retains the App logo chooser');
  const sizes=new Set([...document.querySelectorAll('.settings-screen .setting-row small,.settings-screen p.small,.settings-screen p.tiny')].map(n=>getComputedStyle(n).fontSize));check(sizes.size===1,'Settings explanation text uses one font size');
  go('albums');check(albumGroups().length===4,'Browser grouping joins compilation tracks and separates unrelated albums');check(albumGroups().find(a=>a.tracks.some(t=>t.id===1))?.artist==='Various artists','Compilation displays Various artists');
  check(!document.querySelector('.album-list')?.textContent.includes('available'),'Album rows omit available counts');
  const org={assignments:{3:JSON.stringify(['manual','custom'])},labels:{[JSON.stringify(['manual','custom'])]:{title:'Manual',artist:'Custom'}}};model.albumOrganization=org;uiAlbums=null;check(albumForTrack(trackById(3)).title==='Manual','Manual album assignment overrides automatic associations');model.albumOrganization={};uiAlbums=null;
  go('details',{id:1});document.querySelector('[data-action="identify-again"]').click();await settle();
  check(commands191.filter(c=>c.action==='identify').length===1&&commands191.find(c=>c.action==='identify').args.force,'Track identification starts immediately and requests fresh options');
  check(!document.querySelector('[data-action="start-job"]'),'Identification page has no confirmation button');
  const before=commands191.length;render();render();await settle();check(commands191.length===before,'Rerendering identification does not restart work');
  check(!!document.querySelector('[data-action="pause-job"]'),'Automatic start retains Pause control');
  openIdentify([2,3,3]);await settle();const group=commands191.filter(c=>c.action==='identify').at(-1);check(group.args.ids.join(',')==='2,3'&&!group.args.force,'Group identification starts once with unique selected IDs');
  go('collection');const count=commands191.filter(c=>c.action==='identify').length;restoreNavigation18({route:'identify',params:{ids:[2,3]}});await settle();check(commands191.filter(c=>c.action==='identify').length===count,'Restoring the page does not replay an identification');
  check(uiErrors191.length===0,'No JavaScript errors in tested journeys');
  model.playlists=[];fixture191.playlists=[];refreshUiPreferences();go('playlists');
  const result=document.createElement('pre');result.id='test-results';result.style.cssText='position:fixed;right:8px;top:8px;width:440px;max-height:94vh;overflow:auto;background:white;color:#111;z-index:9999;padding:16px;white-space:pre-wrap;border:2px solid green;font:14px/1.5 monospace';result.textContent=checks.length+' CHECKS PASSED\n'+checks.map(c=>'PASS '+c).join('\n');document.body.append(result);document.title='Zicmu 1.9.1: '+checks.length+' checks passed';
 }catch(error){document.title='Zicmu 1.9.1: TEST FAILED';const result=document.createElement('pre');result.id='test-results';result.style.cssText='position:fixed;inset:10px;z-index:9999;background:white;color:red;white-space:pre-wrap';result.textContent='FAILED '+error.stack+'\n'+checks.join('\n');document.body.append(result);}
})();
