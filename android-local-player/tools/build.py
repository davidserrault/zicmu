from pathlib import Path
import os,subprocess,json,shutil,zipfile,sys,concurrent.futures,hashlib,secrets
root=Path(__file__).resolve().parents[1];cfg=json.loads((root/'.tooling/config.json').read_text());jdk=Path(cfg['jdk']);sdk=Path(cfg['sdk']);bt=Path(cfg['buildtools']);ndk=Path(cfg['ndk']);build=root/'build';build.mkdir(exist_ok=True);debug='--debug' in sys.argv
acoustid_client_key=os.environ.get('ZICMU_ACOUSTID_CLIENT_KEY',cfg.get('acoustid_client_key','')).strip()
if not acoustid_client_key and not debug:raise SystemExit('Set ZICMU_ACOUSTID_CLIENT_KEY or acoustid_client_key in the ignored .tooling/config.json before building a release.')
if not acoustid_client_key:print('No AcoustID client key configured; online identification is unavailable in this development build.',flush=True)
os.environ['JAVA_HOME']=str(jdk);os.environ['PATH']=str(jdk/'bin')+os.pathsep+os.environ['PATH']
def run(args,**kw):subprocess.run([str(a) for a in args],check=True,**kw)
run([sys.executable,root/'tools/prepare_logo_resources.py'])
run([sys.executable,root/'tools/prepare_ui.py'])
vendor=root/'vendor/chromaprint'
if not vendor.exists():vendor.parent.mkdir(exist_ok=True);shutil.copytree(root/'.tooling/chromaprint',vendor)
native=build/'native';native.mkdir(exist_ok=True);(native/'config.h').write_text('#define USE_KISSFFT 1\n#define HAVE_ROUND 1\n#define HAVE_LRINTF 1\n')
tool=ndk/'toolchains/llvm/prebuilt/darwin-x86_64/bin';cpp=tool/'clang++';cc=tool/'clang';src=vendor/'src';kiss=src/'3rdparty/kissfft';libs=build/'lib/arm64-v8a';libs.mkdir(parents=True,exist_ok=True)
sources=['audio_processor.cpp','chroma.cpp','chroma_resampler.cpp','chroma_filter.cpp','spectrum.cpp','fft.cpp','fingerprinter.cpp','image_builder.cpp','simhash.cpp','silence_remover.cpp','fingerprint_calculator.cpp','fingerprint_compressor.cpp','fingerprint_decompressor.cpp','fingerprinter_configuration.cpp','fingerprint_matcher.cpp','utils/base64.cpp','avresample/resample2.c','fft_lib_kissfft.cpp','chromaprint.cpp','3rdparty/kissfft/kiss_fft.c','3rdparty/kissfft/tools/kiss_fftr.c']
includes=['-I'+str(src),'-I'+str(native),'-I'+str(kiss),'-I'+str(kiss/'tools')]
def compile_one(name):
 source=src/name;obj=native/(name.replace('/','_')+'.o');compiler=cc if source.suffix=='.c' else cpp
 if not obj.exists() or source.stat().st_mtime>obj.stat().st_mtime:run([compiler,'--target=aarch64-linux-android33','-c',source,'-o',obj,'-O2','-fPIC','-fvisibility=hidden','-DCHROMAPRINT_API_EXPORTS','-DHAVE_CONFIG_H',*includes,*([] if source.suffix=='.c' else ['-std=c++11'])],stdout=subprocess.DEVNULL)
 return obj
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:objects=list(pool.map(compile_one,sources))
run([cpp,'--target=aarch64-linux-android33','-shared','-Wl,-soname,libchromaprint.so','-Wl,-z,max-page-size=16384','-static-libstdc++',*objects,'-o',libs/'libchromaprint.so'])
run([cpp,'--target=aarch64-linux-android33','-std=c++11','-shared','-fPIC','-O2','-Wl,-z,max-page-size=16384','-static-libstdc++',*includes,root/'app/src/main/jni/fingerprint.cpp','-L'+str(libs),'-lchromaprint','-o',libs/'libdsefingerprint.so'])
for p in libs.glob('*.so'):run([tool/'llvm-strip','--strip-unneeded',p])
print('ARM64 fingerprint libraries built with 16 KB alignment',flush=True)
compiled=build/'resources.zip';run([bt/'aapt2','compile','--dir',root/'app/src/main/res','-o',compiled])
manifest=(root/'app/src/main/AndroidManifest.xml').read_text().replace('android:debuggable="false"','android:debuggable="'+str(debug).lower()+'"');(build/'AndroidManifest.xml').write_text(manifest)
gen=build/'gen';shutil.rmtree(gen,ignore_errors=True);gen.mkdir(exist_ok=True);platform=sdk/'platforms/android-37/android.jar'
run([bt/'aapt2','link','-o',build/'base.apk','-I',platform,'--manifest',build/'AndroidManifest.xml','--java',gen,'--emit-ids',build/'resource-ids.txt','-A',root/'app/src/main/assets',compiled])
config=gen/'com/zicmu/app/BuildConfig.java';config.parent.mkdir(exist_ok=True,parents=True);config.write_text('package com.zicmu.app; public final class BuildConfig { public static final boolean DEBUG='+str(debug).lower()+'; public static final String ACOUSTID_CLIENT_KEY='+json.dumps(acoustid_client_key)+'; }')
classes=build/'classes';shutil.rmtree(classes,ignore_errors=True);classes.mkdir();javafiles=list((root/'app/src/main/java').rglob('*.java'))+list(gen.rglob('*.java'))
run([jdk/'bin/javac','-encoding','UTF-8','-source','17','-target','17','-classpath',platform,'-d',classes,*javafiles])
dex=build/'dex';shutil.rmtree(dex,ignore_errors=True);dex.mkdir()
if debug:
 run([jdk/'bin/java','-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--debug','--min-api','33','--lib',platform,'--output',dex,*classes.rglob('*.class')])
else:
 # Pass a jar so R8 sees the complete program including generated/lambda classes.
 program=build/'program.jar'
 with zipfile.ZipFile(program,'w',zipfile.ZIP_DEFLATED) as jar:
  for path in classes.rglob('*.class'):jar.write(path,path.relative_to(classes))
 mapping=build/'mapping';mapping.mkdir(exist_ok=True)
 reports=mapping/'reports.pro';reports.write_text('\n'.join('-'+flag+' '+chr(34)+str(mapping/name)+chr(34) for flag,name in [('printconfiguration','configuration.txt'),('printusage','usage.txt'),('printseeds','seeds.txt')])+'\n')
 run([jdk/'bin/java','-cp',bt/'lib/d8.jar','com.android.tools.r8.R8','--release','--min-api','33','--lib',platform,'--pg-conf',root/'proguard-rules.pro','--pg-conf',reports,'--pg-map-output',mapping/'mapping.txt','--output',dex,program])
 print('Release DEX optimized, shrunk and obfuscated with R8',flush=True)
un=build/'unsigned.apk';shutil.copy2(build/'base.apk',un)
with zipfile.ZipFile(un,'a') as z:
 for p in dex.glob('*.dex'):z.write(p,p.name,compress_type=zipfile.ZIP_DEFLATED)
 for p in libs.glob('*.so'):z.write(p,'lib/arm64-v8a/'+p.name,compress_type=zipfile.ZIP_STORED)
aligned=build/'aligned.apk';run([bt/'zipalign','-P','16','-f','4',un,aligned])
from publication_signing import ensure_signing
signing=ensure_signing(root,jdk);app_key=signing['app-signing']
output=root.parent/'output/android';output.mkdir(exist_ok=True,parents=True);apk=output/('Zicmu-1.9.3-arm64'+('-debug' if debug else '')+'.apk')
run([jdk/'bin/java','-jar',bt/'lib/apksigner.jar','sign','--ks',app_key['keystore'],'--ks-key-alias',app_key['alias'],'--ks-pass','file:'+str(app_key['password']),'--out',apk,aligned])
run([jdk/'bin/java','-jar',bt/'lib/apksigner.jar','verify','--verbose',apk]);run([bt/'zipalign','-c','-P','16','4',apk]);print('APK:',apk,flush=True);print('SHA256:',hashlib.sha256(apk.read_bytes()).hexdigest())

if '--bundle' in sys.argv:
 if debug:raise SystemExit('A publication bundle must be non-debuggable; omit --debug.')
 from build_bundle import build_bundle
 build_bundle(root,cfg,signing)
