import com.zicmu.app.*;
import org.json.*;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.*;

public class ArtworkArchiveTest {
 static int checks;static void check(boolean value,String name){if(!value)throw new AssertionError(name);checks++;System.out.println("PASS "+name);}
 static byte[] zip(String name,byte[] bytes)throws Exception{ByteArrayOutputStream output=new ByteArrayOutputStream();try(ZipOutputStream z=new ZipOutputStream(output)){z.putNextEntry(new ZipEntry(name));z.write(bytes);z.closeEntry();}return output.toByteArray();}
 static boolean rejected(byte[] bytes,Path root)throws Exception{Path stage=Files.createTempDirectory(root,"rejected-");try{ArtworkArchive.read(new ByteArrayInputStream(bytes),stage.toFile(),f->{});return false;}catch(Exception expected){return true;}}
 public static void main(String[] args)throws Exception{Path root=Files.createTempDirectory("zicmu-art-tests-");try{
  byte[] image=new byte[65536];new Random(41).nextBytes(image);Path source=root.resolve("image.jpg");Files.write(source,image);String hash=ArtworkArchive.hash(source.toFile());JSONObject art=MetadataDocument.portableArtwork(Metadata.object("cacheKey",hash,"data","oldBase64","available",true,"sourceUrl","https://example.invalid/cover"));check(!art.has("data")&&!art.has("cacheKey")&&!art.has("available")&&art.getString("sha256").equals(hash),"Portable JSON contains only image references, not image bytes or private state");
  check(art.getString("file").equals("covers/"+hash+".jpg"),"Image references use verified content names");
  ByteArrayOutputStream output=new ByteArrayOutputStream();Map<String,File> images=new LinkedHashMap<>();images.put(hash,source.toFile());images.put(hash,source.toFile());check(ArtworkArchive.write(images,output)==1,"Shared artwork is exported only once");Map<String,File> restored=ArtworkArchive.read(new ByteArrayInputStream(output.toByteArray()),root.resolve("valid").toFile(),f->{});check(restored.size()==1&&Arrays.equals(image,Files.readAllBytes(restored.get(hash).toPath())),"Artwork ZIP round trip preserves image bytes and content identity");
  check(rejected(zip("../escape.jpg",image),root),"ZIP paths cannot escape the staging directory");check(rejected(zip(ArtworkArchive.path("0".repeat(64)),image),root),"Wrong image hashes are rejected");check(rejected(zip("covers/"+hash+".jpg",new byte[ArtworkArchive.MAX_IMAGE+1]),root),"Oversized entries are stopped while streaming");check(rejected("not a ZIP".getBytes(),root),"Non-ZIP files are rejected");check(rejected(new byte[]{'P','K',5,6},root),"Truncated empty ZIP is rejected");
  ByteArrayOutputStream empty=new ByteArrayOutputStream();ArtworkArchive.write(Map.of(),empty);check(ArtworkArchive.read(new ByteArrayInputStream(empty.toByteArray()),root.resolve("empty").toFile(),f->{}).isEmpty(),"Empty artwork exports remain valid importable ZIPs");
  boolean failed=false;try{ArtworkArchive.read(new ByteArrayInputStream(output.toByteArray()),root.resolve("bad-image").toFile(),f->{throw new IOException("Invalid JPEG");});}catch(IOException e){failed=true;}check(failed,"Image validation failure aborts archive preparation");
  JSONObject document=Metadata.object("format","zicmu-identifications","version",2,"tracks",new JSONArray().put(Metadata.object("fileName","Song.flac","metadata",Metadata.object("title","Song","artwork",art))));check(MetadataDocument.entries(document).length()==1,"Version 2 metadata with separate artwork references is accepted");Metadata.put(document,"version",1);check(MetadataDocument.entries(document).length()==1,"Legacy version 1 remains readable");Metadata.put(document,"version",3);check(MetadataDocument.entries(document).length()==1,"Minimal version 3 remains readable");Metadata.put(document,"version",4);failed=false;try{MetadataDocument.entries(document);}catch(IllegalArgumentException e){failed=true;}check(failed,"Unknown document versions are rejected");
  failed=false;try{MetadataDocument.normalize(Metadata.object("artwork",Metadata.object("sha256",hash,"file","../wrong.jpg")));}catch(IllegalArgumentException e){failed=true;}check(failed,"JSON artwork references cannot contain arbitrary paths");
  System.out.println(checks+" artwork checks passed");
 }finally{try(var paths=Files.walk(root)){for(Path p:paths.sorted(Comparator.reverseOrder()).toList())Files.deleteIfExists(p);}}}
}
