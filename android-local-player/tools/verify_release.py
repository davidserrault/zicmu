"""Check final AAB/APK, DEX dynamic boundaries and measured R8 effects offline."""
from pathlib import Path
import hashlib,json,re,struct,zipfile
root=Path(__file__).resolve().parents[1];out=root.parent/'output/android';checks=[]
def check(ok,text):
    if not ok:raise AssertionError(text)
    checks.append(text)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
class Dex:
    def __init__(self,data):
        self.data=data
        def table(offset,format):
            size,position=struct.unpack_from('<II',data,offset);width=struct.calcsize(format)
            return [struct.unpack_from(format,data,position+i*width) for i in range(size)]
        self.strings=[]
        for (offset,) in table(56,'<I'):
            _,start=self.uleb(offset);self.strings.append(data[start:data.index(b'\0',start)].decode('utf8',errors='replace'))
        self.types=[self.strings[s] for (s,) in table(64,'<I')];self.methods=[(self.types[c],self.strings[n]) for c,p,n in table(88,'<HHI')];self.classes={self.types[c[0]] for c in table(96,'<IIIIIIII')}
    def uleb(self,pos):
        value=shift=0
        while True:
            b=self.data[pos];pos+=1;value|=(b&127)<<shift
            if not b&128:return value,pos
            shift+=7
apk=out/'Zicmu-1.9.3-arm64.apk';aab=out/'Zicmu-1.9.3.aab';prior=out/'Zicmu-1.9.0.aab';mapping=root/'build/mapping/mapping.txt'
with zipfile.ZipFile(aab) as bundle,zipfile.ZipFile(apk) as direct,zipfile.ZipFile(root/'build/bundle-universal.apk') as universal:
    check(bundle.testzip() is None and direct.testzip() is None,'AAB and APK ZIP integrity')
    check(bundle.read('BUNDLE-METADATA/com.android.tools.build.obfuscation/proguard.map')==mapping.read_bytes(),'Bundle contains the exact R8 mapping for Play crash deobfuscation')
    dex_names=[n for n in bundle.namelist() if n.endswith('.dex')];dex_data=[bundle.read(n) for n in dex_names];dexes=[Dex(data) for data in dex_data];classes=set().union(*(d.classes for d in dexes));methods=set().union(*(set(d.methods) for d in dexes))
    for n in dex_names:
        name=n.split('/')[-1];check(bundle.read(n)==direct.read(name)==universal.read(name),'Identical optimized '+name+' in AAB, direct APK and generated universal APK')
    assets=[n for n in direct.namelist() if n.startswith('assets/')]
    check(all(bundle.read('base/'+n)==direct.read(n)==universal.read(n) for n in assets),'Identical bundled interface assets in release artifacts')
    for component in ['MainActivity','LogoEntryActivity','PlaybackService','PlayerApp','Fingerprint']:check('Lcom/zicmu/app/'+component+';' in classes,'Dynamic Android/JNI class retained: '+component)
    for method in ['create','feed','finish','destroy']:check(('Lcom/zicmu/app/Fingerprint;',method) in methods,'JNI method retained: Fingerprint.'+method)
    pairs=dict(re.findall(r'^([^ #].*?) -> (.*?):$',mapping.read_text(),re.M));bridge=pairs['com.zicmu.app.MainActivity$Bridge'];descriptor='L'+bridge.replace('.','/')+';';source=(root/'app/src/main/java/com/zicmu/app/MainActivity.java').read_text();interfaces=re.findall(r'@JavascriptInterface public \w+ (\w+)\(',source)
    check(all((descriptor,name) in methods for name in interfaces),'Every annotated WebView bridge method survives R8 with its original name')
    check(bundle.read('base/assets/ripple.css')==(root/'ui-template/ripple.css').read_bytes(),'Common ripple stylesheet included without alteration')
    check('base/res/drawable/zicmu_ripple.xml' in bundle.namelist(),'Bounded native Android ripple drawable included')
    check((root/'tools/ui-ripple.js').read_text() in bundle.read('base/assets/app.js').decode(),'Delegated ripple module included in production JavaScript')
    check(all('base/lib/arm64-v8a/'+name in bundle.namelist() for name in ['libdsefingerprint.so','libchromaprint.so']),'Both ARM64 fingerprint libraries included')
    check(not any('.signing' in n or n.endswith(('.jks','.password')) for n in bundle.namelist()),'No private signing files in AAB')
    size=sum(len(d) for d in dex_data)
with zipfile.ZipFile(prior) as z:previous=sum(z.getinfo(n).file_size for n in z.namelist() if n.endswith('.dex'))
renamed=sum(a!=b for a,b in pairs.items());manifest=(root/'app/src/main/AndroidManifest.xml').read_text();check('versionCode="18"' in manifest and 'versionName="1.9.3"' in manifest and 'android:debuggable="false"' in manifest,'Release manifest is 1.9.3 / code 18, non-debuggable')
check(renamed/len(pairs)>.9,'More than 90% of mapped class names are obfuscated')
check(size<previous,'Optimized DEX is smaller than version 1.9.0')
report={'version':'1.9.3','versionCode':18,'package':'com.zicmu.app','checks':checks,'dexBytes':size,'previousDexBytes':previous,'dexReductionPercent':round((1-size/previous)*100,2),'mappedClasses':len(pairs),'renamedClasses':renamed,'mappedClassRenamePercent':round(renamed/len(pairs)*100,2),'playConsoleScore':'Not measured: requires Play upload; mapped class rename percentage is a separate local measurement. This custom R8 CLI build embeds the real mapping; it does not fabricate r8.json statistics.','aab':{'bytes':aab.stat().st_size,'sha256':sha(aab)},'apk':{'bytes':apk.stat().st_size,'sha256':sha(apk)},'limits':['No physical-device or emulator execution in this revision.','Ripple/UI/worker checks use isolated VMs. No browser or Android animation capture in this revision.','No live AcoustID query or Play Console upload.']}
(out/'test-evidence/release-1.9.3-artifacts.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
