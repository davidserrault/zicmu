from device import run,root,out,xml,tap
import json,time,shlex,subprocess,sys
results=[]
def text():return ' '.join(n.attrib.get('text','')+' '+n.attrib.get('content-desc','') for n in xml().iter('node'))
def wait(value):
 for _ in range(20):
  if value in text():return
  time.sleep(.5)
 raise AssertionError('Missing production state: '+value)
def passed(value):results.append(value);print('PASS '+value,flush=True)
if '--recovery' in sys.argv:
 tap('Retour');wait('Collection')
else:
 tap('Options');tap('Identifier ce fichier');wait('Activer et identifier');tap('Activer et identifier');wait('Aucune correspondance');passed('Production APK computes a local fingerprint and receives a live AcoustID no-match result')
 tap('Revenir à ma musique');tap('Retour');wait('Collection');tap('Ajouter 03 - Local Test.wav aux favoris')
original='/sdcard/Music/DSETest/Ambient/03 - Local Test.wav';temporary='/sdcard/Music/OutsideDSE/03 - Local Test.wav';moved=False
try:
 run('shell',shlex.join(['mv',original,temporary]));moved=True;tap('Ouvrir les réglages');tap('Actualiser la collection',True);time.sleep(1);tap('Retour');wait('6 fichiers');tap('Favoris · 1');wait('Fichier absent lors de la dernière actualisation');passed('Unavailable liked file explains the actual missing-file cause')
 tap('Options pour 03 - Local Test.wav');wait('Gérer les dossiers');passed('Unavailable file offers direct folder recovery');tap('Fermer')
 with (out/'19-unavailable-file.png').open('wb') as f:subprocess.run([str(root/'.tooling/sdk/platform-tools/adb'),'-s','emulator-5554','exec-out','screencap','-p'],stdout=f,check=True)
finally:
 if moved:run('shell',shlex.join(['mv',temporary,original]))
tap('Ouvrir les réglages');tap('Actualiser la collection',True);time.sleep(1);tap('Retour');wait('1 fichiers');tap('Tous les fichiers');wait('7 fichiers');passed('Refreshing restored source clears the unavailable state')
(out/'release-extra-results.json').write_text(json.dumps({'passed':results},indent=2))
