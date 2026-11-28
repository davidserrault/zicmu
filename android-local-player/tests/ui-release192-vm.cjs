// Production JavaScript/templates exercised without browser or Android access.
const fs=require('fs'),vm=require('vm'),path=require('path');
const assets=path.resolve(__dirname,'../app/src/main/assets'),checks=[];
const node=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},dataset:{},setAttribute(){},removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:412,height:900,top:0,left:0}},innerHTML:''});
const elements=new Map(),document={documentElement:node(),body:node(),activeElement:null,addEventListener(){},querySelector(selector){if(!elements.has(selector))elements.set(selector,node());return elements.get(selector)},querySelectorAll(){return []},getElementById(id){return this.querySelector('#'+id)}};
const context=vm.createContext({console,document,window:null,MutationObserver:class{observe(){} disconnect(){}},addEventListener(){},location:{hash:''},navigator:{},Intl,TextEncoder,URLSearchParams,setTimeout(){return 1},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>0},crypto:{randomUUID:()=>"test"},localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false,addEventListener(){}})});context.window=context;
vm.runInContext(fs.readFileSync(path.join(__dirname,'ui-release192-fixture.js'),'utf8').replace("window.addEventListener('error',event=>uiErrors191.push(event.message));window.addEventListener('unhandledrejection',event=>uiErrors191.push(String(event.reason)));",''),context);
vm.runInContext(fs.readFileSync(path.join(assets,'routes.js'),'utf8'),context);
let app=fs.readFileSync(path.join(assets,'app.js'),'utf8').replace('initializeUiPerformance();render();','');vm.runInContext(app,context);
function run(code){return vm.runInContext(code,context)}
function check(ok,text){if(!ok)throw Error(text);checks.push(text);console.log('PASS '+text)}
run(`setHeader=()=>{};uiTrackById=new Map(tracks192.map(t=>[t.id,t]));uiSourceById=new Map(model.sources.map(s=>[s.id,s]));uiActiveTracks=tracks192;refreshUiPreferences();mountTrackWindow=()=>{};hydrateArtwork=()=>{};`);
check(run("typeof toolbar==='undefined'&&typeof showFilters==='undefined'&&typeof showSort==='undefined'"),'Sorting and advanced-filter panels have been removed');
check(!/case '(sort|filters|apply-filters|apply-sort)'/.test(app),'Removed action handlers cannot open obsolete panels');
check(!/state\.(advanced|filters)|model\.sorts/.test(app),'Executable UI does not apply hidden criteria or saved sort preferences');
for(const [route,renderer,params] of [['collection','renderCollection',{}],['albums','renderAlbums',{}],['playlist','renderPlaylist',{id:'morning'}],['folder','renderFolder',{source:'music',path:''}],['search','renderSearch',{}]]){
 run(`state.route=${JSON.stringify(route)};state.params=${JSON.stringify(params)};`);const html=run(renderer+'()');check(!/data-action="(sort|filters|albums-order)"|album-sort-segments/.test(html),'Standard '+route+' template has no removed controls');
}
run("state.route='search';state.query='river';state.searchIds=[10,2,6];state.searchPending=false;uiLastSearchKey=JSON.stringify([uiGeneration,state.query,state.searchScope]);searchResultsBeforeNative18();");
const results=elements.get('#search-results').innerHTML;check(/<\/span><\/div><div class="button-pair">/.test(results),'Search playback actions immediately follow the result-count line');check(!results.includes('class="chips"'),'Search results leave no empty toolbar container');
check(run('renderSearch()').includes('id="search-input"'),'Standard track query field remains');check(run('renderAlbums()').includes('id="albums-search"'),'Standard album query field remains');
const tests=[
 [{kind:'collection'},'river','10,2,6','Standard text matches title across the collection'],
 [{kind:'collection'},'RÍVER','10,2,6','Search is case- and accent-insensitive'],
 [{kind:'liked'},'','1,7,2','Favorites remains a standard scope'],
 [{kind:'disliked'},'','12','Thumbs down remains a standard scope'],
 [{kind:'folder',source:'music',path:'Morning Notes'},'','1,3,2,4','Folder scope includes its standard local files'],
 [{kind:'playlist',id:'morning'},'','1,2,5,7,9','Playlist search retains manually arranged order'],
 [{kind:'album',id:'demo'},'','4,1,3,2','Album scope retains track order'],
 [{kind:'collection'},'the daylights morning','1,3,2,4','Standard query combines words across artist and album'],
 [{kind:'collection'},'no possible match','','Unmatched standard query returns an empty result']
];
function request(scope,query){return {scope,query,liked:[1,2,7],disliked:[12],scopeIds:scope.kind==='playlist'?[1,2,5,7,9]:scope.kind==='album'?[4,1,3,2]:null};}
for(const [scope,query,expected,text] of tests){const value=request(scope,query),ids=run(`(()=>{const request=${JSON.stringify(value)},q=ZicmuSearchLogic.context(request),records=tracks192.map(t=>ZicmuSearchLogic.prepare({...t,...accepted192[t.id],path:t.members[0].path}));return ZicmuSearchLogic.order(records.filter(t=>ZicmuSearchLogic.matches(t,q)),request).map(t=>t.id).join(',')})()`);check(ids===expected,text);}
const legacy={...request({kind:'collection'},'river'),sort:'duration-desc',filters:{liked:true,sources:['gone']},advanced:{title:'never'}};check(run(`(()=>{const r=${JSON.stringify(legacy)},q=ZicmuSearchLogic.context(r),items=tracks192.map(t=>ZicmuSearchLogic.prepare({...t,...accepted192[t.id]}));return ZicmuSearchLogic.order(items.filter(t=>ZicmuSearchLogic.matches(t,q)),r).map(t=>t.id).join(',')})()`)==='10,2,6','Legacy filter/sort fields cannot alter standard query results');
check(!run('JSON.stringify(navigationSnapshot18())').includes('advanced')&&!run('JSON.stringify(navigationSnapshot18())').includes('filters'),'Navigation saves only standard search context');
run(`go=(route,params={})=>{state.route=route;state.params=params};navigationRestored18=false;restoreNavigation18({route:'search',query:'river',searchScope:{kind:'collection'},filters:{sources:['gone']},advanced:{title:'never'}});`);check(run("state.query==='river'&&!Object.hasOwn(state,'filters')&&!Object.hasOwn(state,'advanced')"),'Restoring old navigation discards hidden criteria');
run("state.route='playlist';state.params={id:'morning'};");check(run("visibleTracks().map(t=>t.id).join(',')")==='1,2,5,7,9','Normal playlist browsing retains manual order');
// Exercise the actual worker message contract, including stale index generations.
const workerMessages=[],worker=vm.createContext({Intl,console,self:{postMessage:value=>workerMessages.push(value)},importScripts:name=>vm.runInContext(fs.readFileSync(path.join(assets,name),'utf8'),worker)});vm.runInContext(fs.readFileSync(path.join(assets,'search-worker.js'),'utf8'),worker);
const records=run('tracks192.map(t=>({...t,...accepted192[t.id],path:t.members[0].path}))');function send(value){worker.self.onmessage({data:value})}send({kind:'reset',generation:7});send({kind:'upsert',generation:7,records});send({kind:'complete',generation:7});send({...legacy,kind:'search',generation:7,ticket:12});check(workerMessages.at(-1).ids.join(',')==='10,2,6','Worker uses the same simplified standard search');const count=workerMessages.length;send({...legacy,kind:'search',generation:6,ticket:13});check(workerMessages.length===count,'Worker rejects superseded index generations');
const css=fs.readFileSync(path.join(assets,'app.css'),'utf8');check(css.includes('#screen-content:has(.search-screen),#screen-content:has(#albums-results){padding-top:4px}'),'Track and album content starts higher below the header');
const native=fs.readFileSync(path.resolve(__dirname,'../app/src/main/java/com/zicmu/app/MainActivity.java'),'utf8');check(!/"advanced-(title|artist|album|genre)"|"panel-query"/.test(native),'Native Android editor allowlist excludes removed advanced fields');
check(!run('renderPlaylists()').includes('data-action="sort"')&&run('renderAlbum()')!==null,'Playlist and album templates remain callable');
const snapshot={version:'1.9.2',checks,scope:'Production JavaScript/templates and actual search worker in isolated VMs. No browser or native Android execution.'};fs.writeFileSync(path.resolve(__dirname,'../../output/android/test-evidence/release-'+(process.env.ZICMU_TEST_RELEASE||'1.9.2')+'-ui-vm.json'),JSON.stringify(snapshot,null,2)+'\n');
const demo={tracks:records,model:run('fixture192'),query:'river',searchIds:[10,2,6],templates:{search:run('renderSearch()'),results,albums:run('renderAlbums()'),playlists:run('renderPlaylists()')}};fs.mkdirSync(path.resolve(__dirname,'../../output/zicmu-'+(process.env.ZICMU_TEST_RELEASE||'1.9.2')+'-review'),{recursive:true});fs.writeFileSync(path.resolve(__dirname,'../../output/zicmu-'+(process.env.ZICMU_TEST_RELEASE||'1.9.2')+'-review/demo.json'),JSON.stringify(demo,null,2)+'\n');
console.log(checks.length+' simplified-search checks passed');
