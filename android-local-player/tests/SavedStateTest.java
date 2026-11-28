import com.zicmu.app.SavedState;
import org.json.*;
import java.nio.file.*;
import java.util.*;

public final class SavedStateTest {
    private static int checks;
    private static void check(boolean value,String message){if(!value)throw new AssertionError(message);checks++;System.out.println("PASS "+message);}
    private static JSONObject copy(JSONObject value){return new JSONObject(value.toString());}
    private static void reject(Runnable work,String message){try{work.run();throw new AssertionError(message);}catch(IllegalArgumentException expected){check(true,message);}}
    private static JSONObject fixture(){return new JSONObject("{\"version\":1,\"nextId\":2,\"sources\":[{\"id\":\"s\",\"tree\":\"content://com.android.externalstorage.documents/tree/primary%3AMusic\",\"doc\":\"primary:Music\",\"name\":\"Music\",\"status\":\"ready\"}],\"tracks\":[{\"id\":1,\"name\":\"One.wav\",\"members\":[{\"source\":\"s\",\"uri\":\"content://com.android.externalstorage.documents/document/primary%3AMusic%2FOne.wav\",\"path\":\"\"}],\"embeddedTitle\":null}],\"ui\":{\"accepted\":{},\"playlists\":[{\"id\":\"p\",\"name\":\"Playlist\",\"tracks\":[1],\"artworkSeed\":\"zicmu-playlist:p:chosen\",\"createdTime\":1,\"updatedTime\":2,\"added\":{\"1\":1}}]}}");}
    private static JSONObject queue(){return new JSONObject("{\"queue\":[{\"id\":\"q\",\"trackId\":1}],\"index\":0,\"position\":24,\"playing\":true,\"shuffle\":false,\"repeat\":\"off\"}");}
    public static void main(String[] args)throws Exception{
        JSONObject normalized=SavedState.library(fixture());
        check(normalized.getJSONArray("folders").length()==0,"Missing optional folder list receives a safe empty default");
        check(normalized.getJSONObject("ui").getJSONObject("previousMetadata").length()==0,"Missing undo map receives a safe default");
        check(normalized.getJSONObject("cache").length()==0&&normalized.getJSONObject("fingerprints").length()==0,"Missing operational caches receive safe defaults");
        check(normalized.getJSONObject("ui").getJSONArray("likes").length()==0&&normalized.getJSONObject("ui").getJSONArray("dislikes").length()==0,"Missing vote arrays migrate safely");
        check(normalized.getJSONArray("tracks").getJSONObject(0).isNull("embeddedTitle"),"Existing null embedded tags remain compatible");
        JSONObject playlist=normalized.getJSONObject("ui").getJSONArray("playlists").getJSONObject(0);
        check(playlist.getString("artworkSeed").equals("zicmu-playlist:p:chosen")&&playlist.getJSONObject("added").getInt("1")==1,"Playlist artwork and creation/addition metadata survive validation");
        JSONObject nullable=fixture();nullable.put("cache",JSONObject.NULL);nullable.getJSONObject("ui").put("previousMetadata",JSONObject.NULL);check(SavedState.library(nullable).getJSONObject("cache").length()==0,"Null optional cache/undo objects migrate safely");
        JSONObject root=fixture();root.put("ui",JSONObject.NULL);reject(()->SavedState.library(root),"A null required UI object is rejected before indexing");
        JSONObject noTracks=fixture();noTracks.remove("tracks");reject(()->SavedState.library(noTracks),"Missing required tracks are not silently replaced");
        JSONObject ids=fixture();ids.getJSONObject("ui").getJSONObject("accepted").put("not-an-id",new JSONObject());reject(()->SavedState.library(ids),"Nonnumeric accepted identifiers are rejected before integer parsing");
        JSONObject duplicate=fixture();duplicate.getJSONArray("tracks").put(copy(duplicate.getJSONArray("tracks").getJSONObject(0)));reject(()->SavedState.library(duplicate),"Duplicate track identifiers are rejected");
        JSONObject negative=fixture();negative.getJSONArray("tracks").getJSONObject(0).put("id",-1);reject(()->SavedState.library(negative),"Negative track identifiers are rejected");
        JSONObject fractional=fixture();fractional.getJSONArray("tracks").getJSONObject(0).put("id",1.5);reject(()->SavedState.library(fractional),"Fractional track identifiers are rejected");
        JSONObject member=fixture();member.getJSONArray("tracks").getJSONObject(0).getJSONArray("members").put("wrong");reject(()->SavedState.library(member),"Invalid membership records are rejected");
        JSONObject future=fixture();future.put("version",99);reject(()->SavedState.library(future),"Unsupported future private schemas are rejected");
        JSONObject badArt=fixture();badArt.getJSONObject("ui").getJSONArray("playlists").getJSONObject(0).put("artworkSeed","a".repeat(201));reject(()->SavedState.library(badArt),"Oversized playlist artwork seeds are rejected");
        JSONObject old=fixture();JSONObject oldTrack=old.getJSONArray("tracks").getJSONObject(0);oldTrack.remove("members");oldTrack.put("source","s");oldTrack.put("uri","content://local/one");oldTrack.put("folder","Album");check(SavedState.library(old).getJSONArray("tracks").getJSONObject(0).getJSONArray("members").getJSONObject(0).getString("path").equals("Album"),"Legacy single-source membership is normalized");
        JSONObject next=fixture();next.put("nextId",1);check(SavedState.library(next).getInt("nextId")==2,"A stale nextId is raised above existing identifiers");
        JSONObject session=SavedState.session(queue(),Set.of(1));check(!session.getBoolean("playing")&&session.getDouble("position")==24,"Saved playback resumes paused while retaining position");
        check(session.getJSONArray("base").getString(0).equals("q"),"Legacy missing base order is rebuilt without changing the queue");
        JSONObject noQueue=queue();noQueue.put("queue",JSONObject.NULL);reject(()->SavedState.session(noQueue,Set.of(1)),"Null saved queue is rejected independently of library data");
        JSONObject unknown=queue();unknown.getJSONArray("queue").getJSONObject(0).put("trackId",9);reject(()->SavedState.session(unknown,Set.of(1)),"A saved queue cannot reference an unknown track");
        JSONObject outside=queue();outside.put("index",2);reject(()->SavedState.session(outside,Set.of(1)),"Saved queue index must be in range");
        JSONObject partial=queue();partial.put("index",0.5);reject(()->SavedState.session(partial,Set.of(1)),"Saved queue index must be an integer");
        JSONObject time=queue();time.put("position",-1);reject(()->SavedState.session(time,Set.of(1)),"Negative saved playback time is rejected");
        JSONObject twice=queue();twice.getJSONArray("queue").put(copy(twice.getJSONArray("queue").getJSONObject(0)));reject(()->SavedState.session(twice,Set.of(1)),"Duplicate saved queue entry IDs are rejected");
        JSONObject repeat=queue();repeat.put("repeat","invalid");reject(()->SavedState.session(repeat,Set.of(1)),"Invalid repeat state is rejected");
        if(args.length>0){JSONObject actual=new JSONObject(Files.readString(Path.of(args[0])));String before=actual.getJSONObject("ui").getJSONObject("accepted").toString();int count=actual.getJSONArray("tracks").length();SavedState.library(actual);check(actual.getJSONArray("tracks").length()==count&&actual.getJSONObject("ui").getJSONObject("accepted").toString().equals(before),"Existing 1.7.1 emulator library validates without losing tracks or accepted metadata");}
        System.out.println(checks+" saved-state checks passed");
    }
}
