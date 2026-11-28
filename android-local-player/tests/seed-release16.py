"""Controlled album/correction fixture for emulator-5554; requires backed-up synthetic three-file library."""
from pathlib import Path
import subprocess,json,copy,time
root=Path(__file__).resolve().parents[1];adb=root/'.tooling/sdk/platform-tools/adb'
def run(*args,**kw):return subprocess.check_output([str(adb),'-s','emulator-5554',*args],**kw)
run('shell','am','force-stop','com.zicmu.app');data=json.loads(run('shell','run-as','com.zicmu.app','cat','files/library.json'));assert len(data['tracks'])==3
old=data['ui']['accepted'];accepted={}
for id,title,album in [(1,'First synthetic song','Sunrise'),(2,'Second synthetic song','Sunrise Deluxe')]:
 value=copy.deepcopy(old.get(str(id),{}));value.update(title=title,artist='Test Artist',album=album,trackNumber=1,stale=False,identified=True,revision=next(t['revision'] for t in data['tracks'] if t['id']==id));value.pop('group',None);accepted[str(id)]=value
ui=data['ui'];ui.update(accepted=accepted,previousMetadata={},likes=[],dislikes=[],lookupEnabled=False);ui.pop('albumOrganization',None)
candidates=[]
for c in range(20):
 candidates.append({'title':'Shared recording' if c<3 else 'Recording '+str(c),'artist':'Test Artist','score':1-c*.01,'releases':[{'title':'Fixture Album' if i<2 else 'Edition '+str(i),'trackNumber':i+1} for i in range(25)]})
revision=next(t['revision'] for t in data['tracks'] if t['id']==1);created=int(time.time()*1000);data['cache']={'1':{'createdAt':created,'revision':revision,'candidates':[dict(c,releases=c['releases'][:12]) for c in candidates[:12]]}}
run('shell','run-as com.zicmu.app sh -c "cat > files/library.json"',input=json.dumps(data).encode());run('shell','run-as','com.zicmu.app','mkdir','-p','files/match-options');run('shell','run-as com.zicmu.app sh -c "cat > files/match-options/1.json"',input=json.dumps({'lookupTime':created,'revision':revision,'candidates':candidates}).encode());run('shell','run-as','com.zicmu.app','rm','-f','files/session.json','files/session.json.bak');run('shell','am','start','-n','com.zicmu.app/.MainActivity');print('Seeded two related albums, one unidentified local track, and full compact correction choices')
