package com.zicmu.app;

import org.json.JSONObject;

/** Host-side checks for revision reuse and lightweight tag parsing. */
public final class ScannerTest {
    private static int checks;
    private static void check(boolean condition,String message){if(!condition)throw new AssertionError(message);checks++;}
    public static void main(String[] args)throws Exception{
        JSONObject prior=new JSONObject().put("inspectionVersion",1).put("sizeBytes",100).put("modified",200).put("readable",true);
        check(LibraryScanner.reusable(prior,100,200),"Unchanged inspected file reuses duration and tags");
        check(!LibraryScanner.reusable(prior,101,200),"Changed size requires native inspection");
        check(!LibraryScanner.reusable(prior,100,201),"Changed modification time requires native inspection");
        check(!LibraryScanner.reusable(prior,100,0),"Unknown modification time cannot establish unchanged content");
        check(!LibraryScanner.reusable(prior,0,200),"Empty or unknown size requires inspection");
        prior.put("readable",false);
        check(!LibraryScanner.reusable(prior,100,200),"Unreadable files are retried so access can recover");
        prior.put("readable",true).remove("inspectionVersion");
        check(!LibraryScanner.reusable(prior,100,200),"Older records are inspected once for current minimum tags");
        check(!LibraryScanner.reusable(null,100,200),"New files are inspected");
        check(LibraryScanner.trackNumber("03/12")==3,"Track/total tag extracts positive track number");
        check(LibraryScanner.trackNumber(" 7 ")==7,"Simple track tag accepts surrounding whitespace");
        check(LibraryScanner.trackNumber(null)==0,"Missing track tag remains unknown");
        check(LibraryScanner.trackNumber("0/12")==0,"Zero track number remains unknown");
        check(LibraryScanner.trackNumber("-1")==0,"Negative track number remains unknown");
        check(LibraryScanner.trackNumber("bonus")==0,"Text track tag remains unknown");
        check(LibraryScanner.trackNumber("99999999999999999")==0,"Overflow remains unknown");
        System.out.println("PASS "+checks+" scanner reuse/tag checks");
    }
}
