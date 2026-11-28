package com.zicmu.app;
import android.content.Context;
import android.media.*;
import android.net.Uri;
import java.nio.*;
import java.util.concurrent.atomic.AtomicBoolean;

public final class Fingerprint {
    static {System.loadLibrary("dsefingerprint");}
    static native long create(int sampleRate,int channels);
    static native void feed(long handle,short[] samples);
    static native String finish(long handle);
    static native void destroy(long handle);
    public static String calculate(Context context,Uri uri,AtomicBoolean canceled)throws Exception{
        MediaExtractor extractor=new MediaExtractor();MediaCodec decoder=null;long nativeHandle=0;
        try{extractor.setDataSource(context,uri,null);MediaFormat format=null;for(int i=0;i<extractor.getTrackCount();i++){MediaFormat f=extractor.getTrackFormat(i);if(f.getString(MediaFormat.KEY_MIME).startsWith("audio/")){format=f;extractor.selectTrack(i);break;}}if(format==null)throw new IllegalStateException("No audio track to analyze.");
            int sampleRate=format.getInteger(MediaFormat.KEY_SAMPLE_RATE),channels=format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);nativeHandle=create(sampleRate,channels);if(nativeHandle==0)throw new IllegalStateException("Cannot initialize fingerprinting.");
            decoder=MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME));format.setInteger(MediaFormat.KEY_PCM_ENCODING,AudioFormat.ENCODING_PCM_16BIT);decoder.configure(format,null,null,0);decoder.start();boolean inputDone=false,outputDone=false;int encoding=AudioFormat.ENCODING_PCM_16BIT;long lastProgress=System.currentTimeMillis();MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
            while(!outputDone){if(canceled.get()||Thread.currentThread().isInterrupted())throw new java.util.concurrent.CancellationException();if(System.currentTimeMillis()-lastProgress>30000)throw new IllegalStateException("Audio decoding made no progress.");
                if(!inputDone){int index=decoder.dequeueInputBuffer(10000);if(index>=0){ByteBuffer buffer=decoder.getInputBuffer(index);int size=extractor.readSampleData(buffer,0);long time=extractor.getSampleTime();if(size<0||time>=120000000L){decoder.queueInputBuffer(index,0,0,Math.max(0,time),MediaCodec.BUFFER_FLAG_END_OF_STREAM);inputDone=true;}else{decoder.queueInputBuffer(index,0,size,time,0);extractor.advance();}lastProgress=System.currentTimeMillis();}}
                int index=decoder.dequeueOutputBuffer(info,10000);if(index==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){MediaFormat out=decoder.getOutputFormat();if(out.containsKey(MediaFormat.KEY_PCM_ENCODING))encoding=out.getInteger(MediaFormat.KEY_PCM_ENCODING);if(out.getInteger(MediaFormat.KEY_SAMPLE_RATE)!=sampleRate||out.getInteger(MediaFormat.KEY_CHANNEL_COUNT)!=channels)throw new IllegalStateException("Unexpected PCM format while analyzing audio.");}
                if(index>=0){ByteBuffer output=decoder.getOutputBuffer(index);if(info.size>0&&output!=null){output.position(info.offset);output.limit(info.offset+info.size);ByteBuffer pcm=output.slice().order(ByteOrder.LITTLE_ENDIAN);short[] samples;if(encoding==AudioFormat.ENCODING_PCM_FLOAT){FloatBuffer floats=pcm.asFloatBuffer();samples=new short[floats.remaining()];for(int i=0;i<samples.length;i++)samples[i]=(short)Math.max(-32768,Math.min(32767,Math.round(floats.get()*32767)));}else if(encoding==AudioFormat.ENCODING_PCM_16BIT){ShortBuffer shorts=pcm.asShortBuffer();samples=new short[shorts.remaining()];shorts.get(samples);}else throw new IllegalStateException("PCM format unsupported for fingerprinting.");feed(nativeHandle,samples);}decoder.releaseOutputBuffer(index,false);lastProgress=System.currentTimeMillis();outputDone=(info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0||info.presentationTimeUs>=120000000L;}
            }
            String result=finish(nativeHandle);if(result==null||result.isEmpty())throw new IllegalStateException("Audio is too short or cannot be identified.");return result;
        }finally{if(nativeHandle!=0)destroy(nativeHandle);if(decoder!=null){try{decoder.stop();}catch(Exception ignored){}decoder.release();}extractor.release();}
    }
}
