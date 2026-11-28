#include <jni.h>
#include "chromaprint.h"
extern "C" {
JNIEXPORT jlong JNICALL Java_com_zicmu_app_Fingerprint_create(JNIEnv*,jclass,jint rate,jint channels){auto *ctx=chromaprint_new(CHROMAPRINT_ALGORITHM_DEFAULT);if(!ctx)return 0;if(!chromaprint_start(ctx,rate,channels)){chromaprint_free(ctx);return 0;}return reinterpret_cast<jlong>(ctx);}
JNIEXPORT void JNICALL Java_com_zicmu_app_Fingerprint_feed(JNIEnv* env,jclass,jlong handle,jshortArray samples){auto *ctx=reinterpret_cast<ChromaprintContext*>(handle);jshort *data=env->GetShortArrayElements(samples,nullptr);if(data){int ok=chromaprint_feed(ctx,data,env->GetArrayLength(samples));env->ReleaseShortArrayElements(samples,data,JNI_ABORT);if(!ok)env->ThrowNew(env->FindClass("java/lang/IllegalStateException"),"Audio fingerprint generation failed.");}}
JNIEXPORT jstring JNICALL Java_com_zicmu_app_Fingerprint_finish(JNIEnv* env,jclass,jlong handle){auto *ctx=reinterpret_cast<ChromaprintContext*>(handle);if(!chromaprint_finish(ctx))return nullptr;char *fingerprint=nullptr;if(!chromaprint_get_fingerprint(ctx,&fingerprint)||!fingerprint)return nullptr;jstring result=env->NewStringUTF(fingerprint);chromaprint_dealloc(fingerprint);return result;}
JNIEXPORT void JNICALL Java_com_zicmu_app_Fingerprint_destroy(JNIEnv*,jclass,jlong handle){chromaprint_free(reinterpret_cast<ChromaprintContext*>(handle));}
}
