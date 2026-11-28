package com.zicmu.app;

import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;

/** Portable artwork archive: bounded streaming, deduplication and verified content names. */
public final class ArtworkArchive {
    public static final int MAX_IMAGES=10000,MAX_IMAGE=5*1024*1024;
    public static final long MAX_TOTAL=512L*1024*1024;
    public interface Validator {void validate(File file)throws Exception;}
    public static boolean validHash(String key){return key!=null&&key.matches("[a-f0-9]{64}");}
    public static String path(String key){if(!validHash(key))throw new IllegalArgumentException("Invalid artwork reference");return "covers/"+key+".jpg";}
    public static String hash(File file)throws Exception{MessageDigest digest=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(file)){byte[] b=new byte[32768];int n;while((n=in.read(b))!=-1)digest.update(b,0,n);}StringBuilder value=new StringBuilder();for(byte b:digest.digest())value.append(String.format("%02x",b));return value.toString();}
    public static int write(Map<String,File> images,OutputStream output)throws Exception{
        if(images.size()>MAX_IMAGES)throw new IOException("More than 10,000 covers");long total=0;int count=0;
        try(ZipOutputStream zip=new ZipOutputStream(new BufferedOutputStream(output))){zip.setLevel(0);for(Map.Entry<String,File> image:images.entrySet()){String key=image.getKey();File file=image.getValue();String name=path(key);long size=file.length();if(size<=0||size>MAX_IMAGE||(total+=size)>MAX_TOTAL)throw new IOException("Archive too large (512 MiB total, 5 MiB per image)");if(!hash(file).equals(key))throw new IOException("Saved artwork is damaged");zip.putNextEntry(new ZipEntry(name));try(InputStream in=new FileInputStream(file)){byte[] buffer=new byte[32768];int n;while((n=in.read(buffer))!=-1)zip.write(buffer,0,n);}zip.closeEntry();count++;}}return count;
    }
    public static Map<String,File> read(InputStream input,File staging,Validator validator)throws Exception{
        if(!staging.isDirectory()&&!staging.mkdirs())throw new IOException("Temporary directory inaccessible");Map<String,File> images=new LinkedHashMap<>();Set<String> names=new HashSet<>();long total=0;boolean sawEntry=false,localHeader=false;
        try(BufferedInputStream source=new BufferedInputStream(input)){source.mark(22);byte[] signature=source.readNBytes(22);source.reset();localHeader=signature.length>=4&&signature[2]==3;if(signature.length<22||signature[0]!='P'||signature[1]!='K'||!((signature[2]==3&&signature[3]==4)||(signature[2]==5&&signature[3]==6)))throw new IOException("The file is not a ZIP archive");
            try(ZipInputStream zip=new ZipInputStream(source)){ZipEntry entry;while((entry=zip.getNextEntry())!=null){sawEntry=true;String name=entry.getName();if(!names.add(name))throw new IOException("Duplicate artwork in ZIP");if(entry.isDirectory()){if(!name.equals("covers/"))throw new IOException("ZIP directory unsupported");zip.closeEntry();continue;}if(!name.matches("covers/[a-f0-9]{64}\\.jpg"))throw new IOException("Le ZIP doit contenir uniquement covers/<sha256>.jpg");if(images.size()>=MAX_IMAGES||entry.getSize()>MAX_IMAGE)throw new IOException("Artwork limit exceeded");String key=name.substring(7,71);File file=new File(staging,key+".jpg");long size=0;try(OutputStream out=new FileOutputStream(file)){byte[] buffer=new byte[32768];int n;while((n=zip.read(buffer))!=-1){size+=n;total+=n;if(size>MAX_IMAGE||total>MAX_TOTAL)throw new IOException("Archive too large (512 MiB total, 5 MiB per image)");out.write(buffer,0,n);}}zip.closeEntry();if(size==0||!hash(file).equals(key))throw new IOException("Artwork content does not match its hash");validator.validate(file);images.put(key,file);}}
        }if(localHeader&&!sawEntry)throw new IOException("Truncated ZIP archive");return images;
    }
    private ArtworkArchive(){}
}
