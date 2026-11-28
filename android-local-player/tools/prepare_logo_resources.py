from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
catalog=json.loads((root/'ui-template/logos/catalog.json').read_text())
logos=catalog['logos']; assert len(logos)==216
adaptive=root/'app/src/main/res/mipmap-anydpi-v26';adaptive.mkdir(parents=True,exist_ok=True)
path=root/'app/src/main/AndroidManifest.xml';text=path.read_text()
# The target activity remains enabled; one launcher alias supplies the chosen icon.
text=re.sub(r'(<activity\b[^>]*android:name="\.MainActivity"[^>]*>)\s*<intent-filter>[\s\S]*?</intent-filter>',r'\1',text,count=1)
text=re.sub(r'\s*<!-- ZICMU_LOGOS_START -->[\s\S]*?<!-- ZICMU_LOGOS_END -->','',text)
aliases=[]
for logo in logos:
 id=logo['id'];assert re.fullmatch(r'\d{3}',id)
 assert (root/f'app/src/main/res/drawable-nodpi/zicmu_logo_{id}.webp').is_file()
 # Android masks the central 72/108 region of these full-bleed layers. Artwork
 # reaches beyond every mask edge instead of becoming a legacy square on white.
 (adaptive/f'zicmu_launcher_{id}.xml').write_text(f'''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background>
        <bitmap android:src="@drawable/zicmu_logo_{id}" android:gravity="fill" android:antialias="true" android:filter="true" />
    </background>
    <foreground android:drawable="@android:color/transparent" />
</adaptive-icon>
''')
 enabled='true' if id==catalog['default'] else 'false'
 aliases.append(f'        <activity-alias android:name=".LauncherLogo{id}" android:targetActivity=".LogoEntryActivity" android:enabled="{enabled}" android:exported="true" android:label="Zicmu" android:icon="@mipmap/zicmu_launcher_{id}"><intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity-alias>')
text=text.replace('    </application>','\n        <!-- ZICMU_LOGOS_START -->\n'+'\n'.join(aliases)+'\n        <!-- ZICMU_LOGOS_END -->\n    </application>')
text=re.sub(r'(<application\b[^>]*android:icon=")[^"]+',r'\1@mipmap/zicmu_launcher_000',text)
path.write_text(text)
print('Prepared 216 full-bleed adaptive launcher icons; one default launcher entry.')
