from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1];cfg=json.loads((root/'.tooling/config.json').read_text());out=root/'.tooling/testing/identification-activity18-classes';out.mkdir(parents=True,exist_ok=True)
subprocess.run([cfg['jdk']+'/bin/javac','-d',str(out),str(root/'app/src/main/java/com/zicmu/app/IdentificationActivity.java'),str(root/'tests/IdentificationActivityTest.java')],check=True)
subprocess.run([cfg['jdk']+'/bin/java','-cp',str(out),'IdentificationActivityTest'],check=True)
