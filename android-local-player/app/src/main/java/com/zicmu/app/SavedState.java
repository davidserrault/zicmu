package com.zicmu.app;

import org.json.*;
import java.util.*;

/** Structural validation before indexing or committing private state. No Android I/O. */
public final class SavedState {
    private static void put(JSONObject o,String key,Object value){try{o.put(key,value);}catch(JSONException e){throw new IllegalArgumentException(e);}}
    private static JSONObject object(JSONObject root,String key,boolean required){Object value=root.opt(key);if(value instanceof JSONObject)return (JSONObject)value;if((!root.has(key)||root.isNull(key))&&!required){JSONObject result=new JSONObject();put(root,key,result);return result;}throw new IllegalArgumentException("Invalid saved "+key+" object");}
    private static JSONArray array(JSONObject root,String key,boolean required){Object value=root.opt(key);if(value instanceof JSONArray)return (JSONArray)value;if((!root.has(key)||root.isNull(key))&&!required){JSONArray result=new JSONArray();put(root,key,result);return result;}throw new IllegalArgumentException("Invalid saved "+key+" list");}
    private static String string(JSONObject o,String key,boolean required){Object value=o.opt(key);if(value instanceof String&&(!required||!((String)value).isBlank()))return (String)value;if(!required&&!o.has(key))return "";throw new IllegalArgumentException("Invalid saved "+key+" text");}
    private static int id(Object value){if(!(value instanceof Number))throw new IllegalArgumentException("Invalid saved track identifier");double n=((Number)value).doubleValue();if(n<1||n>=Integer.MAX_VALUE||n!=Math.rint(n))throw new IllegalArgumentException("Invalid saved track identifier");return (int)n;}
    private static void objects(JSONArray values,java.util.function.Consumer<JSONObject> check){for(int i=0;i<values.length();i++){JSONObject o=values.optJSONObject(i);if(o==null)throw new IllegalArgumentException("Invalid saved list item");check.accept(o);}}
    private static void numericMap(JSONObject values){for(Iterator<String> it=values.keys();it.hasNext();){String key=it.next();try{if(Integer.parseInt(key)<1)throw new NumberFormatException();}catch(NumberFormatException e){throw new IllegalArgumentException("Invalid saved metadata track identifier");}if(!(values.opt(key) instanceof JSONObject))throw new IllegalArgumentException("Invalid saved metadata record");}}
    private static void integerList(JSONArray values){for(int i=0;i<values.length();i++)id(values.opt(i));}
    public static JSONObject library(JSONObject root){
        if(root==null)throw new IllegalArgumentException("Saved library is missing");
        int version=root.optInt("version",1);if(version!=1)throw new IllegalArgumentException("Unsupported saved library version");put(root,"version",1);
        JSONObject ui=object(root,"ui",true);JSONArray sources=array(root,"sources",true),tracks=array(root,"tracks",true);JSONArray folders=array(root,"folders",false);objects(folders,f->{string(f,"source",true);string(f,"path",false);string(f,"name",true);});
        Set<String> sourceIds=new HashSet<>();objects(sources,s->{String key=string(s,"id",true);if(!sourceIds.add(key))throw new IllegalArgumentException("Duplicate saved source identifier");string(s,"tree",true);string(s,"doc",true);string(s,"name",true);if(!s.has("status"))put(s,"status","new");else string(s,"status",true);});
        Set<Integer> trackIds=new HashSet<>();int[] largest={0};objects(tracks,t->{int key=id(t.opt("id"));if(!trackIds.add(key))throw new IllegalArgumentException("Duplicate saved track identifier");largest[0]=Math.max(largest[0],key);string(t,"name",true);JSONArray members;
            if(!t.has("members")&&t.opt("source") instanceof String&&t.opt("uri") instanceof String){members=new JSONArray();JSONObject m=new JSONObject();put(m,"source",t.optString("source"));put(m,"uri",t.optString("uri"));put(m,"path",t.optString("folder"));members.put(m);put(t,"members",members);}else members=array(t,"members",true);
            objects(members,m->{string(m,"source",true);string(m,"uri",true);if(!m.has("path"))put(m,"path","");else string(m,"path",false);});
            if(!t.has("readable"))put(t,"readable",true);else if(!(t.opt("readable") instanceof Boolean))throw new IllegalArgumentException("Invalid saved readability");
        });
        int next=root.optInt("nextId",largest[0]+1);if(next<=largest[0])next=largest[0]+1;if(next<=0||next==Integer.MAX_VALUE)throw new IllegalArgumentException("Saved track identifiers exhausted");put(root,"nextId",next);
        numericMap(object(ui,"accepted",true));numericMap(object(ui,"previousMetadata",false));
        integerList(array(ui,"likes",false));integerList(array(ui,"dislikes",false));object(ui,"sorts",false);object(ui,"likedAt",false);
        Set<String> playlists=new HashSet<>();objects(array(ui,"playlists",false),p->{String key=string(p,"id",true);if(!playlists.add(key))throw new IllegalArgumentException("Duplicate saved playlist identifier");string(p,"name",true);integerList(array(p,"tracks",true));if(p.has("artworkSeed")&&(!(p.opt("artworkSeed") instanceof String)||p.optString("artworkSeed").length()>200))throw new IllegalArgumentException("Invalid saved playlist artwork");if(p.has("added"))object(p,"added",true);});
        if(ui.has("albumOrganization")){JSONObject organization=object(ui,"albumOrganization",false);for(String part:new String[]{"aliases","assignments","labels","orders"})object(organization,part,false);if(organization.has("previous"))object(organization,"previous",false);}
        for(String key:new String[]{"lookupEnabled","skipDuplicates"}){if(!ui.has(key))put(ui,key,true);else if(!(ui.opt(key) instanceof Boolean))throw new IllegalArgumentException("Invalid saved "+key+" preference");}
        object(root,"cache",false);object(root,"fingerprints",false);for(String key:new String[]{"identificationStates","coverIndex","lookupCache"})if(root.has(key))object(root,key,false);
        Object job=root.opt("job");if(job!=null&&job!=JSONObject.NULL){if(!(job instanceof JSONObject))throw new IllegalArgumentException("Invalid saved identification job");JSONObject j=(JSONObject)job;string(j,"id",true);integerList(array(j,"ids",true));integerList(array(j,"done",true));object(j,"states",true);string(j,"status",true);}
        return root;
    }
    public static JSONObject session(JSONObject value,Set<Integer> known){
        if(value==null)return null;JSONArray queue=array(value,"queue",true);if(queue.length()==0)return null;Set<String> entries=new HashSet<>();
        objects(queue,q->{String entry=string(q,"id",true);if(!entries.add(entry))throw new IllegalArgumentException("Duplicate saved queue entry");int track=id(q.opt("trackId"));if(!known.contains(track))throw new IllegalArgumentException("Saved queue contains an unknown file");});
        Object raw=value.opt("index");if(!(raw instanceof Number)||((Number)raw).doubleValue()!=Math.rint(((Number)raw).doubleValue()))throw new IllegalArgumentException("Invalid saved queue position");int index=((Number)raw).intValue();if(index<0||index>=queue.length())throw new IllegalArgumentException("Saved queue position is outside its list");
        double position=value.optDouble("position",0);if(!Double.isFinite(position)||position<0)throw new IllegalArgumentException("Invalid saved playback time");
        String repeat=value.optString("repeat","off");if(!Set.of("off","one","all").contains(repeat))throw new IllegalArgumentException("Invalid saved repeat mode");
        if(value.has("shuffle")&&!(value.opt("shuffle") instanceof Boolean))throw new IllegalArgumentException("Invalid saved shuffle mode");
        if(!value.has("base")){JSONArray base=new JSONArray();for(int i=0;i<queue.length();i++)base.put(queue.optJSONObject(i).optString("id"));put(value,"base",base);}else{JSONArray base=array(value,"base",true);for(int i=0;i<base.length();i++)if(!(base.opt(i) instanceof String))throw new IllegalArgumentException("Invalid saved queue order");}
        if(value.has("history")){JSONArray history=array(value,"history",true);for(int i=0;i<history.length();i++)if(!(history.opt(i) instanceof String))throw new IllegalArgumentException("Invalid saved playback history");}
        put(value,"position",position);put(value,"playing",false);put(value,"shuffle",value.optBoolean("shuffle"));put(value,"repeat",repeat);return value;
    }
    private SavedState(){}
}
