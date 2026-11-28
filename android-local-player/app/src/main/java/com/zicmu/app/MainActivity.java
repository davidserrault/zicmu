package com.zicmu.app;

import android.app.*;
import android.content.*;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.window.*;
import org.json.*;
import java.lang.ref.WeakReference;
import java.util.ArrayDeque;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import static com.zicmu.app.Store.*;

public final class MainActivity extends Activity {
    private static WeakReference<MainActivity> current=new WeakReference<>(null);
    private static final java.util.concurrent.atomic.AtomicLong VIEW_SEQUENCE=new java.util.concurrent.atomic.AtomicLong();
    private static final Set<String> ROUTES=Set.of("first-use","collection","sources","folder","search","playlists","playlist","editor","player","queue","details","identify","review","settings","albums","album");
    private static final int MAX_NAVIGATION_BYTES=16384,MAX_AUTOMATIC_RECOVERIES=2;
    private static final long RECOVERY_WINDOW_MS=60000;
    private volatile WebView web;
    private FrameLayout host;
    private ZicmuAppearance appearance;
    private LauncherLogos logos;
    private final Map<String,NativeSearchField> searchFields=new java.util.LinkedHashMap<>();
    private boolean keyboardVisible;
    private static final Set<String> SEARCH_FIELDS=Set.of("legacy","search-input","albums-search","merge-search","picker-query","album-choice-search");
    private volatile boolean ready=false,active=false,destroyed=false;
    private boolean pendingWebRecovery=false,recoveryBusy=false,sessionNoticeShown=false;
    private volatile long viewGeneration=0;
    private volatile String navigation="{}";
    private String reconnect="",lastNativeMessage="";
    private long lastNativeMessageAt=0,sentCollection=-1,sentMetadata=-1;
    private int bottomInset=0;
    private final ArrayDeque<Long> rendererFailures=new ArrayDeque<>();
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ExecutorService states=Executors.newSingleThreadExecutor(),control=Executors.newSingleThreadExecutor();
    private final Runnable sendState=this::sendCurrentState;
    private final Runnable observer=()->main.post(()->{if(destroyed)return;main.removeCallbacks(sendState);main.postDelayed(sendState,100);});

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        current=new WeakReference<>(this);
        logos=new LauncherLogos(this);
        if(state!=null){String saved=state.getString("zicmu.navigation");if(saved!=null)navigation=validNavigation(saved);}
        getWindow().setDecorFitsSystemWindows(false);
        host=new FrameLayout(this);host.setBackgroundColor(ZicmuAppearance.IVORY);
        host.setOnApplyWindowInsetsListener((view,insets)->{
            android.graphics.Insets system=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            android.graphics.Insets ime=insets.getInsets(WindowInsets.Type.ime());bottomInset=system.bottom;
            if(appearance!=null)appearance.bottomInset(bottomInset);
            keyboardVisible=insets.isVisible(WindowInsets.Type.ime());for(NativeSearchField field:searchFields.values())field.onKeyboardVisibility(keyboardVisible);
            view.setPadding(system.left,system.top,system.right,Math.max(system.bottom,ime.bottom));
            main.post(this::refreshSearchField);return WindowInsets.CONSUMED;
        });
        setContentView(host);host.requestApplyInsets();
        PlayerApp.store.observers.add(observer);
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,()->{
            for(NativeSearchField field:searchFields.values())if(field.handleBack())return;
            if(ready&&web!=null)evaluate(viewGeneration,"window.androidBack()");else finish();
        });
        if(PlayerApp.store.recoveryRequired())showStoreRecovery();else createWebView();
    }

    @Override public void onResume(){
        super.onResume();active=true;current=new WeakReference<>(this);
        if(PlayerApp.store.recoveryRequired()){showStoreRecovery();return;}
        if(pendingWebRecovery){
            pruneRendererFailures();pendingWebRecovery=false;
            if(rendererFailures.size()<=MAX_AUTOMATIC_RECOVERIES)createWebView();else showRendererRecovery();
        }
        executeControl(()->PlayerApp.library.validate());observer.run();refreshSearchField();
    }

    @Override public void onStop(){
        active=false;for(NativeSearchField field:searchFields.values())field.hide();executeControl(()->PlayerApp.identification.pause());super.onStop();
    }

    @Override protected void onSaveInstanceState(Bundle state){
        state.putString("zicmu.navigation",navigation);super.onSaveInstanceState(state);
    }

    @Override public void onDestroy(){
        destroyed=true;ready=false;active=false;viewGeneration=VIEW_SEQUENCE.incrementAndGet();
        PlayerApp.store.observers.remove(observer);main.removeCallbacksAndMessages(null);
        disposeWebView();states.shutdown();control.shutdown();
        if(current.get()==this)current=new WeakReference<>(null);
        super.onDestroy();
    }

    private void createWebView(){
        if(destroyed||isFinishing()||PlayerApp.store.recoveryRequired())return;
        disposeWebView();host.removeAllViews();ready=false;pendingWebRecovery=false;
        final long generation=VIEW_SEQUENCE.incrementAndGet();viewGeneration=generation;
        final WebView created=new WebView(this);web=created;
        created.setBackgroundColor(ZicmuAppearance.IVORY);
        WebSettings settings=created.getSettings();
        settings.setTextZoom(Math.round(getResources().getConfiguration().fontScale*100));
        settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(false);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportMultipleWindows(false);
        settings.setSafeBrowsingEnabled(false);settings.setGeolocationEnabled(false);
        if(BuildConfig.DEBUG)WebView.setWebContentsDebuggingEnabled(true);
        created.addJavascriptInterface(new Bridge(generation),"AndroidPlayer");
        created.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !localPage(request.getUrl());}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){return localResource(request.getUrl());}
            @Override public void onPageFinished(WebView view,String url){
                if(!isCurrent(generation)||view!=web||!"https://app.local/index.html".equals(url))return;
                ready=true;sentCollection=-1;sentMetadata=-1;
                evaluate(generation,"window.restoreNavigation18&&window.restoreNavigation18("+navigation+")");
                refreshSearchField();observer.run();
                if(!sessionNoticeShown&&PlayerApp.store.recoveryInfo().optBoolean("sessionReset")){
                    sessionNoticeShown=true;showMessage("The previous playback queue could not be restored. Your collection is unchanged.");
                }
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
                if(view!=web)return true;
                android.util.Log.w("Zicmu","WebView renderer exited; crashed="+detail.didCrash());
                ready=false;main.removeCallbacks(sendState);viewGeneration=VIEW_SEQUENCE.incrementAndGet();
                disposeWebView();
                pruneRendererFailures();rendererFailures.addLast(SystemClock.elapsedRealtime());
                if(!destroyed){
                    if(active){
                        if(rendererFailures.size()<=MAX_AUTOMATIC_RECOVERIES)main.post(MainActivity.this::createWebView);
                        else showRendererRecovery();
                    }else pendingWebRecovery=true;
                }
                return true;
            }
        });
        created.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onConsoleMessage(ConsoleMessage message){if(BuildConfig.DEBUG)android.util.Log.d("PlayerWeb",message.message()+" at "+message.lineNumber());return true;}
        });
        appearance=new ZicmuAppearance(this,host,created);appearance.bottomInset(bottomInset);
        host.addView(created,new FrameLayout.LayoutParams(-1,-1));
        created.setOnTouchListener((view,event)->{if(event.getActionMasked()==MotionEvent.ACTION_DOWN)for(NativeSearchField field:searchFields.values())field.dismissKeyboard();return false;});
        created.loadUrl("https://app.local/index.html");
    }

    private void pruneRendererFailures(){long now=SystemClock.elapsedRealtime();while(!rendererFailures.isEmpty()&&now-rendererFailures.peekFirst()>RECOVERY_WINDOW_MS)rendererFailures.removeFirst();}

    private void disposeWebView(){
        ready=false;for(NativeSearchField field:searchFields.values())field.dispose();searchFields.clear();WebView previous=web;web=null;appearance=null;
        if(previous==null)return;
        if(previous.getParent() instanceof android.view.ViewGroup)((android.view.ViewGroup)previous.getParent()).removeView(previous);
        try{previous.removeJavascriptInterface("AndroidPlayer");previous.setWebChromeClient(null);previous.destroy();}
        catch(RuntimeException error){android.util.Log.w("Zicmu","WebView disposal failed",error);}
    }

    private static boolean localPage(Uri uri){return uri!=null&&"https".equals(uri.getScheme())&&"app.local".equals(uri.getHost())&&uri.getPort()==-1&&uri.getUserInfo()==null;}
    private WebResourceResponse localResource(Uri uri){
        if(!localPage(uri))return response(403,"Blocked");
        try{
            String path=uri.getPath();if(path==null||path.equals("/"))path="/index.html";
            if(path.contains(".."))throw new java.io.IOException();
            if(path.startsWith("/logo/")){
                String id=path.substring(6).replaceFirst("\\.png$","");if(!LauncherLogos.valid(id))throw new java.io.IOException();
                int resource=getResources().getIdentifier("zicmu_logo_"+id,"drawable",getPackageName());
                return new WebResourceResponse("image/webp",null,getResources().openRawResource(resource));
            }
            if(path.startsWith("/cover/")){
                String key=path.substring(7).replaceFirst("\\.jpg$","");
                return new WebResourceResponse("image/jpeg",null,new java.io.FileInputStream(PlayerApp.covers.file(key)));
            }
            String mime=path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":path.endsWith(".woff2")?"font/woff2":path.endsWith(".ttf")?"font/ttf":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":"text/html";
            return new WebResourceResponse(mime,"UTF-8",getAssets().open(path.substring(1)));
        }catch(Exception error){return response(404,"Not found");}
    }
    private static WebResourceResponse response(int code,String reason){return new WebResourceResponse("text/plain","UTF-8",code,reason,Map.of(),new java.io.ByteArrayInputStream(new byte[0]));}
    private void refreshSearchField(){if(ready&&active){evaluate(viewGeneration,"window.setKeyboardVisibility181&&window.setKeyboardVisibility181("+keyboardVisible+");window.refreshNativeSearch18&&window.refreshNativeSearch18()");}}
    private void updateNativeSearchFields(JSONArray fields){
        Set<String> visible=new java.util.HashSet<>();
        if(active&&fields!=null&&fields.length()<=16)for(int index=0;index<fields.length();index++){
            JSONObject state=fields.optJSONObject(index);if(state==null)continue;
            final String id=state.optString("id");if(!SEARCH_FIELDS.contains(id))continue;
            if(!state.optBoolean("visible")){NativeSearchField clipped=searchFields.get(id);if(clipped!=null){visible.add(id);if(id.equals("legacy"))clipped.hide();else clipped.deferGeometryHide();}continue;}
            NativeSearchField field=searchFields.get(id);
            if(field==null){
                final long generation=viewGeneration;
                field=new NativeSearchField(this,host,new NativeSearchField.Listener(){
                    @Override public void focused(){evaluate(generation,"window.nativeSearchFieldFocused181&&window.nativeSearchFieldFocused181("+JSONObject.quote(id)+")");}
                    @Override public void changed(String value){evaluate(generation,id.equals("legacy")?"window.nativeSearchChanged18&&window.nativeSearchChanged18("+JSONObject.quote(value)+")":"window.nativeSearchFieldChanged181&&window.nativeSearchFieldChanged181("+JSONObject.quote(id)+","+JSONObject.quote(value)+")");}
                    @Override public void submitted(String value){evaluate(generation,id.equals("legacy")?"window.nativeSearchSubmit18&&window.nativeSearchSubmit18("+JSONObject.quote(value)+")":"window.nativeSearchFieldSubmit181&&window.nativeSearchFieldSubmit181("+JSONObject.quote(id)+","+JSONObject.quote(value)+")");}
                });searchFields.put(id,field);field.onKeyboardVisibility(keyboardVisible);
            }
            visible.add(id);field.update(state,web);
        }
        for(Map.Entry<String,NativeSearchField> entry:searchFields.entrySet())if(!visible.contains(entry.getKey()))entry.getValue().hide();
    }
    private boolean isCurrent(long generation){return !destroyed&&web!=null&&generation==viewGeneration;}
    private void evaluate(long generation,String script){
        if(!ready||!isCurrent(generation))return;
        try{web.evaluateJavascript(script,null);}catch(RuntimeException error){android.util.Log.w("Zicmu","Interface callback unavailable",error);}
    }
    private void postToView(long generation,String script){main.post(()->evaluate(generation,script));}

    private void sendCurrentState(){
        if(!ready||!active||destroyed||PlayerApp.store.recoveryRequired())return;
        final long generation=viewGeneration,collection=sentCollection,metadata=sentMetadata;
        try{states.execute(()->{
            try{
                String text=PlayerApp.store.stateForUi(collection,metadata);JSONObject model=new JSONObject(text).optJSONObject("model");
                long c=model.optLong("collectionRevision"),m=model.optLong("metadataRevision");
                main.post(()->{if(ready&&active&&isCurrent(generation)){evaluate(generation,"window.receiveNativeState(JSON.parse("+JSONObject.quote(text)+"))");sentCollection=c;sentMetadata=m;}});
            }catch(Exception error){android.util.Log.e("Zicmu","Interface update failed",error);}
        });}catch(RejectedExecutionException ignored){}
    }
    private boolean executeControl(Runnable operation){
        if(destroyed)return false;
        try{control.execute(()->{try{operation.run();}catch(java.util.concurrent.CancellationException ignored){}catch(Exception error){reportOperationFailure(error);}});return true;}
        catch(RejectedExecutionException ignored){return false;}
    }
    private void reportOperationFailure(Exception error){
        android.util.Log.e("Zicmu","Operation failed",error);
        String text=error.getMessage();showMessage(text==null||text.isBlank()?"The operation could not be completed. Your saved collection is unchanged.":text);
    }
    private void showMessage(String text){
        main.post(()->{
            if(destroyed)return;
            if(ready&&web!=null){evaluate(viewGeneration,"notify("+JSONObject.quote(text==null?"Action unavailable":text)+")");return;}
            long now=SystemClock.elapsedRealtime();
            if(active&&(now-lastNativeMessageAt>2000||!String.valueOf(text).equals(lastNativeMessage))){lastNativeMessage=text;lastNativeMessageAt=now;Toast.makeText(this,text==null?"Action unavailable":text,Toast.LENGTH_LONG).show();}
        });
    }
    public static void message(String text){MainActivity activity=current.get();if(activity!=null)activity.showMessage(text);}
    public static void reviewOptions(JSONObject result){MainActivity activity=current.get();if(activity!=null)activity.postChoice("window.receiveReviewOptions",result);}
    public static void albumOptions(JSONObject result){MainActivity activity=current.get();if(activity!=null)activity.postChoice("window.receiveAlbumOptions",result);}
    private void postChoice(String callback,JSONObject result){long generation=result.has("hostGeneration")?result.optLong("hostGeneration"):-1;if(generation<0)return;postToView(generation,callback+"("+result+")");}
    public static void metadataApplied(){metadataApplied(-1);}
    public static void metadataApplied(long responseGeneration){MainActivity activity=current.get();if(activity!=null){long generation=responseGeneration<0?activity.viewGeneration:responseGeneration;activity.postToView(generation,"window.metadataSaved()");activity.observer.run();}}

    private static void synchronizeCommittedVotes(){
        // This confirmation belongs to committed data, not to an individual WebView lifecycle.
        new Handler(Looper.getMainLooper()).post(()->{
            Store store=PlayerApp.store;
            synchronized(store){
                // pendingVotes/completeVotes use the same monitor: no newer unsaved vote can enter during pruning.
                if(store.hasPendingVotes())return;
                PlaybackService service=PlaybackService.instance;
                if(service!=null)try{service.votesChanged();}catch(Exception error){android.util.Log.e("Zicmu","Committed votes could not update playback",error);MainActivity.message("Playback could not apply the saved track votes.");}
            }
        });
    }

    private void showRendererRecovery(){
        ready=false;pendingWebRecovery=false;disposeWebView();
        LinearLayout panel=nativePanel("Reload the interface","The interface could not be restored. Your music can continue playing while you reload it.");
        panelButton(panel,"Reload interface",()->{rendererFailures.clear();createWebView();});
        panelButton(panel,"Close",this::finish);
    }
    private void showStoreRecovery(){
        if(destroyed)return;ready=false;disposeWebView();
        JSONObject info=PlayerApp.store.recoveryInfo();
        LinearLayout panel=nativePanel("Recover your collection",info.optString("message","Saved collection data could not be opened. Your original data and music files have been preserved."));
        if(info.optBoolean("backupAvailable"))panelButton(panel,"Restore last valid copy",()->new AlertDialog.Builder(this).setTitle("Restore last valid collection?").setMessage("This restores the last valid saved collection. The damaged files are preserved and your audio files stay unchanged.").setNegativeButton("Cancel",null).setPositiveButton("Restore",(dialog,which)->runRecovery(()->PlayerApp.store.restoreValidatedBackup())).show());
        panelButton(panel,"Retry saved data",()->runRecovery(()->{if(!PlayerApp.store.retryRecovery())throw new IllegalStateException("Saved data is still unavailable. Restore a valid copy or rebuild the collection.");}));
        panelText(panel,"You can rebuild the collection, select your music folders again, then import your identification JSON and artwork ZIP from Settings.",16,false);
        panelButton(panel,"Rebuild collection",()->new AlertDialog.Builder(this).setTitle("Rebuild the collection?").setMessage("Start a new empty collection and select your folders again. The damaged saved files will be preserved. Your audio files will not be changed or deleted.").setNegativeButton("Cancel",null).setPositiveButton("Rebuild",(dialog,which)->runRecovery(()->PlayerApp.store.rebuildEmptyLibrary())).show());
        panelButton(panel,"Close",this::finish);
    }
    private void runRecovery(Runnable operation){
        if(recoveryBusy||destroyed)return;recoveryBusy=true;setPanelEnabled(false);
        boolean accepted=executeControl(()->{
            try{operation.run();main.post(()->{if(!destroyed){recoveryBusy=false;rendererFailures.clear();navigation="{}";createWebView();executeControl(()->PlayerApp.library.validate());}});}
            finally{main.post(()->{recoveryBusy=false;if(!destroyed&&PlayerApp.store.recoveryRequired())showStoreRecovery();});}
        });
        if(!accepted){recoveryBusy=false;setPanelEnabled(true);}
    }
    private LinearLayout nativePanel(String title,String message){
        host.removeAllViews();host.setBackgroundColor(ZicmuAppearance.IVORY);
        android.view.WindowInsetsController controller=getWindow().getInsetsController();
        if(controller!=null)controller.setSystemBarsAppearance(WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        ScrollView scroll=new ScrollView(this);LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);int gutter=dp(24);panel.setPadding(gutter,gutter,gutter,gutter);scroll.addView(panel);host.addView(scroll,new FrameLayout.LayoutParams(-1,-1));
        panelText(panel,title,24,true);panelText(panel,message,16,false);return panel;
    }
    private void panelText(LinearLayout panel,String text,int size,boolean bold){TextView label=new TextView(this);label.setText(text);label.setTextColor(ZicmuAppearance.INK);label.setTextSize(size);if(bold)label.setTypeface(label.getTypeface(),Typeface.BOLD);LinearLayout.LayoutParams params=new LinearLayout.LayoutParams(-1,-2);params.bottomMargin=dp(20);panel.addView(label,params);}
    private void panelButton(LinearLayout panel,String text,Runnable action){Button button=new Button(this);button.setText(text);button.setAllCaps(false);button.setMinHeight(dp(48));button.setEnabled(!recoveryBusy);button.setOnClickListener(view->action.run());LinearLayout.LayoutParams params=new LinearLayout.LayoutParams(-1,-2);params.bottomMargin=dp(12);panel.addView(button,params);}
    private void setPanelEnabled(boolean enabled){setPanelEnabled(host,enabled);}
    private void setPanelEnabled(View view,boolean enabled){if(view instanceof Button)view.setEnabled(enabled);if(view instanceof android.view.ViewGroup)for(int i=0;i<((android.view.ViewGroup)view).getChildCount();i++)setPanelEnabled(((android.view.ViewGroup)view).getChildAt(i),enabled);}
    private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}

    private static String validNavigation(String text){
        if(text==null||text.length()>MAX_NAVIGATION_BYTES||text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>MAX_NAVIGATION_BYTES)return "{}";
        try{
            JSONObject input=new JSONObject(text);String route=input.optString("route");if(!ROUTES.contains(route))return "{}";
            JSONObject out=o("route",route),params=input.optJSONObject("params");if(params!=null&&params.toString().length()<=8192)put(out,"params",params);
            String tab=input.optString("tab");if(Set.of("collection","albums","playlists","sources").contains(tab))put(out,"tab",tab);
            for(String key:new String[]{"query","albumQuery"})navigationText(input,out,key,1024);
            String collectionView=input.optString("collectionView");if(Set.of("all","favorites","down").contains(collectionView))put(out,"collectionView",collectionView);
            JSONObject scope=input.optJSONObject("searchScope");
            if(scope!=null&&Set.of("collection","disliked","liked","folder","playlist","album").contains(scope.optString("kind"))){
                JSONObject selected=o("kind",scope.optString("kind"));
                for(String key:new String[]{"id","source","path"})navigationText(scope,selected,key,1024);
                String kind=selected.optString("kind");
                if(!(kind.equals("folder")&&selected.optString("source").isBlank())&&!(Set.of("playlist","album").contains(kind)&&selected.optString("id").isBlank()))put(out,"searchScope",selected);
            }
            double scroll=input.optDouble("scroll",0);if(input.opt("scroll") instanceof Number&&Double.isFinite(scroll))put(out,"scroll",Math.max(0,Math.min(1000000,scroll)));
            String sanitized=out.toString();return sanitized.getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=MAX_NAVIGATION_BYTES?sanitized:"{}";
        }catch(Exception ignored){return "{}";}
    }

    private static void navigationText(JSONObject input,JSONObject output,String key,int maximum){Object value=input.opt(key);if(value instanceof String&&((String)value).length()<=maximum)put(output,key,value);}

    private void choose(String id){
        reconnect=id==null?"":id;
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).putExtra(Intent.EXTRA_LOCAL_ONLY,true).putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI,android.provider.DocumentsContract.buildDocumentUri("com.android.externalstorage.documents","primary:Music")).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION|Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
        try{startActivityForResult(intent,8);}catch(ActivityNotFoundException error){showMessage("Android folder picker unavailable.");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);if(result!=RESULT_OK||data==null||data.getData()==null)return;Uri uri=data.getData();
        if(PlayerApp.store.recoveryRequired()){showStoreRecovery();return;}
        if(request==11){PlayerApp.transfer.exportArtwork(uri);return;}if(request==12){PlayerApp.transfer.importArtwork(uri);return;}if(request==9){PlayerApp.transfer.exportTo(uri);return;}
        if(request==10){PlayerApp.transfer.prepare(uri,preview->main.post(()->{
            if(isFinishing()||destroyed)return;
            if(preview.values.isEmpty()){showMessage("No filename matches the collection uniquely. No data changed.");return;}
            new AlertDialog.Builder(this).setTitle("Import identifications?").setMessage(preview.values.size()+" files matched. "+preview.skipped+" missing or ambiguous entries will be skipped.\n\nThese files will receive imported identifications. Audio, likes and playlists are preserved.").setNegativeButton("Cancel",null).setPositiveButton("Import",(dialog,which)->PlayerApp.transfer.commit(preview)).show();
        }));return;}
        if(request!=8)return;
        try{
            if(!"com.android.externalstorage.documents".equals(uri.getAuthority()))throw new IllegalArgumentException("Choose a folder on this device or local removable storage.");
            JSONObject source=PlayerApp.store.source(reconnect);if(source!=null&&!source.optString("tree").equals(uri.toString()))throw new IllegalArgumentException("This folder does not match the source to reconnect.");
            if(android.provider.DocumentsContract.getTreeDocumentId(uri).endsWith(":"))throw new IllegalArgumentException("Choose a music subfolder.");
            getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);String reconnectId=reconnect;
            executeControl(()->PlayerApp.library.add(uri,reconnectId));evaluate(viewGeneration,"go('sources')");
        }catch(Exception error){reportOperationFailure(error);}
    }
    private void metadataFile(boolean export){
        Intent intent=new Intent(export?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        if(export)intent.setType("application/json").putExtra(Intent.EXTRA_TITLE,"zicmu-identifications-"+java.time.LocalDate.now()+".json");
        else intent.setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/json","text/plain","application/octet-stream"});
        try{startActivityForResult(intent,export?9:10);}catch(ActivityNotFoundException error){showMessage("Android file picker unavailable.");}
    }
    private void artworkFile(boolean export){
        Intent intent=new Intent(export?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        if(export)intent.setType("application/zip").putExtra(Intent.EXTRA_TITLE,"zicmu-artwork-"+java.time.LocalDate.now()+".zip");
        else intent.setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/zip","application/x-zip-compressed","application/octet-stream"});
        try{startActivityForResult(intent,export?11:12);}catch(ActivityNotFoundException error){showMessage("Android file picker unavailable.");}
    }
    private void playback(String action,JSONObject args){
        Intent intent=new Intent(this,PlaybackService.class).putExtra("action",action).putExtra("args",args.toString());PlaybackService service=PlaybackService.instance;JSONObject session=service==null?null:service.sessionCopy();
        boolean needForeground=action.equals("start")||action.equals("play")||action.equals("next")||action.equals("queuePlay")||action.equals("toggle")&&(session==null||!session.optBoolean("playing"));
        intent.putExtra("promote",needForeground);if(needForeground)startForegroundService(intent);else startService(intent);
    }
    private void albumOperation(JSONObject args,long generation){
        JSONObject result=o("serial",args.optLong("serial"));
        try{PlayerApp.store.updateMetadata(root->AlbumOrganization.mutate(root,args));put(result,"organization",PlayerApp.store.albumOrganization());}
        catch(Exception error){put(result,"error",error.getMessage()==null?"Cannot save album change.":error.getMessage());put(result,"organization",PlayerApp.store.albumOrganization());}
        postToView(generation,"window.albumOperationFinished("+result+")");
    }

    final class Bridge {
        private final long generation;
        Bridge(long generation){this.generation=generation;}
        private boolean available(){return isCurrent(generation)&&!PlayerApp.store.recoveryRequired();}
        @JavascriptInterface public String getLogoState(){return logos.state().toString();}
        @JavascriptInterface public String getNavigation(){return navigation;}
        @JavascriptInterface public void saveNavigation(String text){if(available())navigation=validNavigation(text);}
        @JavascriptInterface public void rememberNavigation(String text){saveNavigation(text);}
        @JavascriptInterface public void setAppearance(String route){main.post(()->{if(available()&&appearance!=null){appearance.apply(route==null?"collection":route);}});}
        @JavascriptInterface public void updateSearchField(String text){
            if(!available()||text==null||text.length()>16384||text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>16384)return;
            try{JSONObject state=new JSONObject(text);put(state,"id","legacy");main.post(()->{if(available())updateNativeSearchFields(new JSONArray().put(state));});}
            catch(Exception error){android.util.Log.w("Zicmu","Search field layout unavailable",error);}
        }
        @JavascriptInterface public void updateSearchFields(String text){
            if(!available()||text==null||text.length()>65536||text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>65536)return;
            try{JSONObject state=new JSONObject(text);JSONArray fields=state.optJSONArray("fields");if(fields==null||fields.length()>16)return;main.post(()->{if(available())updateNativeSearchFields(fields);});}
            catch(Exception error){android.util.Log.w("Zicmu","Search fields layout unavailable",error);}
        }
        @JavascriptInterface public String getState(){return PlayerApp.store.stateForUi();}
        @JavascriptInterface public String getMetadata(int id){try{return available()?PlayerApp.store.fullMetadata(id).toString():"{}";}catch(Exception error){return "{}";}}
        @JavascriptInterface public String getSession(){PlaybackService service=PlaybackService.instance;JSONObject session=service==null?PlayerApp.store.compactSession():service.sessionCopy();return session==null?"null":session.toString();}
        @JavascriptInterface public String getQueue(){PlaybackService service=PlaybackService.instance;JSONObject session=service==null?PlayerApp.store.session():service.queueCopy();return session==null?"null":session.toString();}
        @JavascriptInterface public String saveUI(String text){
            if(!available())return "The interface was reloaded. Please try again.";
            final JSONObject incoming;
            try{incoming=new JSONObject(text);}catch(Exception error){return "Invalid save request";}
            final long onlineTicket=incoming.has("lookupEnabled")?PlayerApp.store.pendingOnline(incoming.optBoolean("lookupEnabled")):0;
            final long duplicateTicket=incoming.has("skipDuplicates")?PlayerApp.store.pendingDuplicates(incoming.optBoolean("skipDuplicates")):0;
            final long voteTicket=incoming.has("dislikes")?PlayerApp.store.pendingVotes(incoming.optJSONArray("dislikes")):0;
            boolean accepted=executeControl(()->{
                String result="Changes could not be saved. Check available storage and try again.";
                try{result=savePreferences(incoming);}
                catch(Exception error){android.util.Log.e("Zicmu","Preference save failed",error);result=error.getMessage()==null?result:error.getMessage();}
                finally{clearPending(voteTicket,duplicateTicket,onlineTicket);}
                if(voteTicket>0)synchronizeCommittedVotes();
                postToView(generation,"window.preferenceSaveFinished("+(result.equals("ok")?"null":JSONObject.quote(result))+")");
            });
            if(!accepted){clearPending(voteTicket,duplicateTicket,onlineTicket);if(voteTicket>0)synchronizeCommittedVotes();return "The operation could not be started. Please try again.";}
            return "pending";
        }
        private void clearPending(long votes,long duplicates,long online){if(votes>0)PlayerApp.store.completeVotes(votes);if(duplicates>0)PlayerApp.store.completeDuplicates(duplicates);if(online>0)PlayerApp.store.completeOnline(online);}
        private String savePreferences(JSONObject incoming){
            try{
                PlayerApp.store.updateMetadata(root->{
                    JSONObject ui=root.optJSONObject("ui");long now=System.currentTimeMillis();Map<String,JSONObject> oldPlaylists=new java.util.HashMap<>();for(JSONObject playlist:list(ui.optJSONArray("playlists")))oldPlaylists.put(playlist.optString("id"),playlist);
                    JSONArray playlists=incoming.optJSONArray("playlists");
                    if(playlists!=null)for(JSONObject playlist:list(playlists)){
                        JSONObject old=oldPlaylists.get(playlist.optString("id"));JSONArray tracks=playlist.optJSONArray("tracks");if(tracks==null)throw new IllegalArgumentException("Playlist tracks are invalid.");
                        put(playlist,"createdTime",old==null?now:old.optLong("createdTime",now));
                        boolean changed=old==null||!old.optString("name").equals(playlist.optString("name"))||!old.optJSONArray("tracks").toString().equals(tracks.toString())||!old.optString("artworkSeed").equals(playlist.optString("artworkSeed"));
                        put(playlist,"updatedTime",changed?now:old.optLong("updatedTime",now));JSONObject added=o();
                        for(int i=0;i<tracks.length();i++){String tid=""+tracks.optInt(i);put(added,tid,old!=null&&old.optJSONObject("added")!=null?old.optJSONObject("added").optLong(tid,now):now);}put(playlist,"added",added);
                    }
                    JSONObject liked=o();JSONArray likes=incoming.optJSONArray("likes");if(likes!=null)for(int i=0;i<likes.length();i++){String id=""+likes.optInt(i);put(liked,id,ui.optJSONObject("likedAt")==null?now:ui.optJSONObject("likedAt").optLong(id,now));}put(ui,"likedAt",liked);
                    for(String key:new String[]{"likes","dislikes","playlists","lookupEnabled","skipDuplicates"})if(incoming.has(key))put(ui,key,incoming.opt(key));TrackVotes.normalize(ui);
                });
                if(incoming.has("lookupEnabled")&&!incoming.optBoolean("lookupEnabled"))try{PlayerApp.identification.disable();}catch(Exception error){reportOperationFailure(error);}
                return "ok";
            }catch(Exception error){return error.getMessage()==null?"Changes could not be saved. Check available storage and try again.":error.getMessage();}
        }
        @JavascriptInterface public void command(String text){
            if(!available())return;
            try{
                JSONObject message=new JSONObject(text),args=message.optJSONObject("args");if(args==null)args=o();JSONObject values=args;String action=message.optString("action");
                Set<String> transport=Set.of("start","toggle","play","pause","next","previous","seek","repeat","shuffle","enqueue","queuePlay","queueRemove","queueMove");
                if(transport.contains(action)){main.post(()->{if(destroyed)return;try{playback(action,values);}catch(Exception error){reportOperationFailure(error);}});return;}
                Set<String> nativeUi=Set.of("folder","exportMetadata","importMetadata","exportArtwork","importArtwork","exit");
                if(nativeUi.contains(action)){
                    main.post(()->{if(destroyed)return;try{switch(action){case "folder":choose(values.optString("id"));break;case "exportMetadata":metadataFile(true);break;case "importMetadata":metadataFile(false);break;case "exportArtwork":artworkFile(true);break;case "importArtwork":artworkFile(false);break;case "exit":finish();break;}}catch(Exception error){reportOperationFailure(error);}});return;
                }
                if(action.equals("reviewOptions")||action.equals("albumOptions")||action.equals("applyMetadata"))put(values,"hostGeneration",generation);
                executeControl(()->{switch(action){
                    case "applyLogo":{JSONObject result=logos.apply(values.optString("id"));postToView(generation,"window.logoApplied("+result+")");break;}
                    case "scan":PlayerApp.library.scan(values.optString("id"));break;
                    case "refresh":PlayerApp.library.scanAll();break;
                    case "cancelScan":PlayerApp.library.cancel(values.optString("id"));break;
                    case "removeSource":PlayerApp.library.remove(values.optString("id"));break;
                    case "validate":PlayerApp.library.validate();break;
                    case "identify":PlayerApp.identification.start(values.optJSONArray("ids"),values.optBoolean("force"));break;
                    case "pauseJob":PlayerApp.identification.pause();break;
                    case "resumeJob":PlayerApp.identification.resume();break;
                    case "cancelJob":PlayerApp.identification.cancel();break;
                    case "albumOptions":PlayerApp.identification.searchAlbums(values);break;
                    case "reviewOptions":PlayerApp.identification.reviewOptions(values);break;
                    case "albumOperation":albumOperation(values,generation);break;
                    case "applyMetadata":PlayerApp.identification.apply(values);break;
                    case "clearCache":PlayerApp.identification.clearCache();break;
                    case "clearMetadata":PlayerApp.identification.clearMetadata(values.optJSONArray("ids"),values.optBoolean("all"));break;
                    case "undoMetadata":PlayerApp.identification.undo(values.optInt("id"));break;
                    default:main.post(()->{if(!destroyed)try{playback(action,values);}catch(Exception error){reportOperationFailure(error);}});
                }});
            }catch(Exception error){reportOperationFailure(error);}
        }
    }
}
