from device import run,root
import json,subprocess
# This fixture is only injected into the test installation, never into production assets.
run('shell','am','force-stop','com.zicmu.app')
data=json.loads(run('shell','run-as','com.zicmu.app','cat','files/library.json'))
t=next(t for t in data['tracks'] if t['name'].startswith('01'))
candidates=[]
for letter,score in [('A',.96),('B',.92)]:
 candidates.append({'title':'Reviewed test recording '+letter,'artist':'Device test artist','recording':'fixture-recording-'+letter,'acoustid':'fixture-acoustid','score':score,'releases':[{'id':'fixture-release-'+letter,'title':'Test release '+letter,'kind':'release'}]})
data['cache'][str(t['id'])]={'status':'review','candidates':candidates,'revision':t['revision'],'createdAt':1793480000000}
temp=root/'tests/review-state.json';temp.write_text(json.dumps(data));run('push',temp,'/data/local/tmp/dse-review-state.json')
subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','shell',"run-as com.zicmu.app sh -c 'cat > files/library.json'"],input=json.dumps(data).encode(),check=True)
run('shell','am','start','-n','com.zicmu.app/.MainActivity')
print('Injected test-only cached response to verify explicit metadata review and acceptance')
