import stat, os, platform, urllib.request, pathlib, zipfile, tarfile, xml.etree.ElementTree as ET, json, subprocess
root=pathlib.Path(__file__).resolve().parents[1]; tools=root/'.tooling'; tools.mkdir(exist_ok=True)
def get(url,path):
 if path.exists(): return
 print('Downloading',path.name,flush=True)
 subprocess.run(['curl','-fL','--retry','3','--silent','--show-error',url,'-o',str(path)+'.part'],check=True)
 pathlib.Path(str(path)+'.part').rename(path)
def unzip(src,dest):
 dest.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(src) as z:
  z.extractall(dest)
  for m in z.infolist():
   mode=m.external_attr>>16
   if stat.S_ISLNK(mode):
    target=dest/m.filename; target.unlink(missing_ok=True);target.symlink_to(z.read(m).decode())
   elif mode and (dest/m.filename).exists(): os.chmod(dest/m.filename,mode)
jdk=tools/'jdk'
if not jdk.exists():
 archive=tools/'jdk.tar.gz'; get('https://api.adoptium.net/v3/binary/latest/17/ga/mac/aarch64/jdk/hotspot/normal/eclipse',archive)
 staging=tools/'jdk-extract'; staging.mkdir(exist_ok=True)
 with tarfile.open(archive) as t:t.extractall(staging,filter='data')
 home=next(staging.glob('*/Contents/Home')); home.rename(jdk); archive.unlink()
repo=tools/'repository.xml'; get('https://dl.google.com/android/repository/repository2-3.xml',repo)
tree=ET.parse(repo).getroot()
def tag(e,k):return next((x for x in e if x.tag.split('}')[-1]==k),None)
packages={p.attrib['path']:p for p in tree if p.tag.split('}')[-1]=='remotePackage'}
sdk=tools/'sdk';sdk.mkdir(exist_ok=True)
def install(key,directory):
 dest=sdk/directory
 if dest.exists():return
 p=packages[key]; archive=None
 for a in tag(p,'archives'):
  host=tag(a,'host-os'); arch=tag(a,'host-arch')
  if host is None or host.text=='macosx':
   if arch is None or arch.text in ('aarch64','arm64'):
    archive=tag(a,'complete');break
 if archive is None:raise RuntimeError(key)
 url=tag(archive,'url').text; z=tools/(key.replace(';','-')+'.zip');get(('https://dl.google.com/android/repository/sys-img/google_apis/' if key.startswith('system-images;') else 'https://dl.google.com/android/repository/')+url,z)
 stage=tools/('extract-'+key.replace(';','-'));unzip(z,stage)
 children=list(stage.iterdir()); actual=children[0] if len(children)==1 and children[0].is_dir() else stage
 dest.parent.mkdir(exist_ok=True,parents=True);actual.rename(dest);z.unlink()
 print('Installed',key,flush=True)
install('platforms;android-37' if 'platforms;android-37' in packages else 'platforms;android-37.0','platforms/android-37')
build=next((x for x in ['build-tools;37.0.0','build-tools;36.0.0','build-tools;35.0.0'] if x in packages),None)
install(build,'build-tools/'+build.split(';')[1])
install('platform-tools','platform-tools')
install('ndk;27.2.12479018','ndk/27.2.12479018')
cp=tools/'chromaprint'
if not cp.exists():
 z=tools/'chromaprint.zip';get('https://github.com/acoustid/chromaprint/archive/refs/tags/v1.5.1.zip',z);unzip(z,tools/'chromaprint-extract');next((tools/'chromaprint-extract').iterdir()).rename(cp);z.unlink()
(tools/'config.json').write_text(json.dumps({'sdk':str(sdk),'jdk':str(jdk),'buildtools':str(sdk/'build-tools'/build.split(';')[1]),'ndk':str(sdk/'ndk/27.2.12479018')}))
print('Build tools ready',flush=True)
