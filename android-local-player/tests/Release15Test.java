import com.zicmu.app.*;
import org.json.*;
import java.util.*;
import static com.zicmu.app.Metadata.object;
public final class Release15Test {
 static int checks;static void check(boolean value,String message){if(!value)throw new AssertionError(message);checks++;System.out.println("PASS "+message);}
 public static void main(String[] args)throws Exception{
  JSONObject old=object("likes",new JSONArray(List.of(3,1,3)));TrackVotes.normalize(old);
  check(old.getJSONArray("likes").toString().equals("[3,1]"),"Existing favorites become distinct positive votes in original order");
  check(old.getJSONArray("dislikes").length()==0,"Existing installations start without negative votes");
  JSONObject votes=object("likes",new JSONArray(List.of(1,2,0,-1)),"dislikes",new JSONArray(List.of(2,3,3)));
  TrackVotes.normalize(votes);check(votes.getJSONArray("likes").toString().equals("[1]"),"Positive and negative votes are mutually exclusive");
  check(votes.getJSONArray("dislikes").toString().equals("[2,3]"),"Negative votes are deduplicated and invalid IDs discarded");
  check(!TrackVotes.eligible(true,true,true),"Shuffle excludes every negative vote");
  check(TrackVotes.eligible(true,false,true),"Explicit normal playback of negative votes remains available");
  check(!TrackVotes.eligible(false,false,false),"Voting never restores an unavailable file");
  JSONArray candidates=new JSONArray();for(int c=0;c<3;c++){JSONArray editions=new JSONArray();for(int i=0;i<140;i++)editions.put(object("title",i==139?"  SHARED   ALBUM  ":"Album "+i,"trackNumber",c+1));candidates.put(object("title","Track "+c,"artist","Artist "+c,"score",1-c*.1,"releases",editions));}
  JSONObject found=MatchOptions.searchCandidates(candidates,"",0,"full");check(found.getInt("count")==140,"Same album names across editions and recordings appear once");
  check(found.getJSONArray("options").length()==100,"Distinct album choices retain bounded first page");
  check(MatchOptions.searchCandidates(candidates,"",1,"full").getJSONArray("options").length()==40,"Distinct later albums stay reachable");
  found=MatchOptions.searchCandidates(candidates,"shared album",0,"full");check(found.getInt("count")==1,"Album-name duplicate matching ignores case and repeated whitespace");
  check(found.getJSONArray("options").getJSONObject(0).getInt("candidate")==0,"Highest-ranked matching representative retains its original recording index");
  found=MatchOptions.searchCandidates(candidates,"artist 2",0,"full");check(found.getInt("count")==140&&found.getJSONArray("options").getJSONObject(0).getInt("candidate")==2,"Search evaluates every original candidate before deduplicating matching names");
  System.out.println(checks+" release 1.5 model checks passed");
 }
}
