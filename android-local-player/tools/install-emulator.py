import bootstrap as b
import xml.etree.ElementTree as E
r=b.tools/'system-images.xml';b.get('https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml',r)
pkgs={p.attrib['path']:p for p in E.parse(r).getroot() if p.tag.split('}')[-1]=='remotePackage'}
keys=[k for k in pkgs if 'android-37' in k and 'arm64-v8a' in k]
print('Available Android 17 emulator images',keys,flush=True)
key=next((k for k in keys if '37.0;google_apis_ps16k;' in k),keys[0] if keys else None)
if not key:raise RuntimeError('Android 17 emulator image unavailable')
b.packages.update(pkgs)
b.install(key,'system-images/android-37/google_apis/arm64-v8a')
b.install('emulator','emulator')
print('Emulator ready',flush=True)
