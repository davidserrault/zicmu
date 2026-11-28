from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1];cfg=json.loads((root/'.tooling/config.json').read_text());cache=root/'.tooling/testing';classes=cache/'release14-classes';classes.mkdir(exist_ok=True,parents=True);jar=cache/'json.jar';source=root/'app/src/main/java/com/zicmu/app'
files=[source/(n+'.java') for n in ['ArtworkArchive','Metadata','MatchOptions','DuplicateTracks']]+[root/'tests/Release14Test.java']
subprocess.run([cfg['jdk']+'/bin/javac','-cp',str(jar),'-d',str(classes),*map(str,files)],check=True)
subprocess.run([cfg['jdk']+'/bin/java','-cp',str(classes)+':'+str(jar),'Release14Test'],check=True)
