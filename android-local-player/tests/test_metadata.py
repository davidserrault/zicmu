from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1]
config=json.loads((root/'.tooling/config.json').read_text())
cache=root/'.tooling/testing';cache.mkdir(exist_ok=True,parents=True)
jar=cache/'json.jar'
if not jar.exists():subprocess.run(['curl','-fL','--silent','--show-error','https://repo.maven.apache.org/maven2/org/json/json/20250517/json-20250517.jar','-o',str(jar)],check=True)
classes=cache/'classes';classes.mkdir(exist_ok=True)
subprocess.run([config['jdk']+'/bin/javac','-cp',str(jar),'-d',str(classes),str(root/'app/src/main/java/com/zicmu/app/ArtworkArchive.java'),str(root/'app/src/main/java/com/zicmu/app/Metadata.java'),str(root/'app/src/main/java/com/zicmu/app/MetadataDocument.java'),str(root/'tests/MetadataTest.java'),str(root/'tests/ArtworkArchiveTest.java')],check=True)
subprocess.run([config['jdk']+'/bin/java','-cp',str(classes)+':'+str(jar),'MetadataTest'],check=True)

subprocess.run([config['jdk']+'/bin/java','-cp',str(classes)+':'+str(jar),'ArtworkArchiveTest'],check=True)
