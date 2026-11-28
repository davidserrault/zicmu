// Optional asset regeneration. Normal APK builds use the checked-in SVG/WebP
// resources. Regeneration needs Playwright and Python 3 with Pillow (WebP support).
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),{chromium}=require('playwright');
const {generateCover}=require('../ui-template/zicmu-covers.js');

(async()=>{
  const root=path.resolve(__dirname,'..'),ui=path.join(root,'ui-template/logos'),native=path.join(root,'app/src/main/res/drawable-nodpi');
  fs.mkdirSync(ui,{recursive:true});fs.mkdirSync(native,{recursive:true});
  const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'zicmu-logos-'));
  const browser=await chromium.launch({headless:true,executablePath:process.env.ZICMU_TEST_BROWSER});
  try{
    const page=await browser.newPage({viewport:{width:384,height:384},deviceScaleFactor:1}),entries=[];
    let index=0;
    for(let layout=0;layout<6;layout++)for(let shape=0;shape<6;shape++)for(let palette=0;palette<6;palette++){
      const id=String(index++).padStart(3,'0'),seed='z'+layout+shape+palette+'-zicmuappv1',result=generateCover({seed,size:384});
      fs.writeFileSync(path.join(ui,id+'.svg'),result.svg);
      await page.setContent('<style>html,body{margin:0;width:384px;height:384px;overflow:hidden}svg{display:block}</style>'+result.svg);
      await page.screenshot({path:path.join(temporary,'zicmu_logo_'+id+'.png')});
      entries.push({id,seed,src:'logo/'+id+'.png'});
      if(index%36===0)console.log('Generated '+index+'/216 logo choices');
    }
    // WebP lossless retains every rendered RGB pixel while avoiding large PNG
    // resources. The preview URL stays stable; Android serves image/webp bytes.
    execFileSync('python3',['-c',`
from pathlib import Path
from PIL import Image
import sys
source,target=map(Path,sys.argv[1:])
for p in sorted(source.glob('zicmu_logo_*.png')):
    im=Image.open(p).convert('RGB');out=target/(p.stem+'.webp')
    im.save(out,format='WEBP',lossless=True,method=6,exact=True)
    with Image.open(out) as decoded:assert decoded.convert('RGB').tobytes()==im.tobytes(),p.name
    (target/p.name).unlink(missing_ok=True)
`,temporary,native],{stdio:'inherit'});
    fs.writeFileSync(path.join(root,'ui-template/zicmu-logos.js'),'const ZICMU_LOGOS='+JSON.stringify(entries)+';\n');
    fs.writeFileSync(path.join(ui,'catalog.json'),JSON.stringify({version:1,default:'000',generator:'zicmu-covers.js',logos:entries},null,2));
    console.log('216 pixel-exact WebP logo resources ready.');
  }finally{await browser.close();fs.rmSync(temporary,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
