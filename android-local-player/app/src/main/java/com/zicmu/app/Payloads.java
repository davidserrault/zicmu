package com.zicmu.app;

import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import static com.zicmu.app.Store.*;

/** Read-only compatibility with complete API payloads written by versions 1.1–1.2. */
final class Payloads {
    static final String REF="__zicmu_private_payload_v1";
    private final File directory;
    private boolean cleanupPreparing;
    Payloads(File files){directory=new File(files,"metadata-payloads");}
    private boolean reference(JSONObject value){return value!=null&&value.optString(REF).matches("[a-f0-9]{64}");}
    /** New metadata is already compact and requires no external JSON payload storage. */
    void pack(JSONObject object){}
    JSONObject expand(JSONObject value){if(value==null)return o();try{return (JSONObject)expanded(value,new HashSet<>());}catch(Exception e){throw new IllegalStateException("Saved information unavailable",e);}}
    private Object expanded(Object value,Set<String> visiting)throws Exception{
        if(value instanceof JSONObject){JSONObject input=(JSONObject)value;if(reference(input)){String key=input.optString(REF);if(!visiting.add(key))throw new IOException("Cyclic metadata reference");try{return expanded(read(key),visiting);}finally{visiting.remove(key);}}
            JSONObject result=o();for(Iterator<String> keys=input.keys();keys.hasNext();){String key=keys.next();if(!Metadata.excluded(key))put(result,key,expanded(input.opt(key),visiting));}return result;
        }if(value instanceof JSONArray){JSONArray input=(JSONArray)value,result=new JSONArray();for(int i=0;i<input.length();i++)result.put(expanded(input.opt(i),visiting));return result;}return value;
    }
    private JSONObject read(String key)throws Exception{File file=new File(directory,key+".json");if(file.length()>8L*1024*1024)throw new IOException("Legacy metadata too large");return new JSONObject(Files.readString(file.toPath(),StandardCharsets.UTF_8));}
    /** Compatibility with the old migration interface; no new large payloads are written. */
    synchronized Map<String,String> prepareCleanup(JSONObject snapshot){cleanupPreparing=true;return new HashMap<>();}
    synchronized void finishCleanup(){cleanupPreparing=false;}
    void activateCleanup(Map<String,String> replacements){}
    private void references(Object value,Set<String> ids){if(value instanceof JSONObject){JSONObject object=(JSONObject)value;if(reference(object)){ids.add(object.optString(REF));return;}for(Iterator<String> keys=object.keys();keys.hasNext();)references(object.opt(keys.next()),ids);}else if(value instanceof JSONArray){JSONArray array=(JSONArray)value;for(int i=0;i<array.length();i++)references(array.opt(i),ids);}}
    synchronized void prune(JSONObject data){if(cleanupPreparing)return;Set<String> keep=new HashSet<>();references(data,keep);File[] files=directory.listFiles();if(files!=null)for(File file:files)if(file.getName().endsWith(".json")&&!keep.contains(file.getName().replaceFirst("\\.json$","")))file.delete();}
}
