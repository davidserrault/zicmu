from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1];config=json.loads((root/'.tooling/config.json').read_text());cache=root/'.tooling/testing';classes=cache/'scanner-classes';classes.mkdir(exist_ok=True,parents=True)
jar=cache/'json.jar';platform=Path(config['sdk'])/'platforms/android-37/android.jar';cp=':'.join(map(str,[jar,root/'build/classes',platform]))
if not jar.exists():raise SystemExit('Run tests/test_metadata.py first.')
subprocess.run([config['jdk']+'/bin/javac','-cp',cp,'-d',str(classes),str(root/'app/src/main/java/com/zicmu/app/LibraryScanner.java'),str(root/'tests/ScannerTest.java')],check=True)
subprocess.run([config['jdk']+'/bin/java','-cp',str(classes)+':'+cp,'com.zicmu.app.ScannerTest'],check=True)
