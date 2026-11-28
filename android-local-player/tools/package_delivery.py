from pathlib import Path
import zipfile,hashlib,os,json
root=Path(__file__).resolve().parents[1];out=root.parent/'output/android';out.mkdir(parents=True,exist_ok=True)
files=[]
for path in root.rglob('*'):
 if not path.is_file():continue
 rel=path.relative_to(root)
 if any(part in {'.tooling','.signing','build','__pycache__','.DS_Store'} for part in rel.parts):continue
 if rel.parts[0]=='tests' and path.suffix not in {'.py','.cjs','.java','.js'}:continue
 if path.name in {'build.log','SOURCE_MANIFEST.sha256'}:continue
 files.append(path)
files.sort()
manifest=''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(root))+'\n' for p in files)
archive=out/'Zicmu-1.9.3-source.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in files:z.write(p,Path(root.name)/p.relative_to(root))
 z.writestr(root.name+'/SOURCE_MANIFEST.sha256',manifest)
assert zipfile.ZipFile(archive).testzip() is None
apk=out/'Zicmu-1.9.3-arm64.apk'
artifacts=[apk,out/'Zicmu-1.9.3.aab',archive,out/'Zicmu-1.9.3-mapping.txt',*sorted((out/'play-store').glob('*.pem')),out/'play-store/signing-certificates.json']
(out/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(out))+'\n' for p in artifacts))
for p in [apk,out/'Zicmu-1.9.3.aab',archive]:print(p.name,':',p.stat().st_size,'bytes')
print('Source archive:',len(files),'files; integrity verified')
