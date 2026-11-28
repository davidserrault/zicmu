from device import run,root,out
import subprocess,os,json,hashlib,shlex,shutil
node=os.environ.get('DSE_TEST_NODE') or shutil.which('node')
if not node:raise RuntimeError('Set DSE_TEST_NODE to a Node.js executable with Playwright available')
env=os.environ.copy()
def test(mode):subprocess.run([node,str(root/'tests/offline.cjs'),mode],env=env,check=True)
original='/sdcard/Music/DSETest/Ambient/03 - Local Test.wav';temporary='/sdcard/Music/OutsideDSE/03 - Local Test.wav'
moved=False
try:
 run('shell','cmd','connectivity','airplane-mode','enable');run('shell','svc','wifi','disable');test('start')
 run('shell',shlex.join(['mv',original,temporary]));moved=True;test('missing');run('shell',shlex.join(['mv',temporary,original]));moved=False;test('restore')
 hashes={}
 for f in (root/'tests/fixtures').iterdir():
  if f.suffix.lower() not in ['.wav','.mp3','.flac','.ogg','.m4a']:continue
  local=hashlib.sha256(f.read_bytes()).hexdigest();remote='/sdcard/Music/DSETest/'+('Ambient/' if f.name.startswith(('01','03')) else '')+f.name
  actual=run('shell',shlex.join(['sha256sum',remote])).split()[0];assert actual==local,f.name;hashes[f.name]=actual
 (out/'original-file-integrity.json').write_text(json.dumps(hashes,indent=2));print('PASS All seven original audio files byte-for-byte unchanged')
finally:
 if moved:run('shell',shlex.join(['mv',temporary,original]))
 run('shell','cmd','connectivity','airplane-mode','disable');run('shell','svc','wifi','enable')
