package com.zicmu.app;
import android.app.Application;
public final class PlayerApp extends Application {
    public static MatchOptions matches;public static Store store; public static LibraryScanner library; public static Identification identification; public static CoverArt covers; public static MetadataTransfer transfer;
    @Override public void onCreate(){super.onCreate();java.util.Locale.setDefault(java.util.Locale.ENGLISH);android.app.LocaleManager locales=getSystemService(android.app.LocaleManager.class);if(!locales.getApplicationLocales().toLanguageTags().equals("en"))locales.setApplicationLocales(android.os.LocaleList.forLanguageTags("en"));matches=new MatchOptions(getFilesDir());store=new Store(this);library=new LibraryScanner(this,store);covers=new CoverArt(this,store);identification=new Identification(this,store);transfer=new MetadataTransfer(this,store);store.cleanMetadataInBackground();}
}
