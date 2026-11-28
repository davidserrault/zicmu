package com.zicmu.app;

import org.json.*;
import java.util.*;

/** Existing likes are positive votes; a track can have at most one vote. */
public final class TrackVotes {
    public static Set<Integer> ids(JSONArray array){Set<Integer> result=new LinkedHashSet<>();if(array!=null)for(int i=0;i<array.length();i++){int id=array.optInt(i);if(id>0)result.add(id);}return result;}
    public static void normalize(JSONObject ui){Set<Integer> down=ids(ui.optJSONArray("dislikes")),up=ids(ui.optJSONArray("likes"));up.removeAll(down);try{ui.put("likes",new JSONArray(up));ui.put("dislikes",new JSONArray(down));}catch(JSONException e){throw new IllegalArgumentException(e);}}
    public static boolean eligible(boolean available,boolean random,boolean down){return available&&(!random||!down);}
    private TrackVotes(){}
}
