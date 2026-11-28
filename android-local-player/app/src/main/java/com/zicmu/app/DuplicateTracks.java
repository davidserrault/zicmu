package com.zicmu.app;
import org.json.*;
import java.util.*;
import java.util.function.IntFunction;
import static com.zicmu.app.Metadata.identityText;

/** Playback-only duplicates: either filename or current recording identity can match. */
public final class DuplicateTracks {
    private static List<String> keys(JSONObject track,JSONObject metadata){
        List<String> keys=new ArrayList<>();if(track==null)return keys;
        if(metadata!=null&&!metadata.optBoolean("stale")){
            String title=identityText(metadata.optString("title")),artist=identityText(metadata.optString("artist").isBlank()?metadata.optString("group"):metadata.optString("artist"));
            if(!title.isEmpty()&&!artist.isEmpty())keys.add("song:"+title+"\u0000"+artist);
        }
        String name=identityText(track.optString("name"));if(!name.isEmpty())keys.add("file:"+name);
        if(keys.isEmpty())keys.add("id:"+track.optInt("id"));return keys;
    }
    public static String key(JSONObject track,JSONObject metadata){List<String> values=keys(track,metadata);return values.isEmpty()?"":values.get(0);}
    private static int find(Map<Integer,Integer> parents,int id){int root=id;while(parents.get(root)!=root)root=parents.get(root);while(id!=root){int next=parents.get(id);parents.put(id,root);id=next;}return root;}
    public static List<Integer> unique(JSONArray ids,int chosen,IntFunction<JSONObject> tracks,IntFunction<JSONObject> accepted){
        Map<Integer,Integer> parents=new HashMap<>();Map<String,Integer> seen=new HashMap<>();List<Integer> order=new ArrayList<>();
        for(int i=0;i<ids.length();i++){
            int id=ids.optInt(i);JSONObject track=tracks.apply(id);if(track==null||parents.containsKey(id))continue;parents.put(id,id);order.add(id);
            for(String key:keys(track,accepted.apply(id))){Integer previous=seen.putIfAbsent(key,id);if(previous!=null){int left=find(parents,id),right=find(parents,previous);if(left!=right)parents.put(left,right);}}
        }
        Map<Integer,Integer> representatives=new LinkedHashMap<>();for(int id:order){int root=find(parents,id);if(!representatives.containsKey(root)||id==chosen)representatives.put(root,id);}return new ArrayList<>(representatives.values());
    }
    private DuplicateTracks(){}
}
