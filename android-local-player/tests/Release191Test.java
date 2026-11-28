import com.zicmu.app.*;
import org.json.*;
import java.util.*;
import static com.zicmu.app.Metadata.object;
public final class Release191Test {
 static int checks;static void check(boolean ok,String text){if(!ok)throw new AssertionError(text);checks++;System.out.println("PASS "+text);}
 public static void main(String[] args)throws Exception{
  Map<Integer,JSONObject> tracks=new LinkedHashMap<>(),metas=new LinkedHashMap<>();for(int id=1;id<=6;id++)tracks.put(id,object("id",id,"name",id<=2?"Shared.mp3":"File "+id+".mp3","duration",id*10,"sizeBytes",id*100,"members",new JSONArray().put(object("source","s"))));
  metas.put(2,object("title","Song","artist","Artist"));metas.put(3,object("title","Sóng","artist","ARTIST"));metas.put(4,object("title","Song","artist","Other"));metas.put(5,object("title","Song","artist","Artist","stale",true));
  check(DuplicateTracks.unique(new JSONArray(List.of(1,2,3,4,5,6)),3,tracks::get,metas::get).equals(List.of(3,4,5,6)),"Filename OR identified values merge transitively and retain selected copy");
  check(DuplicateTracks.unique(new JSONArray(List.of(1,2)),0,tracks::get,metas::get).equals(List.of(1)),"Equal names match despite different sizes, durations and identification presence");
  check(DuplicateTracks.unique(new JSONArray(List.of(4,5,6)),0,tracks::get,metas::get).size()==3,"Different artists, stale metadata and different filenames stay separate");
  JSONObject accepted=object();for(int id=1;id<=6;id++){JSONObject m=object("title","Track "+id,"artist","Artist "+id,"album",id<=4?"Soundtrack":"Greatest Hits","trackNumber",id,"artwork",object("sha256",(id<=3?"a":id==4?"b":id==5?"c":"d").repeat(64)));if(id<=2)m.put("coverGroupId","shared-group");if(id==4)m.put("coverGroupId","separate-group");accepted.put(""+id,m);}
  JSONObject root=object("sources",new JSONArray().put(object("id","s")),"tracks",new JSONArray(tracks.values()),"ui",object("accepted",accepted));Map<String,AlbumOrganization.Group> albums=AlbumOrganization.groups(root);
  check(albums.size()==4,"Shared releases and same-title covers join compilations; unrelated same-title albums remain separate");AlbumOrganization.Group soundtrack=albums.values().stream().filter(g->g.tracks.contains(1)).findFirst().get();
  check(soundtrack.tracks.equals(List.of(1,2,3))&&soundtrack.artist.equals("Various artists"),"Compilation includes different track artists and imported artwork-only metadata");
  JSONObject org=object("assignments",object("3",AlbumOrganization.key("Manual","Custom")),"labels",object(AlbumOrganization.key("Manual","Custom"),object("title","Manual","artist","Custom")));root.getJSONObject("ui").put("albumOrganization",org);
  check(AlbumOrganization.groups(root).get(AlbumOrganization.key("Manual","Custom")).tracks.equals(List.of(3)),"Explicit manual assignments take precedence over automatic associations");
  accepted.getJSONObject("2").put("stale",true);check(!AlbumIdentity.keys(new ArrayList<>(tracks.values()),accepted,object()).containsKey(2),"Stale album identifications do not contribute grouping evidence");
  JSONArray choices=new JSONArray().put(object("title","Song","artist","Artist","score",.98,"releases",new JSONArray().put(object("title","Hits","id","hits")).put(object("title","Original Album","id","original"))));
  Metadata.AlbumLibrary library=new Metadata.AlbumLibrary(object("7",object("title","Other song","artist","Artist","album","Hits")));
  check(Metadata.preferred(choices,library,null,object("embeddedAlbum","Original Album")).release==1,"Embedded album tags select a returned edition ahead of an unrelated existing compilation");
  check(Metadata.preferred(choices,library,null,object("embeddedAlbum","Not returned")).release==0,"Unknown embedded albums fall back to collection-aware selection");
  System.out.println(checks+" release 1.9.1 model checks passed");
 }
}
