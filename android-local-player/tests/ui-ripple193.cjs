// Exercise real delegated event handlers without a browser or Android device.
const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');
let time=20,nextTimer=1;const timers=new Map(),listeners=new Map(),checks=[];
const schedule=(fn,delay=0)=>{const id=nextTimer++;timers.set(id,{fn,at:time+delay});return id};
function advance(ms){const end=time+ms;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;time=next[1].at;timers.delete(next[0]);next[1].fn()}time=end;}
class Element{
 constructor(tag='button',attrs={}){this.tag=tag;this.attrs=attrs;this.children=[];this.style={};this.parent=null;this.isConnected=true;this.rect={left:10,top:20,width:100,height:48};this.color='rgb(25, 21, 37)';this.radius='24px';this.className='';this.classes=new Set();this.classList={add:v=>this.classes.add(v)};}
 append(child){this.children.push(child);child.parent=this;child.isConnected=true}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null;this.isConnected=false}
 setAttribute(k,v){this.attrs[k]=v}
 getBoundingClientRect(){return this.rect}
 matches(s){
  if(s===':disabled')return !!this.attrs.disabled||!!this.parent?.attrs.fieldsetDisabled;
  if(s==='label')return this.tag==='label';
  if(s==='input[type="checkbox"],input[type="radio"]')return this.tag==='input'&&['checkbox','radio'].includes(this.attrs.type);
  if(s==='input,select,textarea')return ['input','select','textarea'].includes(this.tag);
  if(s==='input:disabled')return this.tag==='input'&&this.matches(':disabled');
  if(s==='[inert],[hidden],[aria-disabled="true"]')return this.attrs.inert||this.attrs.hidden||this.attrs['aria-disabled']==='true';
  if(s.includes('button,a[href]'))return ['button','input','select','textarea','summary','label'].includes(this.tag)||this.tag==='a'&&this.attrs.href||['button','switch','tab'].includes(this.attrs.role)||this.attrs['data-action']||this.attrs.tabindex!==undefined&&this.attrs.tabindex!=='-1';
  return false;
 }
 closest(s){for(let n=this;n;n=n.parent)if(n.matches(s))return n;return null}
 querySelector(s){for(const child of this.children){if(child.matches(s))return child;const found=child.querySelector(s);if(found)return found;}return null}
}
const body=new Element('body'),motion={matches:false,addEventListener(name,fn){this.change=fn}},document={body,hidden:false,createElement:tag=>new Element(tag),addEventListener(name,fn){this[name]=fn}};
const window={matchMedia:()=>motion,addEventListener(name,fn,options){const values=listeners.get(name)||[];values.push({fn,options});listeners.set(name,values)}};
const context=vm.createContext({window,document,getComputedStyle:element=>({color:element.color,borderRadius:element.radius,visibility:element.attrs.visibility||'visible',display:'block',transitionDuration:element.duration||'.16s'}),performance:{now:()=>time},setTimeout:schedule,clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>schedule(fn,16)});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../tools/ui-ripple.js'),'utf8'),context);
function fire(name,target,rest={}){const event={target,button:0,isPrimary:true,pointerId:1,clientX:35,clientY:36,detail:1,preventDefault(){throw Error('Ripple must not prevent native/app behavior')},stopPropagation(){throw Error('Ripple must not swallow input')},...rest};for(const {fn} of listeners.get(name)||[])fn(event);return event;}
function check(value,text){assert(value,text);checks.push(text);console.log('PASS '+text)}
function clear(){fire('scroll',body);check(body.children.length===0,'Scroll cancels and removes active feedback')}
const button=new Element();const content=new Element('svg');button.append(content);
fire('pointerdown',content);let surface=body.children[0],wave=surface.children[0];check(body.children.length===1,'Tapping a nested icon starts one ripple on its button');check(surface.attrs['aria-hidden']==='true','Feedback is hidden from accessibility APIs');check(surface.style.left==='10px'&&surface.style.top==='20px'&&surface.style.borderRadius==='24px','Feedback uses the real control bounds and rounded shape');check(surface.style.color===button.color,'Ripple inherits the control foreground for light and dark surfaces');check(parseFloat(wave.style.left)<25&&parseFloat(wave.style.top)<16&&parseFloat(wave.style.width)>100,'Circle grows from the tap and covers the far corners');check(button.children[0]===content&&button.children.length===1&&Object.keys(button.style).length===0,'Control content, selected indicators and layout are untouched');
fire('pointerup',button);advance(100);check(surface.classes.has('is-released'),'Tap releases into a short fade');advance(200);check(body.children.length===0,'Released feedback is removed after the shared CSS fade');
const dark=new Element();dark.color='rgb(255, 250, 240)';fire('pointerdown',dark);check(body.children[0].style.color===dark.color,'Inverse navigation receives visible light feedback');clear();
for(const attrs of [{disabled:true},{'aria-disabled':'true'},{hidden:true},{inert:true}])fire('pointerdown',new Element('button',attrs));check(body.children.length===0,'Disabled, aria-disabled, hidden and inert controls have no ripple');
fire('pointerdown',button,{button:2});fire('pointerdown',button,{isPrimary:false});check(body.children.length===0,'Secondary mouse buttons and non-primary touches are ignored');
const label=new Element('label'),checkbox=new Element('input',{type:'checkbox'});label.append(checkbox);fire('pointerdown',checkbox);check(body.children[0].style.width==='100px','Checkbox feedback covers its associated label hit area');clear();fire('pointerdown',label);check(body.children.length===1,'Clicking label text also receives common feedback');clear();
const disabledLabel=new Element('label'),disabledInput=new Element('input',{type:'radio',disabled:true});disabledLabel.append(disabledInput);fire('pointerdown',disabledLabel);check(!body.children.length,'Disabled radio labels remain quiet');
for(const element of [new Element('a',{href:'#help'}),new Element('summary'),new Element('input',{type:'range'}),new Element('select'),new Element('textarea'),new Element('div',{role:'button'}),new Element('div',{'data-action':'open'})]){fire('pointerdown',element);assert(body.children.length===1);fire('pointercancel',element)}check(body.children.length===0,'Links, disclosure controls, fields, sliders and custom actions share the effect');
fire('keydown',button,{key:'Enter'});check(body.children.length===1,'Keyboard activation starts centered feedback');const keyboardSurface=body.children[0];fire('keydown',button,{key:'Enter',repeat:true});check(body.children[0]===keyboardSurface,'Holding a keyboard key does not allocate repeated feedback');fire('keyup',button,{key:'Enter'});fire('click',button,{detail:0});check(body.children.length===1,'The keyboard click does not add a second ripple');advance(300);
fire('keydown',new Element('input'),{key:' '});check(!body.children.length,'Typing in a field has no keyboard ripple');advance(600);fire('click',new Element(),{detail:0});check(body.children.length===1,'Assistive and synthetic activation gets centered feedback');clear();
fire('pointerdown',button);fire('pointermove',button,{clientX:60,clientY:60});check(!body.children.length,'Dragging cancels feedback while leaving scrolling/slider behavior native');fire('pointerdown',button);fire('pointercancel',button);check(!body.children.length,'Pointer cancellation clears feedback immediately');
fire('pointerdown',button);button.isConnected=false;fire('click',button);advance(20);check(!body.children.length,'Navigation and rerendering remove detached-control feedback');button.isConnected=true;
for(let id=1;id<=10;id++)fire('pointerdown',new Element(),{pointerId:id});check(body.children.length===6,'Rapid input keeps at most six presentation overlays');advance(1300);check(!body.children.length,'Orphaned presses expire with bounded cleanup');
motion.matches=true;fire('pointerdown',button);check(!body.children.length,'Reduced-motion preference skips the animation');motion.matches=false;fire('pointerdown',button);motion.matches=true;motion.change();check(!body.children.length,'Enabling reduced motion clears an existing ripple');motion.matches=false;
fire('pointerdown',button);fire('blur',body);check(!body.children.length,'Losing app focus removes feedback');fire('pointerdown',button);document.hidden=true;document.visibilitychange();check(!body.children.length,'Backgrounding the document clears feedback');
check([...listeners].filter(([name])=>name.startsWith('pointer')||['click','keydown','keyup'].includes(name)).every(([,values])=>values.every(item=>item.options?.capture&&item.options?.passive)),'Input feedback uses passive capture and does not block app action handlers');
const base=path.resolve(__dirname,'..'),css=fs.readFileSync(path.join(base,'ui-template/ripple.css'),'utf8'),html=fs.readFileSync(path.join(base,'app/src/main/assets/index.html'),'utf8');check(css.includes('--interaction-ripple-opacity:.08')&&css.includes('prefers-reduced-motion:reduce')&&css.includes('pointer-events:none!important'),'Common CSS defines subtle opacity, reduced motion and noninteractive overlays');check(html.includes('href="ripple.css"'),'Shared ripple stylesheet ships in the production interface');
check(fs.readFileSync(path.join(base,'app/src/main/res/values/styles.xml'),'utf8').includes('@color/zicmu_ripple')&&fs.readFileSync(path.join(base,'app/src/main/res/drawable/zicmu_ripple.xml'),'utf8').includes('@android:id/mask'),'Native controls share the same ink feedback and a bounded Android ripple');
const native=fs.readFileSync(path.join(base,'app/src/main/java/com/zicmu/app/NativeSearchField.java'),'utf8');check((native.match(/setBackground\(context.getDrawable\(R.drawable.zicmu_ripple\)\)/g)||[]).length===2,'Native query editor and Clear button both use the shared drawable');
fs.writeFileSync(path.resolve(__dirname,'../../output/android/test-evidence/release-1.9.3-ripple.json'),JSON.stringify({checks,scope:'Actual common ripple event module with simulated DOM/timers; shared stylesheet/native resource checks. No browser or Android animation capture.'},null,2)+'\n');console.log(checks.length+' ripple checks passed');
