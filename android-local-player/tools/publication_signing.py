"""Local publication keys. Private material never enters an APK, AAB or source archive."""
from pathlib import Path
import os,secrets,subprocess,hashlib,json,re

def ensure_signing(root,jdk):
    private=root/'.signing/zicmu';private.mkdir(parents=True,exist_ok=True);private.chmod(0o700)
    public=root.parent/'output/android/play-store';public.mkdir(parents=True,exist_ok=True)
    marker=root/'tools/publication-certificates.json'
    expected={item['purpose']:item['sha256'] for item in json.loads(marker.read_text()).get('certificates',[])} if marker.exists() else {}
    result={};certificates=[]
    for kind,alias,title in [('app-signing','zicmu-app-signing','Zicmu App Signing'),('upload','zicmu-upload','Zicmu Upload')]:
        key=private/(kind+'.jks');password=private/(kind+'.password')
        if key.exists()!=password.exists():raise RuntimeError('Incomplete '+kind+' key material. Restore the private key/password backup; do not replace a published key.')
        if not key.exists() and expected:raise RuntimeError('Restore the original private publication keys and password files before building this application identity.')
        if not key.exists():
            fd=os.open(password,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            with os.fdopen(fd,'w') as f:f.write(secrets.token_urlsafe(48))
            subprocess.run([str(jdk/'bin/keytool'),'-genkeypair','-storetype','JKS','-keystore',str(key),'-storepass:file',str(password),'-keypass:file',str(password),'-alias',alias,'-keyalg','RSA','-keysize','4096','-sigalg','SHA256withRSA','-validity','10000','-dname','CN='+title],check=True,stdout=subprocess.DEVNULL)
        key.chmod(0o600);password.chmod(0o600)
        cert=public/(kind+'-certificate.pem')
        der=subprocess.check_output([str(jdk/'bin/keytool'),'-exportcert','-keystore',str(key),'-storepass:file',str(password),'-alias',alias])
        if kind in expected and hashlib.sha256(der).hexdigest()!=expected[kind]:raise RuntimeError('Signing identity differs from the pinned '+kind+' certificate. Restore the correct key.')
        subprocess.run([str(jdk/'bin/keytool'),'-exportcert','-rfc','-keystore',str(key),'-storepass:file',str(password),'-alias',alias,'-file',str(cert)],check=True,stdout=subprocess.DEVNULL)
        certificates.append({'purpose':kind,'alias':alias,'algorithm':'RSA','bits':4096,'certificate':cert.name,'sha256':hashlib.sha256(der).hexdigest(),'sha1':hashlib.sha1(der).hexdigest()})
        result[kind]={'keystore':key,'password':password,'alias':alias,'certificate':cert}
    (public/'signing-certificates.json').write_text(json.dumps({'package':'com.zicmu.app','certificates':certificates,'note':'The AAB uses the upload certificate. The APK uses the local app-signing certificate. Google Play uses its configured app-signing keys for delivered APKs; configure/import the local key before release if continuity with this APK is required.'},indent=2)+'\n')
    if not marker.exists():marker.write_text(json.dumps({'package':'com.zicmu.app','certificates':certificates},indent=2)+'\n')
    inventory=private/'README.md';inventory.write_text('# Zicmu private signing material\n\nPackage: com.zicmu.app\n\nApp key: app-signing.jks; alias zicmu-app-signing; password file app-signing.password.\nUpload key: upload.jks; alias zicmu-upload; password file upload.password.\nThe key password equals its corresponding keystore password.\n\nKeep both encrypted keystores and password files in a separate secure backup. Never upload password files or include them in source/artifact archives. Do not regenerate keys for updates. Play Console key enrollment is a separate step; see output/android/PLAY_STORE_PUBLICATION.md.\n');inventory.chmod(0o600)
    return result
