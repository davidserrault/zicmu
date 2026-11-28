"""Build/validate a signed AAB from the existing custom Android toolchain."""
from pathlib import Path
import hashlib,json,os,subprocess,zipfile,shutil

def digest(path):
    value=hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):value.update(block)
    return value.hexdigest()

def ensure_bundle_tools(root):
    info=json.loads((root/'tools/bundle-tools.json').read_text());tool=root/'.tooling'
    def get(url,path,expected):
        if path.exists() and digest(path)==expected:return
        temporary=Path(str(path)+'.part')
        subprocess.run(['curl','-fL','--retry','3','--silent','--show-error',url,'-o',str(temporary)],check=True)
        if digest(temporary)!=expected:raise RuntimeError('Tool checksum mismatch: '+path.name)
        temporary.replace(path)
    bundle=tool/('bundletool-'+info['bundletoolVersion']+'.jar')
    get('https://github.com/google/bundletool/releases/download/'+info['bundletoolVersion']+'/bundletool-all-'+info['bundletoolVersion']+'.jar',bundle,info['bundletoolSha256'])
    jar=tool/'aapt2-maven.jar';get(info['aapt2Url'],jar,info['aapt2JarSha256'])
    aapt=tool/'aapt2-bundle'
    with zipfile.ZipFile(jar) as z:aapt.write_bytes(z.read(next(n for n in z.namelist() if n.endswith('aapt2'))))
    aapt.chmod(0o755);return bundle,aapt

def build_bundle(root,cfg,signing):
    jdk=Path(cfg['jdk']);bt=Path(cfg['buildtools']);build=root/'build';output=root.parent/'output/android'
    bundle,aapt=ensure_bundle_tools(root)
    def run(*args):subprocess.run(list(map(str,args)),check=True)
    resources=build/'bundle-resources.zip';proto=build/'proto.apk'
    run(aapt,'compile','--dir',root/'app/src/main/res','-o',resources)
    run(aapt,'link','--proto-format','-o',proto,'-I',Path(cfg['sdk'])/'platforms/android-37/android.jar','--manifest',build/'AndroidManifest.xml','--stable-ids',build/'resource-ids.txt','--java',build/'bundle-gen','-A',root/'app/src/main/assets',resources)
    # Keep native R references compiled into DEX identical to the protobuf module.
    import re
    def constants(path):
        return sorted(re.findall(r'public static final int (\w+)=([^;]+);',path.read_text()))
    if constants(build/'gen/com/zicmu/app/R.java')!=constants(build/'bundle-gen/com/zicmu/app/R.java'):
        raise RuntimeError('Bundle resource IDs do not match compiled code')
    module=build/'base-module.zip'
    with zipfile.ZipFile(proto) as source,zipfile.ZipFile(module,'w',zipfile.ZIP_DEFLATED) as target:
        for name in source.namelist():
            if name=='AndroidManifest.xml':target.writestr('manifest/AndroidManifest.xml',source.read(name))
            elif name=='resources.pb' or name.startswith(('res/','assets/')):target.writestr(name,source.read(name))
        for path in (build/'dex').glob('*.dex'):target.write(path,'dex/'+path.name)
        for path in (build/'lib/arm64-v8a').glob('*.so'):target.write(path,'lib/arm64-v8a/'+path.name)
    config=build/'BundleConfig.json';config.write_text(json.dumps({'optimizations':{'uncompressNativeLibraries':{'enabled':True,'alignment':'PAGE_ALIGNMENT_16K'}}},indent=2))
    unsigned=build/'unsigned.aab';unsigned.unlink(missing_ok=True)
    run(jdk/'bin/java','-jar',bundle,'build-bundle','--modules='+str(module),'--output='+str(unsigned),'--config='+str(config),'--metadata-file=com.android.tools.build.obfuscation/proguard.map:'+str(build/'mapping/mapping.txt'))
    aab=output/'Zicmu-1.9.3.aab';shutil.copy2(unsigned,aab);upload=signing['upload']
    run(jdk/'bin/jarsigner','-keystore',upload['keystore'],'-storepass:file',upload['password'],'-sigalg','SHA256withRSA','-digestalg','SHA-256',aab,upload['alias'])
    run(jdk/'bin/jarsigner','-verify','-strict','-keystore',upload['keystore'],'-storepass:file',upload['password'],aab)
    run(jdk/'bin/java','-jar',bundle,'validate','--bundle='+str(aab))
    apks=build/'bundle-universal.apks';apks.unlink(missing_ok=True);key=signing['app-signing']
    run(jdk/'bin/java','-jar',bundle,'build-apks','--bundle='+str(aab),'--output='+str(apks),'--mode=universal','--ks='+str(key['keystore']),'--ks-pass=file:'+str(key['password']),'--ks-key-alias='+key['alias'])
    universal=build/'bundle-universal.apk'
    with zipfile.ZipFile(apks) as z:universal.write_bytes(z.read('universal.apk'))
    run(jdk/'bin/java','-jar',bt/'lib/apksigner.jar','verify','--verbose',universal)
    run(bt/'zipalign','-c','-P','16','4',universal)
    print('AAB:',aab,flush=True);print('AAB SHA256:',digest(aab),flush=True)
    return aab
