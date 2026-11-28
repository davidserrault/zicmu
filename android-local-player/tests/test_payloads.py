from pathlib import Path
import json, subprocess, tarfile, tempfile
root=Path(__file__).resolve().parents[1]
config=json.loads((root/'.tooling/config.json').read_text())
classes=root/'.tooling/testing/payload-classes';classes.mkdir(exist_ok=True,parents=True)
jar=root/'.tooling/testing/json.jar'
if not jar.exists() or not (root/'build/classes/com/zicmu/app/Store.class').exists():raise SystemExit('Run tests/test_metadata.py and tools/build.py first.')
cp=':'.join([str(jar),str(root/'build/classes'),config['sdk']+'/platforms/android-37/android.jar'])
source=root/'app/src/main/java/com/zicmu/app'
subprocess.run([config['jdk']+'/bin/javac','-cp',cp,'-d',str(classes),str(source/'ArtworkArchive.java'),str(source/'Metadata.java'),str(source/'Payloads.java'),str(root/'tests/PayloadsTest.java'),str(root/'tests/PayloadsPolicyTest.java')],check=True)
java=[config['jdk']+'/bin/java','-cp',str(classes)+':'+cp]
subprocess.run(java+['com.zicmu.app.PayloadsTest'],check=True)
subprocess.run(java+['com.zicmu.app.PayloadsPolicyTest'],check=True)
fixture=root/'.tooling/testing/performance/before-1.3.tar'
if fixture.exists():
    with tempfile.TemporaryDirectory(prefix='zicmu-legacy-fixture-') as staging:
        # Read only known library/payload entries into isolated temporary storage.
        target=Path(staging)
        with tarfile.open(fixture) as archive:
            for member in archive.getmembers():
                path=Path(member.name)
                if not member.isfile() or '..' in path.parts:continue
                if member.name=='files/library.json' or (str(path.parent)=='files/metadata-payloads' and len(path.stem)==64 and path.suffix=='.json'):
                    dest=target/path;dest.parent.mkdir(parents=True,exist_ok=True)
                    dest.write_bytes(archive.extractfile(member).read())
        result=root/'.tooling/testing/performance/legacy-minimal-metadata.json'
        subprocess.run(java+['com.zicmu.app.PayloadsPolicyTest',str(target/'files'),str(result)],check=True)
