from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1];cfg=json.loads((root/'.tooling/config.json').read_text());classes=root/'build/test-release191';classes.mkdir(parents=True,exist_ok=True);jar=root/'.tooling/testing/json.jar';source=root/'app/src/main/java/com/zicmu/app'
files=[source/(n+'.java') for n in ['ArtworkArchive','Metadata','AlbumIdentity','AlbumOrganization','DuplicateTracks']]+[root/'tests/Release191Test.java']
subprocess.run([cfg['jdk']+'/bin/javac','-cp',str(jar),'-d',str(classes),*map(str,files)],check=True)
subprocess.run([cfg['jdk']+'/bin/java','-cp',str(classes)+':'+str(jar),'Release191Test'],check=True)
