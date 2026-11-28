"""Seed a disposable emulator with simulated records backed by real synthetic audio.
Requires an existing debug installation and the three device.py audio fixtures.
Never targets a physical device. Original files and pre-test library stay backed up.
"""
from pathlib import Path
import json,subprocess,sys,copy
root=Path(__file__).resolve().parents[1];adb=root/'.tooling/sdk/platform-tools/adb';cache=root/'.tooling/testing/performance';cache.mkdir(parents=True,exist_ok=True)
def run(*args,**kw):return subprocess.check_output([str(adb),'-s','emulator-5554',*args],**kw)
count=int(sys.argv[1]);assert count in (5000,10000)
run('shell','am','force-stop','com.zicmu.app')
basefile=cache/'pre-scale.json'
if not basefile.exists():basefile.write_bytes(run('exec-out','run-as','com.zicmu.app','cat','files/library.json'))
d=json.loads(basefile.read_text());original=copy.deepcopy(d['tracks']);assert len(original)==3
art=next(m['artwork'] for m in d['ui']['accepted'].values() if 'artwork' in m)
d['tracks']=[];accepted={}
for i in range(1,count+1):
 t=copy.deepcopy(original[(i-1)%3]);t.update(id=i,key='synthetic-performance:'+str(i),name=f'file-{i:05}.wav',missing=False,readable=True);d['tracks'].append(t)
 accepted[str(i)]={'title':'Rare Native Search Song' if i==count-1 else f'Song {i:05}','artist':'Test Group','group':'Test Group','album':f'Album {(i-1)//10:04}','trackNumber':(i-1)%10+1,'genre':'Rock' if i%2 else 'Jazz','revision':t['revision'],'identified':True,'stale':False,'artwork':art}
d['nextId']=count+1;d['cache']={};d['fingerprints']={};d['identificationStates']={};d.pop('job',None);d.pop('session',None);d['metadataPolicyVersion']=3
d['ui'].update(accepted=accepted,previousMetadata={},likes=list(range(1,1001)),lookupEnabled=False,playlists=[{'id':'performance-playlist','name':'Large test playlist','tracks':list(range(1,count+1)),'createdTime':1,'updatedTime':1,'added':{}}]);d['ui']['identificationPolicyVersion']=2
raw=json.dumps(d,separators=(',',':')).encode();(cache/f'seed-{count}.json').write_bytes(raw)
subprocess.run([str(adb),'-s','emulator-5554','shell','run-as com.zicmu.app sh -c \"cat > files/library.json\"'],input=raw,check=True)
run('shell','run-as','com.zicmu.app','rm','-f','files/session.json','files/session.json.bak')
run('shell','am','start','-n','com.zicmu.app/.MainActivity')
print(json.dumps({'records':count,'indexBytes':len(raw),'simulation':'All indexed records use the three genuine synthetic local WAV test files; this is not a scan of distinct files.'}))
