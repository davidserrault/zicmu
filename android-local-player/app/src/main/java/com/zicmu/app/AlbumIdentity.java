package com.zicmu.app;
import org.json.*;
import java.util.*;

/** Shared-release grouping, with title + cover evidence for imported compact backups. */
public final class AlbumIdentity {
    private static int find(Map<Integer,Integer> parent,int id){int root=id;while(parent.get(root)!=root)root=parent.get(root);while(id!=root){int next=parent.get(id);parent.put(id,root);id=next;}return root;}
    public static Map<Integer,String> keys(List<JSONObject> tracks,JSONObject accepted,JSONObject org){
        Map<Integer,Integer> parent=new HashMap<>();Map<Integer,String> legacy=new HashMap<>();Map<String,Integer> tokens=new HashMap<>();
        for(JSONObject track:tracks){int id=track.optInt("id");JSONObject m=accepted.optJSONObject(""+id);if(m==null||m.optBoolean("stale")||m.optString("title").isBlank()||m.optString("album").isBlank())continue;
            parent.put(id,id);String title=AlbumOrganization.normalize(m.optString("album")),artist=credit(m),base=AlbumOrganization.key(m.optString("album"),artist);legacy.put(id,base);
            List<String> evidence=new ArrayList<>();evidence.add("name:"+base);
            String release=m.optString("releaseId"),group=m.optString("coverGroupId");if(!release.isBlank())evidence.add(m.optString("releaseKind","release")+":"+release);if(!group.isBlank())evidence.add("group:"+group);
            JSONObject artwork=m.optJSONObject("artwork");String hash=artwork==null?"":artwork.optString("sha256",artwork.optString("cacheKey"));if(ArtworkArchive.validHash(hash))evidence.add("cover:"+title+"\u0000"+hash);
            for(String token:evidence){Integer other=tokens.putIfAbsent(token,id);if(other!=null){int a=find(parent,id),b=find(parent,other);if(a!=b)parent.put(a,b);}}
        }
        Map<Integer,Integer> chosen=new HashMap<>();for(int id:legacy.keySet()){int root=find(parent,id);Integer old=chosen.get(root);if(old==null||priority(org,legacy.get(id))<priority(org,legacy.get(old))||priority(org,legacy.get(id))==priority(org,legacy.get(old))&&id<old)chosen.put(root,id);}
        Map<Integer,String> result=new HashMap<>();for(int id:legacy.keySet())result.put(id,legacy.get(chosen.get(find(parent,id))));return result;
    }
    private static int priority(JSONObject org,String key){for(String field:new String[]{"labels","orders","aliases"}){JSONObject values=org.optJSONObject(field);if(values!=null&&values.has(key))return 0;}return 1;}
    public static String credit(JSONObject metadata){if(metadata==null)return "Unknown artist";String group=metadata.optString("group");if(!group.isBlank())return group;String artist=metadata.optString("artist");return artist.isBlank()?"Unknown artist":artist;}
    private AlbumIdentity(){}
}
