from device import run,root,out,tap
from pathlib import Path
import subprocess,os,time,json,shutil
runtime=Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/node'
node=Path(os.environ.get('ZICMU_TEST_NODE',shutil.which('node') or str(runtime/'bin/node')))
env=dict(os.environ,NODE_PATH=os.environ.get('NODE_PATH',str(runtime/'node_modules')))
def mode(name):subprocess.run([str(node),str(root/'tests/split-transfer.cjs'),name],env=env,check=True)
def choose(action,name,confirm=False):
 mode(action);time.sleep(.3);tap(name);time.sleep(.4)
 if confirm:tap('IMPORT');time.sleep(.3)
def remove_test_images():
 files=run('shell','run-as','com.zicmu.app','ls','files/covers').splitlines()
 for name in files:
  if name.endswith('.jpg'):run('shell','run-as','com.zicmu.app','rm','files/covers/'+name)
results={}
run('push',root/'.tooling/testing/split-transfer/metadata-v2.json','/sdcard/Download/metadata-v2.json');run('push',root/'.tooling/testing/split-transfer/artwork.zip','/sdcard/Download/artwork.zip')
mode('clear');remove_test_images();choose('import-metadata','metadata-v2.json',True);mode('missing');choose('import-artwork','artwork.zip');mode('restored');results['jsonFirst']=True
mode('clear');remove_test_images();choose('import-artwork','artwork.zip');choose('import-metadata','metadata-v2.json',True);mode('restored');results['artworkFirst']=True
choose('import-metadata','plain.json',True);mode('plain');results['textImportPreservesArtwork']=True
choose('import-artwork','invalid.zip');mode('invalid');results['traversalRejectedWithoutChanges']=True
choose('import-artwork','invalid-image.zip');mode('invalid');results['invalidJpegRejectedWithoutChanges']=True
with (out/'split-transfer-settings.png').open('wb') as f:subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','exec-out','screencap','-p'],stdout=f,check=True)
(out/'split-device-results.json').write_text(json.dumps(results,indent=2));print('PASS All separate-file Android restore journeys completed',flush=True)
