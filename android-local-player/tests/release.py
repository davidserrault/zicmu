from device import run,root,out,xml,tap
import subprocess,time,json,hashlib
apk=root.parent/'output/android/Zicmu-1.1.0-arm64.apk'
def wait_text(text):
 for _ in range(12):
  tree=xml();values=' '.join(n.attrib.get('text','') for n in tree.iter('node'))
  if text in values:return values
  time.sleep(.5)
 raise AssertionError('Release screen missing: '+text)
results={}
print(run('install','--no-incremental','-r',apk));run('shell','am','force-stop','com.zicmu.app');run('shell','am','start','-n','com.zicmu.app/.MainActivity')
wait_text('Collection');values=wait_text('Local Test.wav');assert '7 fichiers' in values,values
print('PASS Signed non-debug build updates the test installation and preserves the indexed collection');results['upgrade']='passed'
probe=subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','shell','run-as','com.zicmu.app','id'],capture_output=True,text=True)
assert probe.returncode!=0 and 'not debuggable' in probe.stderr+probe.stdout,probe
print('PASS Release package refuses debugging access');results['not_debuggable']='passed'
assert run('shell','getprop','ro.build.version.release')=='17';assert run('shell','getconf','PAGE_SIZE')=='16384'
results['android']='17';results['page_size']=16384
# Fresh-install behavior is checked only on this disposable emulator installation.
assert run('shell','pm','clear','com.zicmu.app')=='Success';run('shell','am','start','-n','com.zicmu.app/.MainActivity');values=wait_text('Vos dossiers.');assert 'Local Test.wav' not in values
print('PASS Fresh release starts empty without demo music or automatic folder access');results['fresh_empty']='passed'
with (out/'17-release-first-use.png').open('wb') as f:subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','exec-out','screencap','-p'],stdout=f,check=True)
tap('Ajouter un dossier');time.sleep(1);tap('DSETest');time.sleep(.5);tap('USE THIS FOLDER');time.sleep(.5);tap('ALLOW');values=wait_text('7 fichiers');print('PASS Production APK obtains real Android folder permission and scans seven music files');results['release_folder_scan']='passed'
tap('Collection');wait_text('Local Test.wav');tap('Lire 01 - Local Test.wav');wait_text('À l’écoute');time.sleep(2)
media=run('shell','dumpsys','media_session');assert 'Zicmu' in media and 'state=PLAYING(3)' in media,media[-1500:]
print('PASS Production APK starts real media playback');results['release_playback']='passed'
with (out/'18-release-player.png').open('wb') as f:subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','exec-out','screencap','-p'],stdout=f,check=True)
tap('Pause');results['sha256']=hashlib.sha256(apk.read_bytes()).hexdigest();(out/'release-results.json').write_text(json.dumps(results,indent=2))
