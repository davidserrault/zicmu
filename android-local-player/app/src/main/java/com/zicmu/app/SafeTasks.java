package com.zicmu.app;

import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

/** Expected background-operation failures never escape into Android's fatal handler. */
final class SafeTasks {
    private static final AtomicLong lastStorageNotice=new AtomicLong();
    static ExecutorService single(String name){return fixed(1,name);}
    static ExecutorService fixed(int count,String name){
        return new ThreadPoolExecutor(count,count,0L,TimeUnit.MILLISECONDS,new LinkedBlockingQueue<Runnable>(),r->{Thread t=new Thread(r,name);t.setDaemon(false);return t;}){
            @Override public void execute(Runnable task){super.execute(()->{try{task.run();}catch(CancellationException ignored){}catch(PersistenceException e){report(name,e);}catch(RuntimeException e){android.util.Log.e("Zicmu",name+" operation failed",e);MainActivity.message("The operation could not be completed. Please try again.");}});}
        };
    }
    static void report(String name,PersistenceException error){
        android.util.Log.e("Zicmu",name+" could not save local changes",error);
        long now=System.currentTimeMillis(),previous=lastStorageNotice.get();
        if(now-previous>5000&&lastStorageNotice.compareAndSet(previous,now))MainActivity.message("Changes could not be saved. Check available storage and try again.");
    }
    private SafeTasks(){}
}
