# Framework components are instantiated from the manifest. Their callbacks can optimize.
-keep,allowoptimization class com.zicmu.app.PlayerApp { public <init>(); }
-keep,allowoptimization class com.zicmu.app.MainActivity { public <init>(); }
-keep,allowoptimization class com.zicmu.app.LogoEntryActivity { public <init>(); }
-keep,allowoptimization class com.zicmu.app.PlaybackService { public <init>(); }
# WebView looks up annotated methods by name; retain only this dynamic boundary.
-keepattributes RuntimeVisibleAnnotations,AnnotationDefault,SourceFile,LineNumberTable
-keepclassmembers,allowoptimization class * {
    @android.webkit.JavascriptInterface <methods>;
}
# JNI exports use Java_com_zicmu_app_Fingerprint_* symbols.
-keepclasseswithmembernames,includedescriptorclasses class * { native <methods>; }
-allowaccessmodification
-repackageclasses 'com.zicmu.app.internal'
