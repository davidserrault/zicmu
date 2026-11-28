from device import run,root
import subprocess,json,time,shlex
run('shell','am','force-stop','com.zicmu.app')
data=json.loads(run('shell','run-as','com.zicmu.app','cat','files/library.json'))
track=next(t for t in data['tracks'] if t['name'].startswith('01'))
response=json.loads((root/'.tooling/testing/public-acoustid-response.json').read_text())
ranked=json.loads((root/'.tooling/testing/public-acoustid-response.json.ranked.json').read_text())
data['cache'][str(track['id'])]={'status':'identified','revision':track['revision'],'createdAt':int(time.time()*1000),'candidates':ranked,'rawResponse':response}
data['ui']['accepted'].pop(str(track['id']),None)
command="run-as com.zicmu.app sh -c 'cat > files/library.json'"
subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','shell',command],input=json.dumps(data).encode(),check=True)
run('shell','am','start','-n','com.zicmu.app/.MainActivity')
print('Injected a clearly labeled cached-response test fixture; no fixture is compiled into the APK')
