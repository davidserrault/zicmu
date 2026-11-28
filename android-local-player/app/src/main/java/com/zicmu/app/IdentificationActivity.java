package com.zicmu.app;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

/** Live work only: reference counts allow nested identification and artwork retrieval. */
public final class IdentificationActivity {
    private final ConcurrentHashMap<Integer,Integer> counts=new ConcurrentHashMap<>();
    public boolean begin(int id){if(id<=0)return false;AtomicBoolean changed=new AtomicBoolean();counts.compute(id,(key,count)->{if(count==null)changed.set(true);return count==null?1:count+1;});return changed.get();}
    public boolean end(int id){AtomicBoolean changed=new AtomicBoolean();counts.computeIfPresent(id,(key,count)->{if(count<=1){changed.set(true);return null;}return count-1;});return changed.get();}
    public Set<Integer> activeIds(){return new HashSet<>(counts.keySet());}
}
