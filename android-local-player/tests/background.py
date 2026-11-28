from device import run,out
import json,time
result={}
def session():return json.loads(run('shell','run-as','com.zicmu.app','cat','files/library.json'))['session']
def advancing(baseline,delta):
 # Native position is persisted every five playing ticks; allow the save interval.
 for _ in range(7):
  time.sleep(2);s=session()
  if s.get('playing') and s.get('position',0)>baseline+delta:return s
 raise AssertionError(s)
print(run('shell','cmd','audio','set-enable-hardening','throw'))
baseline=session().get('position',0);run('shell','input','keyevent','3');s=advancing(baseline,3)
print('PASS Background audio continues with Android 17 hardening enabled');result['background_position']=s['position']
run('shell','input','keyevent','26');next_session=advancing(s['position'],2)
print('PASS Playback continues while screen is off');result['screen_off_position']=next_session['position']
run('shell','input','keyevent','26');run('shell','wm','dismiss-keyguard');run('shell','am','force-stop','com.zicmu.app');run('shell','am','start','-n','com.zicmu.app/.MainActivity');time.sleep(2)
(out/'background-results.json').write_text(json.dumps(result,indent=2))
print('Relaunched for paused-session restoration check')
