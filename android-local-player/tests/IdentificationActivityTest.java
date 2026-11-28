import com.zicmu.app.IdentificationActivity;
import java.util.*;
import java.util.concurrent.*;

public final class IdentificationActivityTest {
    static int checks;
    static void check(boolean condition,String message){if(!condition)throw new AssertionError(message);checks++;System.out.println("PASS "+message);}
    public static void main(String[] args)throws Exception{
        IdentificationActivity activity=new IdentificationActivity();
        check(activity.activeIds().isEmpty(),"No live work means no active tracks");
        check(!activity.begin(0)&&activity.activeIds().isEmpty(),"Invalid identifiers cannot create activity");
        check(activity.begin(1)&&activity.activeIds().equals(Set.of(1)),"Starting work publishes the active track once");
        check(!activity.begin(1)&&activity.activeIds().equals(Set.of(1)),"Nested cover retrieval does not publish a duplicate start");
        check(!activity.end(1)&&activity.activeIds().equals(Set.of(1)),"Nested completion does not clear outer identification");
        check(activity.end(1)&&activity.activeIds().isEmpty(),"Final completion clears active state");
        check(!activity.end(1)&&activity.activeIds().isEmpty(),"Repeated completion is harmless");
        try{activity.begin(2);throw new CancellationException();}catch(CancellationException expected){}finally{activity.end(2);}
        check(activity.activeIds().isEmpty(),"Cancellation finally cleanup clears the active track");
        try{activity.begin(3);throw new IllegalStateException();}catch(IllegalStateException expected){}finally{activity.end(3);}
        check(activity.activeIds().isEmpty(),"Failure finally cleanup clears the active track");
        activity.begin(4);Set<Integer> snapshot=activity.activeIds();snapshot.clear();check(activity.activeIds().equals(Set.of(4)),"UI snapshots cannot mutate native activity state");activity.end(4);
        CountDownLatch started=new CountDownLatch(20),release=new CountDownLatch(1);ExecutorService workers=Executors.newFixedThreadPool(20);List<Future<?>> jobs=new ArrayList<>();
        for(int i=0;i<20;i++)jobs.add(workers.submit(()->{activity.begin(5);started.countDown();try{release.await();}catch(InterruptedException e){Thread.currentThread().interrupt();}finally{activity.end(5);}}));
        started.await();check(activity.activeIds().equals(Set.of(5)),"Concurrent nested starts retain one active ID");release.countDown();for(Future<?> job:jobs)job.get();workers.shutdown();check(activity.activeIds().isEmpty(),"Balanced concurrent lifetimes leave no stuck activity");
        System.out.println(checks+" live identification activity checks passed");
    }
}
