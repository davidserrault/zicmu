package com.zicmu.app;

import android.content.Context;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.util.AtomicFile;
import org.json.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Consumer;

/** Published states are immutable. Slow transactions never hold a reader or the audio thread. */
public final class Store {
    public final Context context;
    private final AtomicFile file,sessionFile,lastGood;
    private volatile boolean recoveryRequired,sessionReset,archiveSession;private volatile String recoveryMessage="";
    private final IdentificationActivity identificationActivity=new IdentificationActivity();
    private volatile JSONObject transientJob;private final ConcurrentHashMap<Integer,JSONObject> transientIdentification=new ConcurrentHashMap<>();
    private final ExecutorService backups=SafeTasks.single("LibraryBackup");private boolean backupQueued;private long lastBackupAttempt;
    private final Object writes=new Object();
    private final Payloads payloads;
    private volatile State state;
    private volatile JSONObject savedSession;private volatile Boolean pendingOnline,pendingDuplicates;private long onlineSerial,duplicateSerial,voteSerial;private volatile Set<Integer> pendingDown;
    private final ExecutorService checkpoints=SafeTasks.single("PlaybackCheckpoint");
    private JSONObject pendingSession; private boolean checkpointQueued;
    public final List<Runnable> observers=new CopyOnWriteArrayList<>();
    private static final class State {
        final JSONObject root;final Map<Integer,JSONObject> tracks;final Map<String,JSONObject> sources;
        final long collection,metadata,revision;final Metadata.AlbumLibrary albums;final Set<Integer> down;
        State(JSONObject root,State old,boolean collectionChanged,boolean metadataChanged){this.root=root;down=Collections.unmodifiableSet(TrackVotes.ids(root.optJSONObject("ui").optJSONArray("dislikes")));revision=old==null?1:old.revision+1;collection=old==null?1:old.collection+(collectionChanged?1:0);metadata=old==null?1:old.metadata+(metadataChanged?1:0);
            if(old!=null&&!collectionChanged){tracks=old.tracks;}else{Map<Integer,JSONObject> map=new HashMap<>();for(JSONObject t:list(root.optJSONArray("tracks")))map.put(t.optInt("id"),t);tracks=map;}
            Map<String,JSONObject> map=new HashMap<>();for(JSONObject s:list(root.optJSONArray("sources")))map.put(s.optString("id"),s);sources=map;if(old!=null&&!collectionChanged&&!metadataChanged){albums=old.albums;}else{JSONObject identified=o();JSONObject accepted=root.optJSONObject("ui").optJSONObject("accepted");for(Iterator<String> ids=accepted.keys();ids.hasNext();){String id=ids.next();JSONObject t=tracks.get(Integer.parseInt(id));if(t==null)continue;for(JSONObject m:list(t.optJSONArray("members")))if(sources.containsKey(m.optString("source"))){put(identified,id,accepted.opt(id));break;}}albums=new Metadata.AlbumLibrary(identified);}
        }
    }
    public Store(Context c){
        context=c.getApplicationContext();payloads=new Payloads(c.getFilesDir());file=new AtomicFile(new File(c.getFilesDir(),"library.json"));sessionFile=new AtomicFile(new File(c.getFilesDir(),"session.json"));lastGood=new AtomicFile(new File(c.getFilesDir(),"library.last-good.json"));
        JSONObject data;
        boolean existing=file.getBaseFile().exists()||new File(c.getFilesDir(),"library.json.bak").exists();
        try{
            if(!existing){if(new File(c.getFilesDir(),"library.recovery.json").exists()||lastGood.getBaseFile().exists())throw new IOException("The previous library requires recovery");data=emptyLibrary();}
            else data=SavedState.library(readObject(file));
            prepareLoaded(data);state=new State(data,null,true,true);
        }catch(Exception e){recoveryRequired=true;recoveryMessage="The saved music collection could not be opened. Your original data has been kept.";android.util.Log.e("Zicmu","Saved library needs recovery",e);data=emptyLibrary();state=new State(data,null,true,true);}
        if(!recoveryRequired){
            try{if(sessionFile.getBaseFile().exists()||new File(c.getFilesDir(),"session.json.bak").exists())savedSession=SavedState.session(readObject(sessionFile),state.tracks.keySet());else savedSession=SavedState.session(data.optJSONObject("session"),state.tracks.keySet());}
            catch(Exception e){savedSession=null;sessionReset=true;archiveSession=true;android.util.Log.w("Zicmu","Saved playback context was ignored; library retained",e);}
            data.remove("session");if(existing)scheduleBackup(true);
        }
    }
    private static JSONObject emptyLibrary(){return o("version",1,"nextId",1,"sources",new JSONArray(),"tracks",new JSONArray(),"folders",new JSONArray(),"ui",o("likes",new JSONArray(),"dislikes",new JSONArray(),"playlists",new JSONArray(),"accepted",o(),"previousMetadata",o(),"lookupEnabled",true,"skipDuplicates",true,"identificationPolicyVersion",2,"likedAt",o(),"sorts",o()),"cache",o(),"fingerprints",o());}
    private static JSONObject readObject(AtomicFile value)throws IOException{
        try(InputStream in=value.openRead()){ByteArrayOutputStream bytes=new ByteArrayOutputStream();byte[] buffer=new byte[16384];int n;while((n=in.read(buffer))!=-1){if(bytes.size()+n>64L*1024*1024)throw new IOException("Saved state exceeds 64 MiB");bytes.write(buffer,0,n);}String text=bytes.toString("UTF-8");MetadataDocument.validateDepth(text);JSONTokener tokener=new JSONTokener(text);Object parsed=tokener.nextValue();if(!(parsed instanceof JSONObject)||tokener.nextClean()!=0)throw new IOException("Invalid saved document");return (JSONObject)parsed;}catch(JSONException|IllegalArgumentException e){throw new IOException("Saved information is invalid",e);}
    }
    private static void prepareLoaded(JSONObject data){
        SavedState.library(data);JSONObject preferences=data.optJSONObject("ui");TrackVotes.normalize(preferences);
        if(preferences.optInt("identificationPolicyVersion")<2){put(preferences,"lookupEnabled",true);put(preferences,"identificationPolicyVersion",2);}
        for(JSONObject source:list(data.optJSONArray("sources")))if(source.optString("status").contains("ing"))put(source,"status",source.optLong("scanTime")==0?"new":"ready");
        JSONObject job=data.optJSONObject("job");if(job!=null&&job.optString("status").equals("running"))put(job,"status","paused");
    }
    public boolean recoveryRequired(){return recoveryRequired;}
    public JSONObject recoveryInfo(){return o("required",recoveryRequired,"message",recoveryMessage,"backupAvailable",lastGood.getBaseFile().isFile(),"sessionReset",sessionReset);}
    private void preserve(AtomicFile original,String name){
        File base=original.getBaseFile();if(!base.exists())return;
        try{java.nio.file.Files.move(base.toPath(),new File(context.getFilesDir(),name).toPath(),java.nio.file.StandardCopyOption.REPLACE_EXISTING,java.nio.file.StandardCopyOption.ATOMIC_MOVE);}catch(IOException e){throw new PersistenceException("The original saved data could not be preserved. Nothing was reset.",e);}
    }
    public void restoreValidatedBackup(){synchronized(writes){
        if(!recoveryRequired)return;JSONObject restored;try{restored=SavedState.library(readObject(lastGood));prepareLoaded(restored);}catch(Exception e){throw new PersistenceException("The saved recovery copy is unavailable or invalid.",e);}State candidate=new State(restored,state,true,true);preserve(file,"library.recovery.json");preserve(sessionFile,"session.recovery.json");persist(file,restored);savedSession=null;state=candidate;recoveryRequired=false;recoveryMessage="";sessionReset=true;pendingOnline=null;pendingDuplicates=null;pendingDown=null;
    }signal();cleanMetadataInBackground();}
    public void rebuildEmptyLibrary(){synchronized(writes){
        if(!recoveryRequired)return;JSONObject fresh=emptyLibrary();State candidate=new State(fresh,state,true,true);preserve(file,"library.recovery.json");preserve(sessionFile,"session.recovery.json");persist(file,fresh);savedSession=null;state=candidate;recoveryRequired=false;recoveryMessage="";sessionReset=false;pendingOnline=null;pendingDuplicates=null;pendingDown=null;
    }signal();scheduleBackup(true);}
    public boolean retryRecovery(){synchronized(writes){if(!recoveryRequired)return true;try{JSONObject repaired=SavedState.library(readObject(file));prepareLoaded(repaired);State candidate=new State(repaired,state,true,true);state=candidate;savedSession=null;recoveryRequired=false;recoveryMessage="";}catch(Exception e){return false;}}signal();scheduleBackup(true);return true;}
    private void scheduleBackup(boolean initial){synchronized(backups){if(recoveryRequired||backupQueued||!initial&&System.currentTimeMillis()-lastBackupAttempt<60000)return;backupQueued=true;lastBackupAttempt=System.currentTimeMillis();}
        JSONObject committed=state.root;backups.execute(()->{try{persist(lastGood,committed);}catch(PersistenceException e){android.util.Log.w("Zicmu","Recovery copy could not be updated; current library retained",e);}finally{synchronized(backups){backupQueued=false;}}});
    }
    public void beginIdentificationActivity(int id){if(identificationActivity.begin(id))signal();}
    public void endIdentificationActivity(int id){if(identificationActivity.end(id))signal();}
    public void identificationFailedInMemory(int id,String message){if(transientIdentification.size()>=64)transientIdentification.clear();transientIdentification.put(id,o("status","failed","message",message,"time",System.currentTimeMillis()));signal();}
    public void clearIdentificationFailure(int id){transientIdentification.remove(id);}
    public void jobFailedInMemory(String message){JSONObject current=state.root.optJSONObject("job");if(current!=null){transientJob=copy(current);put(transientJob,"status","paused");put(transientJob,"error",message);signal();}}
    public void clearJobFailure(){transientJob=null;}
    public static JSONObject o(Object...values){JSONObject v=new JSONObject();for(int i=0;i<values.length;i+=2)put(v,String.valueOf(values[i]),values[i+1]);return v;}
    public static void put(JSONObject o,String k,Object v){try{o.put(k,v==null?JSONObject.NULL:v);}catch(JSONException e){throw new IllegalArgumentException(e);}}
    public static JSONArray arr(Collection<?> values){return new JSONArray(values);}
    public static List<JSONObject> list(JSONArray a){List<JSONObject> l=new ArrayList<>();if(a!=null)for(int i=0;i<a.length();i++){JSONObject o=a.optJSONObject(i);if(o!=null)l.add(o);}return l;}
    public static JSONObject copy(JSONObject o){if(o==null)return o();try{return new JSONObject(o.toString());}catch(Exception e){throw new IllegalStateException("Local data unreadable",e);}}
    private static JSONObject shallow(JSONObject src){JSONObject result=o();for(Iterator<String> it=src.keys();it.hasNext();){String key=it.next();put(result,key,src.opt(key));}return result;}
    public JSONObject snapshot(){JSONObject out=copy(state.root);put(out,"session",session());return out;}
    public JSONObject expand(JSONObject value){return payloads.expand(value);}
    public JSONObject fullMetadata(int id){return Metadata.minimal(payloads.expand(acceptedFor(id)));}
    public void prunePayloads(){synchronized(writes){payloads.prune(state.root);}}
    public boolean online(){if(recoveryRequired)return false;Boolean pending=pendingOnline;return pending==null?state.root.optJSONObject("ui").optBoolean("lookupEnabled",true):pending;}
    public synchronized long pendingOnline(boolean enabled){pendingOnline=enabled;return ++onlineSerial;}
    public synchronized void completeOnline(long serial){if(serial==onlineSerial)pendingOnline=null;}
    public JSONObject acceptedFor(int id){JSONObject value=state.root.optJSONObject("ui").optJSONObject("accepted").optJSONObject(""+id);return value==null?null:copy(value);}
    public JSONObject cacheFor(int id){return entry("cache",""+id);}
    public JSONObject fingerprintFor(int id){return entry("fingerprints",""+id);}
    public JSONObject coverIndexFor(String key){return entry("coverIndex",key);}
    private JSONObject entry(String section,String key){JSONObject map=state.root.optJSONObject(section),v=map==null?null:map.optJSONObject(key);return v==null?null:copy(v);}
    public JSONObject job(){JSONObject job=transientJob==null?state.root.optJSONObject("job"):transientJob;return job==null?null:copy(job);}
    public JSONObject mediaInfo(int id){return acceptedFor(id);}
    public JSONObject albumOrganization(){return copy(state.root.optJSONObject("ui").optJSONObject("albumOrganization"));}
    public JSONObject ui(){return copy(state.root.optJSONObject("ui"));}
    public JSONObject track(int id){JSONObject t=state.tracks.get(id);return t==null?null:copy(t);}
    public JSONObject source(String id){JSONObject s=state.sources.get(id);return s==null?null:copy(s);}
    public boolean skipDuplicates(){Boolean pending=pendingDuplicates;return pending==null?state.root.optJSONObject("ui").optBoolean("skipDuplicates",true):pending;}
    public synchronized long pendingDuplicates(boolean enabled){pendingDuplicates=enabled;return ++duplicateSerial;}
    public synchronized void completeDuplicates(long serial){if(serial==duplicateSerial)pendingDuplicates=null;}
    public boolean disliked(int id){Set<Integer> pending=pendingDown;return (pending==null?state.down:pending).contains(id);}
    public synchronized long pendingVotes(JSONArray down){pendingDown=Collections.unmodifiableSet(TrackVotes.ids(down));return ++voteSerial;}
    public synchronized void completeVotes(long serial){if(serial==voteSerial)pendingDown=null;}
    public boolean hasPendingVotes(){return pendingDown!=null;}
    public Metadata.AlbumLibrary knownAlbums(){return state.albums;}
    public long metadataRevision(){return state.metadata;}
    public void update(Consumer<JSONObject> edit){transaction(edit,0);}
    public void updateMetadata(Consumer<JSONObject> edit){transaction(edit,1);}
    public void updateSources(Consumer<JSONObject> edit){transaction(edit,2);}
    private void transaction(Consumer<JSONObject> edit,int section){boolean firstIndexed=false;synchronized(writes){if(recoveryRequired)throw new PersistenceException("Recover the saved collection before changing it.");State before=state;JSONObject next=section==0?copy(before.root):shallow(before.root);
        if(section==1){for(String key:new String[]{"ui","cache","fingerprints","job","identificationStates","coverIndex","lookupCache"}){JSONObject part=before.root.optJSONObject(key);if(part!=null)put(next,key,copy(part));}}
        if(section==2)try{put(next,"sources",new JSONArray(before.root.optJSONArray("sources").toString()));}catch(Exception e){throw new IllegalStateException(e);}
        edit.accept(next);boolean collection=section!=1;boolean metadata=section!=2&&!before.root.optJSONObject("ui").optJSONObject("accepted").toString().equals(next.optJSONObject("ui").optJSONObject("accepted").toString());
        SavedState.library(next);State candidate=new State(next,before,collection,metadata);persist(file,next);state=candidate;firstIndexed=before.root.optJSONArray("tracks").length()==0&&next.optJSONArray("tracks").length()>0;
    }signal();scheduleBackup(firstIndexed);}
    /** Scan counters are transient; they do not rewrite the collection on disk. */
    public void progressSource(String id,Consumer<JSONObject> edit){if(recoveryRequired)return;synchronized(writes){State old=state;JSONObject next=shallow(old.root);try{put(next,"sources",new JSONArray(old.root.optJSONArray("sources").toString()));}catch(Exception e){throw new IllegalStateException(e);}for(JSONObject s:list(next.optJSONArray("sources")))if(s.optString("id").equals(id))edit.accept(s);state=new State(next,old,false,false);}signal();}
    public JSONObject compactSession(){return PlaybackService.compact(savedSession);}
    public JSONObject session(){JSONObject s=savedSession;return s==null?null:copy(s);}
    /** Coalesced, small playback-only checkpoints, never a library transaction. */
    public void checkpoint(JSONObject session){if(recoveryRequired)return;synchronized(checkpoints){pendingSession=session;savedSession=session;if(checkpointQueued)return;checkpointQueued=true;}checkpoints.execute(()->{for(;;){JSONObject next;synchronized(checkpoints){next=pendingSession;pendingSession=null;if(next==null){checkpointQueued=false;return;}}try{if(archiveSession){preserve(sessionFile,"session.recovery.json");archiveSession=false;}persist(sessionFile,next);}catch(Exception e){android.util.Log.e("Zicmu","Playback checkpoint failed",e);MainActivity.message("Playback context could not be saved.");}}});}
    public void cleanMetadataInBackground(){if(recoveryRequired||state.root.optInt("metadataPolicyVersion")>=Metadata.RETENTION_POLICY_VERSION)return;new Thread(()->{try{updateMetadata(d->{JSONObject ui=d.optJSONObject("ui");for(String section:new String[]{"accepted","previousMetadata"}){JSONObject map=ui.optJSONObject(section);for(Iterator<String> ids=map.keys();ids.hasNext();){String id=ids.next();put(map,id,Metadata.minimal(payloads.expand(map.optJSONObject(id))));}}JSONObject cache=d.optJSONObject("cache");for(Iterator<String> ids=cache.keys();ids.hasNext();){String id=ids.next();put(cache,id,Metadata.compactCache(payloads.expand(cache.optJSONObject(id))));}Identification.trim(cache,64,"createdAt");Identification.trim(d.optJSONObject("fingerprints"),64,"createdAt");d.remove("lookupCache");put(d,"metadataPolicyVersion",Metadata.RETENTION_POLICY_VERSION);});prunePayloads();}catch(Exception e){android.util.Log.w("Zicmu","Metadata cleanup will retry at next launch",e);}},"MetadataCleanup").start();}
    private static void persist(AtomicFile file,JSONObject data){FileOutputStream out=null;try{byte[] bytes=data.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);if(bytes.length>64L*1024*1024)throw new IOException("Saved state exceeds 64 MiB");out=file.startWrite();out.write(bytes);out.flush();out.getFD().sync();file.finishWrite(out);File base=file.getBaseFile(),pending=new File(base.getPath()+".new");if(!base.isFile()||base.length()!=bytes.length||pending.exists())throw new IOException("Atomic commit did not complete");out=null;}catch(Exception e){try{if(out!=null)file.failWrite(out);}catch(RuntimeException ignored){}throw new PersistenceException("Cannot save locally",e);}}
    public void artworkChanged(){if(recoveryRequired)return;synchronized(writes){State old=state;state=new State(old.root,old,false,true);}signal();}
    public void signal(){for(Runnable r:observers)try{r.run();}catch(RuntimeException e){android.util.Log.w("Zicmu","Interface observer failed",e);}}
    private static boolean available(State s,JSONObject t){if(t==null||!t.optBoolean("readable",true))return false;for(JSONObject m:list(t.optJSONArray("members"))){JSONObject source=s.sources.get(m.optString("source"));if(source!=null&&Set.of("ready","refreshing").contains(source.optString("status")))return true;}return false;}
    public List<Integer> playbackIds(JSONArray ids,int chosen){return playbackIds(ids,chosen,false);}
    public List<Integer> playbackIds(JSONArray ids,int chosen,boolean random){State s=state;Set<Integer> down=pendingDown==null?s.down:pendingDown;JSONArray eligible=new JSONArray();if(ids!=null)for(int i=0;i<ids.length();i++){int id=ids.optInt(i);if(TrackVotes.eligible(available(s,s.tracks.get(id)),random,down.contains(id)))eligible.put(id);}if(!skipDuplicates()){List<Integer> result=new ArrayList<>();for(int i=0;i<eligible.length();i++)result.add(eligible.optInt(i));return result;}JSONObject accepted=s.root.optJSONObject("ui").optJSONObject("accepted");return DuplicateTracks.unique(eligible,chosen,s.tracks::get,id->accepted.optJSONObject(""+id));}

    public boolean available(JSONObject t){return available(state,t);}
    public Uri uri(JSONObject t){State s=state;for(JSONObject m:list(t.optJSONArray("members"))){JSONObject source=s.sources.get(m.optString("source"));if(source!=null&&Set.of("ready","refreshing").contains(source.optString("status")))return Uri.parse(m.optString("uri"));}throw new IllegalStateException("This file folder is unavailable.");}
    public static String documentKey(Uri u){return u.getAuthority()+":"+DocumentsContract.getDocumentId(u);}
    public String stateForUi(){return stateForUi(-1,-1);}
    public String stateForUi(long collection,long metadata){State s=state;JSONObject source=s.root.optJSONObject("ui"),ui=o();for(String key:new String[]{"albumOrganization","likes","dislikes","likedAt","playlists","lookupEnabled","skipDuplicates"})if(source.has(key))put(ui,key,source.opt(key));put(ui,"collectionRevision",s.collection);put(ui,"metadataRevision",s.metadata);put(ui,"revision",s.revision);
        if(metadata!=s.metadata){JSONObject accepted=o();Set<String> keys=PlayerApp.covers.availableKeys();JSONObject map=source.optJSONObject("accepted");for(Iterator<String> ids=map.keys();ids.hasNext();){String id=ids.next();JSONObject stored=map.optJSONObject(id),m=Metadata.exported(stored);for(String flag:new String[]{"stale","imported","releaseId","releaseKind","coverGroupId"})if(stored.has(flag))put(m,flag,stored.opt(flag));JSONObject art=m.optJSONObject("artwork");if(art!=null){String key=PlayerApp.covers.key(art);put(art,"cacheKey",key);put(art,"available",keys.contains(key));}put(accepted,id,m);}put(ui,"accepted",accepted);JSONObject undo=o(),previous=source.optJSONObject("previousMetadata");if(previous!=null)for(Iterator<String> ids=previous.keys();ids.hasNext();)put(undo,ids.next(),true);put(ui,"previousMetadata",undo);}
        put(ui,"identificationActiveIds",new JSONArray(identificationActivity.activeIds()));put(ui,"sources",s.root.optJSONArray("sources"));put(ui,"cache",s.root.optJSONObject("cache"));JSONObject statuses=s.root.optJSONObject("identificationStates");if(!transientIdentification.isEmpty()){statuses=copy(statuses);for(Map.Entry<Integer,JSONObject> failure:transientIdentification.entrySet())put(statuses,""+failure.getKey(),failure.getValue());}put(ui,"identificationStates",statuses);put(ui,"job",job());put(ui,"session",PlaybackService.instance==null?compactSession():PlaybackService.instance.sessionCopy());JSONObject result=o("model",ui);
        if(collection!=s.collection){JSONArray tracks=new JSONArray();for(JSONObject input:list(s.root.optJSONArray("tracks"))){JSONObject t=o();for(String key:new String[]{"id","name","duration","sizeBytes","size","modified","type","revision","readable","reason","lastSource","lastFolder","missing","firstIndexed"})if(input.has(key))put(t,key,input.opt(key));JSONObject member=input.optJSONArray("members")==null?null:input.optJSONArray("members").optJSONObject(0);if(member!=null){put(t,"source",member.optString("source"));put(t,"folder",member.optString("path"));}JSONArray members=new JSONArray();for(JSONObject m:list(input.optJSONArray("members")))members.put(o("source",m.optString("source"),"path",m.optString("path")));put(t,"members",members);put(t,"available",available(s,input));tracks.put(t);}put(result,"tracks",tracks);put(result,"folders",s.root.optJSONArray("folders"));}
        return result.toString();
    }
}
