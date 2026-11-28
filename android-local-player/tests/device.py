from pathlib import Path
import subprocess, json, time, wave, math, struct, xml.etree.ElementTree as ET, sys
root=Path(__file__).resolve().parents[1];adb=root/'.tooling/sdk/platform-tools/adb';out=root.parent/'output/android/test-evidence';out.mkdir(exist_ok=True,parents=True)
def run(*args):return subprocess.check_output([str(adb),'-s','emulator-5554',*map(str,args)],text=True).strip()
def xml():
 run('shell','uiautomator','dump','/sdcard/window.xml');return ET.fromstring(run('shell','cat','/sdcard/window.xml'))
def tap(label,contains=False):
 for n in xml().iter('node'):
  if n.attrib.get('text')==label or n.attrib.get('content-desc')==label or (contains and label.lower() in (n.attrib.get('text','')+' '+n.attrib.get('content-desc','')).lower()):
   import re
   a=list(map(int,re.findall(r'\d+',n.attrib['bounds'])));run('shell','input','tap',(a[0]+a[2])//2,(a[1]+a[3])//2);return
 raise RuntimeError('Control not found: '+label)
if __name__=='__main__':
 cmd=sys.argv[1]
 if cmd=='fixtures':
  fixture=root/'tests/fixtures';fixture.mkdir(exist_ok=True);rate=22050
  for filename,freq,seconds in [('01 - Local Test.wav',220,40),('02 - Evening Test.wav',330,12),('03 - Local Test.wav',440,15)]:
   with wave.open(str(fixture/filename),'wb') as f:
    f.setparams((1,2,rate,0,'NONE','not compressed'));buffer=bytearray()
    for i in range(rate*seconds):
     phase=i/rate;beat=1+.25*math.sin(phase*2*math.pi*.7);v=.25*math.sin(2*math.pi*(freq+20*math.sin(phase*.4))*phase)+.1*math.sin(2*math.pi*freq*1.5*phase)
     buffer.extend(struct.pack('<h',int(max(-1,min(1,v*beat))*22000)))
    f.writeframes(buffer)
  run('shell','mkdir','-p','/sdcard/Music/DSETest/Ambient','/sdcard/Music/DSETest/Empty','/sdcard/Music/OutsideDSE')
  run('push',fixture/'01 - Local Test.wav','/sdcard/Music/DSETest/Ambient/')
  run('push',fixture/'02 - Evening Test.wav','/sdcard/Music/DSETest/')
  run('push',fixture/'03 - Local Test.wav','/sdcard/Music/DSETest/Ambient/')
  run('push',fixture/'02 - Evening Test.wav','/sdcard/Music/OutsideDSE/')
  run('shell','settings','put','system','screen_off_timeout','1800000')
  print('Created local synthetic audio fixtures and an excluded neighboring folder')
 elif cmd=='install':
  print(run('install','--no-incremental','-r',root.parent/'output/android/Zicmu-1.9.0-arm64-debug.apk'));print(run('shell','am','start','-n','com.zicmu.app/.MainActivity'))
 elif cmd=='connect':
  pid=''
  for _ in range(40):
   try:
    pid=run('shell','pidof','com.zicmu.app')
    if 'webview_devtools_remote_'+pid in run('shell','cat','/proc/net/unix'): break
   except subprocess.CalledProcessError: pass
   time.sleep(.25)
  print(run('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid));print(pid)
 elif cmd=='xml':
  for n in xml().iter('node'):
   if n.attrib.get('text') or n.attrib.get('content-desc'):print(n.attrib.get('text'),n.attrib.get('content-desc'),n.attrib.get('bounds'))
 elif cmd=='tap':tap(sys.argv[2],len(sys.argv)>3)
 elif cmd=='shot':
  with (out/(sys.argv[2]+'.png')).open('wb') as f:subprocess.run([str(adb),'-s','emulator-5554','exec-out','screencap','-p'],stdout=f,check=True)
