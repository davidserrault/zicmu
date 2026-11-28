"""Prepare controlled release1.4 fixtures on emulator-5554, never a physical phone.
Requires the backed-up existing three-WAV library in .tooling/testing/release14/baseline.json.
"""
from pathlib import Path
import json,subprocess,copy
root=Path(__file__).resolve().parents[1];adb=root/'.tooling/sdk/platform-tools/adb';base=root/'.tooling/testing/release14/baseline.json'
def a(*args,**kw):return subprocess.check_output([str(adb),'-s','emulator-5554',*args],**kw)
a('shell','am','force-stop','com.zicmu.app');d=json.loads(base.read_text());assert len(d['tracks'])==3;d['ui']['lookupEnabled']=False;d['ui'].pop('skipDuplicates',None);d['ui']['accepted']['3']=copy.deepcopy(d['ui']['accepted']['2']);d['ui']['accepted']['3']['revision']=next(t['revision'] for t in d['tracks'] if t['id']==3)
t=next(t for t in d['tracks'] if t['id']==1);candidates=[]
for i in range(18):candidates.append({'title':'Full choice track' if i==16 else f'Track {i}','artist':'Groupe personnel','score':1-i*.01,'support':1,'releases':[{'id':f'edition-{i}-{j}','title':'Album personnel' if i==16 and j==23 else f'Album edition {i}-{j}','kind':'release','trackNumber':j+1} for j in range(25)]})
d['cache']['1']={'revision':t['revision'],'createdAt':14001,'status':'identified','candidates':[{**c,'releases':c['releases'][:12]} for c in candidates[:12]]}
a('shell','run-as com.zicmu.app sh -c "cat > files/library.json"',input=json.dumps(d).encode());a('shell','run-as','com.zicmu.app','rm','-f','files/session.json','files/session.json.bak');a('shell','run-as','com.zicmu.app','mkdir','-p','files/match-options');a('shell','run-as com.zicmu.app sh -c "cat > files/match-options/1.json"',input=json.dumps({'revision':t['revision'],'lookupTime':14001,'candidates':candidates}).encode());a('shell','am','start','-n','com.zicmu.app/.MainActivity');print('Controlled emulator fixtures ready')
