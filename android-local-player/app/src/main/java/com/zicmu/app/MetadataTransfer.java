package com.zicmu.app;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.util.Base64;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import static com.zicmu.app.Store.*;

public final class MetadataTransfer {
    private final Context c;private final Store db;
    private final java.util.concurrent.ExecutorService worker=Executors.newSingleThreadExecutor();
    public MetadataTransfer(Context c,Store db){this.c=c;this.db=db;}
    private void checkDestination(Uri uri,JSONObject snapshot)throws IOException{try{String key=Store.documentKey(uri);for(JSONObject t:list(snapshot.optJSONArray("tracks")))if(t.optString("key").equals(key))throw new IOException("Export cannot replace an audio file");}catch(IllegalArgumentException ignored){}}
    private void deliver(File file,Uri uri)throws IOException{try(InputStream input=new FileInputStream(file);OutputStream output=c.getContentResolver().openOutputStream(uri,"wt")){if(output==null)throw new IOException("Destination inaccessible");byte[] buffer=new byte[32768];int n;while((n=input.read(buffer))!=-1)output.write(buffer,0,n);}}
    public void exportTo(Uri uri){worker.execute(()->{File temporary=null;try{
        JSONObject snapshot=db.snapshot();checkDestination(uri,snapshot);JSONObject accepted=snapshot.optJSONObject("ui").optJSONObject("accepted");temporary=File.createTempFile("identifications-",".json",c.getCacheDir());int count=0;long written=0;
        try(OutputStream target=new BufferedOutputStream(new FileOutputStream(temporary))){String header=o("format","zicmu-identifications","version",3,"application","Zicmu","applicationVersion","1.9.0","exportedAt",java.time.Instant.now().toString(),"artworkStorage","separate-zip").toString();byte[] start=(header.substring(0,header.length()-1)+",\"tracks\":[").getBytes(StandardCharsets.UTF_8);target.write(start);written+=start.length;
            for(JSONObject t:list(snapshot.optJSONArray("tracks"))){JSONObject metadata=accepted.optJSONObject(""+t.optInt("id"));if(metadata==null)continue;metadata=Metadata.exported(metadata);if(metadata.length()==0)continue;JSONObject row=o("fileName",t.optString("name"),"relativePath",t.optString("lastFolder"),"source",t.optString("lastSource"),"documentKey",t.optString("key"),"metadata",metadata);byte[] bytes=row.toString().getBytes(StandardCharsets.UTF_8);if(count>=10000||written+bytes.length+3>64L*1024*1024)throw new IOException("Export limited to 64 MiB and 10,000 identifications");if(count++>0){target.write(',');written++;}target.write(bytes);written+=bytes.length;}target.write(']');target.write('}');}
        deliver(temporary,uri);MainActivity.message(count+" identifications exported without images. Export artwork separately as ZIP.");
    }catch(Exception e){MainActivity.message("JSON export failed: "+e.getMessage());}finally{if(temporary!=null)temporary.delete();}});}
    public void exportArtwork(Uri uri){worker.execute(()->{File temporary=null;try{
        JSONObject snapshot=db.snapshot();checkDestination(uri,snapshot);Map<String,File> images=new LinkedHashMap<>();int missing=0;JSONObject accepted=snapshot.optJSONObject("ui").optJSONObject("accepted");for(Iterator<String> ids=accepted.keys();ids.hasNext();){JSONObject metadata=accepted.optJSONObject(ids.next());String key=PlayerApp.covers.key(metadata.optJSONObject("artwork"));if(key.isEmpty())continue;File file=PlayerApp.covers.file(key);if(file.isFile())images.put(key,file);else missing++;}
        temporary=File.createTempFile("pochettes-",".zip",c.getCacheDir());int count=ArtworkArchive.write(images,new FileOutputStream(temporary));deliver(temporary,uri);MainActivity.message(count+" unique covers exported as ZIP. "+missing+" references without a local image.");
    }catch(Exception e){MainActivity.message("Artwork export failed: "+e.getMessage());}finally{if(temporary!=null)temporary.delete();}});}
    public void importArtwork(Uri uri){worker.execute(()->{File staging=null;try{
        staging=java.nio.file.Files.createTempDirectory(c.getCacheDir().toPath(),"pochettes-import-").toFile();Map<String,File> images;try(InputStream input=c.getContentResolver().openInputStream(uri)){if(input==null)throw new IOException("ZIP file inaccessible");images=ArtworkArchive.read(input,staging,CoverArt::validateArchiveImage);}
        for(Map.Entry<String,File> image:images.entrySet())PlayerApp.covers.install(image.getValue(),image.getKey());db.artworkChanged();int linked=0;JSONObject accepted=db.ui().optJSONObject("accepted");for(Iterator<String> ids=accepted.keys();ids.hasNext();)if(images.containsKey(PlayerApp.covers.key(accepted.optJSONObject(ids.next()).optJSONObject("artwork"))))linked++;
        MainActivity.message(images.size()+" covers imported, "+linked+" files linked. Import JSON before or after artwork.");
    }catch(Exception e){MainActivity.message("Artwork import failed: "+e.getMessage());}finally{if(staging!=null){File[] files=staging.listFiles();if(files!=null)for(File file:files)file.delete();staging.delete();}}});}
    public static final class Preview {public final LinkedHashMap<Integer,JSONObject> values=new LinkedHashMap<>();public final Map<Integer,String> revisions=new HashMap<>();public int skipped;}
    public void prepare(Uri uri,Consumer<Preview> callback){worker.execute(()->{try{
        byte[] bytes;try(InputStream input=c.getContentResolver().openInputStream(uri)){if(input==null)throw new IOException("JSON file inaccessible");ByteArrayOutputStream output=new ByteArrayOutputStream();byte[] buffer=new byte[8192];int n;while((n=input.read(buffer))!=-1){if(output.size()+n>64*1024*1024)throw new IOException("JSON exceeds 64 MiB");output.write(buffer,0,n);}bytes=output.toByteArray();}
        String text=new String(bytes,StandardCharsets.UTF_8).replaceFirst("^\\uFEFF","");MetadataDocument.validateDepth(text);JSONTokener tokener=new JSONTokener(text);Object raw=tokener.nextValue();if(tokener.nextClean()!=0)throw new IOException("Content after the end of the JSON document");JSONArray entries=MetadataDocument.entries(raw);Preview preview=new Preview();JSONArray tracks=db.snapshot().optJSONArray("tracks");JSONObject existing=db.ui().optJSONObject("accepted");MetadataDocument.Matcher matcher=new MetadataDocument.Matcher(tracks);
        for(JSONObject item:list(entries)){JSONObject t=matcher.match(item);if(t==null){preview.skipped++;continue;}int id=t.optInt("id");if(preview.values.containsKey(id))throw new IOException("Multiple entries target "+t.optString("name"));JSONObject metadata=MetadataDocument.normalize(item.optJSONObject("metadata"));JSONObject artwork=metadata.optJSONObject("artwork");if(artwork!=null){String data=artwork.optString("data");if(!data.isEmpty()){
            if(data.length()>7*1024*1024)throw new IOException("Artwork too large for "+t.optString("name"));JSONObject normalized=PlayerApp.covers.store(Base64.decode(data,Base64.DEFAULT),artwork.optString("sourceUrl","Import JSON"));put(metadata,"artwork",normalized);
        }else{artwork=MetadataDocument.portableArtwork(artwork);String key=artwork.optString("sha256");if(!key.isEmpty())put(artwork,"cacheKey",key);put(metadata,"artwork",artwork);}}
        else if(!metadata.has("artwork")){JSONObject before=existing.optJSONObject(""+id);if(before!=null&&before.optJSONObject("artwork")!=null)put(metadata,"artwork",copy(before.optJSONObject("artwork")));}
        put(metadata,"revision",t.optString("revision"));put(metadata,"acceptedTime",System.currentTimeMillis());put(metadata,"importedTime",System.currentTimeMillis());put(metadata,"imported",true);preview.values.put(id,Metadata.minimal(metadata));preview.revisions.put(id,t.optString("revision"));}callback.accept(preview);
    }catch(Exception e){MainActivity.message("JSON import failed: "+e.getMessage());}});}
    public void commit(Preview preview){worker.execute(()->{try{
        for(int id:preview.values.keySet()){JSONObject t=db.track(id);if(t==null||!t.optString("revision").equals(preview.revisions.get(id)))throw new IOException("The collection changed. Start the import again.");if(db.available(t))try(Cursor q=c.getContentResolver().query(db.uri(t),new String[]{DocumentsContract.Document.COLUMN_SIZE,DocumentsContract.Document.COLUMN_LAST_MODIFIED},null,null,null)){if(q==null||!q.moveToFirst()||!(q.getLong(0)+":"+q.getLong(1)).equals(preview.revisions.get(id)))throw new IOException("A file changed. Refresh its source and import again.");}}
        PlayerApp.identification.invalidate(preview.values.keySet());db.updateMetadata(d->{JSONObject ui=d.optJSONObject("ui"),accepted=ui.optJSONObject("accepted"),previous=ui.optJSONObject("previousMetadata");for(Map.Entry<Integer,JSONObject> entry:preview.values.entrySet()){String id=""+entry.getKey();JSONObject before=accepted.optJSONObject(id);put(previous,id,before==null?o():copy(before));put(accepted,id,entry.getValue());}});MainActivity.message(preview.values.size()+" identifications imported. "+preview.skipped+" unmatched entries skipped. Artwork can be imported separately.");
    }catch(Exception e){MainActivity.message("Import canceled: "+e.getMessage());}});}
}
