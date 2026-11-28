from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1];cfg=json.loads((root/'.tooling/config.json').read_text());out=root/'.tooling/testing/saved-state18-classes';out.mkdir(parents=True,exist_ok=True);jar=root/'.tooling/testing/json.jar'
if not jar.is_file():raise SystemExit('Run tests/test_metadata.py first to prepare json.jar')
subprocess.run([cfg['jdk']+'/bin/javac','-cp',str(jar),'-d',str(out),str(root/'app/src/main/java/com/zicmu/app/SavedState.java'),str(root/'tests/SavedStateTest.java')],check=True)
fixture=root/'.tooling/testing/crash-audit-2026-11-08/before-library.json';args=[str(fixture)] if fixture.is_file() else []
subprocess.run([cfg['jdk']+'/bin/java','-cp',str(out)+':'+str(jar),'SavedStateTest',*args],check=True)
