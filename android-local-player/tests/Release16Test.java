import com.zicmu.app.*;
import org.json.*;
import java.util.*;
import static com.zicmu.app.Metadata.object;
public final class Release16Test {
 static int checks;static void check(boolean value,String message){if(!value)throw new AssertionError(message);checks++;System.out.println("PASS "+message);}
 static JSONObject args(String operation,String album,Object...other){JSONObject value=object("operation",operation,"album",album);for(int i=0;i<other.length;i+=2)try{value.put(other[i].toString(),other[i+1]);}catch(Exception e){throw new RuntimeException(e);}return value;}
 public static void main(String[] ignored)throws Exception{
  check(AlbumOrganization.normalize("  Súnrise\u00a0 Deluxe  ").equals("sunrise deluxe"),"Album normalization handles Unicode spaces without unsupported Android regex flags");
  check(AlbumOrganization.key("AC/DC","Artist").equals("[\"ac/dc\",\"artist\"]"),"Album keys use the same slash representation as the screen across JSON runtimes");
  JSONArray tracks=new JSONArray();JSONObject accepted=object();for(int id=1;id<=7;id++){tracks.put(object("id",id,"name","File "+id,"members",new JSONArray().put(object("source","s"))));if(id<7)accepted.put(""+id,object("title","Track "+id,"artist",id>4?"Other":"Artist","album",id<=2?"Morning":id<=4?"Morning Deluxe":"Night","trackNumber",id%2+1));}
  JSONObject root=object("sources",new JSONArray().put(object("id","s")),"tracks",tracks,"ui",object("accepted",accepted));String target=AlbumOrganization.key("Morning","Artist"),source=AlbumOrganization.key("Morning Deluxe","Artist");String original=accepted.toString();
  check(AlbumOrganization.groups(root).size()==3,"Initial albums come from accepted local metadata");
  AlbumOrganization.mutate(root,args("merge",target,"source",source,"order",new JSONArray(List.of(1,2)),"sourceOrder",new JSONArray(List.of(3,4))));
  check(AlbumOrganization.groups(root).size()==2,"Merged source album disappears from the album collection");
  check(AlbumOrganization.groups(root).get(target).tracks.equals(List.of(1,2,3,4)),"Merge preserves displayed target order and appends displayed source order");
  check(accepted.toString().equals(original),"Album merging never changes accepted recording metadata");
  check(AlbumOrganization.resolve(root.getJSONObject("ui").getJSONObject("albumOrganization"),source).equals(target),"Old album links resolve to the merged destination");
  AlbumOrganization.mutate(root,args("add",target,"track",7));check(AlbumOrganization.groups(root).get(target).tracks.contains(7),"An unidentified local track can be added to an identified album");
  AlbumOrganization.mutate(root,args("move",target,"track",7,"delta",-1));check(AlbumOrganization.groups(root).get(target).tracks.equals(List.of(1,2,3,7,4)),"Inline order changes persist as album organization");
  JSONObject reloaded=new JSONObject(root.toString());check(AlbumOrganization.groups(reloaded).get(target).tracks.equals(List.of(1,2,3,7,4)),"Merged membership and order survive storage round trip");
  AlbumOrganization.mutate(root,args("undo",target));check(AlbumOrganization.groups(root).get(target).tracks.equals(List.of(1,2,3,4,7)),"Undo restores the prior album order");
  AlbumOrganization.mutate(root,args("reset",target));check(!root.getJSONObject("ui").getJSONObject("albumOrganization").getJSONObject("orders").has(target),"Reset returns to track-number ordering");
  accepted.getJSONObject("3").put("album","Fresh identification");check(AlbumOrganization.groups(root).get(target).tracks.contains(3),"An explicit merged track remains grouped after re-identification");
  try{AlbumOrganization.mutate(root,args("merge",target,"source",source));throw new AssertionError();}catch(IllegalArgumentException expected){check(true,"Merging a group into its own canonical destination is rejected");}
  try{AlbumOrganization.mutate(root,args("add",target,"track",999));throw new AssertionError();}catch(IllegalArgumentException expected){check(true,"Album additions cannot include files outside the selected index");}
  try{AlbumOrganization.mutate(root,args("move",target,"track",1,"delta",1,"order",new JSONArray(List.of(1,2))));throw new AssertionError();}catch(IllegalArgumentException expected){check(true,"A stale incomplete order cannot drop album members");}
  JSONArray candidates=new JSONArray();for(int c=0;c<20;c++){JSONArray releases=new JSONArray();for(int r=0;r<20;r++)releases.put(object("title",r<2?"Shared Album":"Edition "+r));candidates.put(object("title",c<3?"Same recording":"Recording "+c,"artist","Artist","releases",releases));}
  JSONObject choices=ReviewChoices.describe(candidates,-1,"",object("title","Recording 17","artist","Artist","album","Edition 19"));
  check(choices.getJSONArray("recordings").length()==18,"Native recording selector groups repeated title/artist pairs");
  check(choices.getInt("recording")==17,"Native correction can reach a recording beyond the old shortlist");
  check(choices.getJSONArray("albums").length()==19,"Native album selector hides duplicate album names");
  check(choices.getString("album").equals("17:19"),"Current album is selected using its original recording/edition indices");
  choices=ReviewChoices.describe(candidates,0,"0:18",null);check(choices.getString("album").equals("0:18"),"An explicit album selection remains selected");
  choices=ReviewChoices.describe(new JSONArray().put(object("title","No release","artist","Artist")),-1,"",null);check(choices.getJSONArray("albums").getJSONObject(0).getString("value").equals("0:-1"),"A recording without album data remains applicable");
  System.out.println(checks+" release 1.6 model checks passed");
 }
}
