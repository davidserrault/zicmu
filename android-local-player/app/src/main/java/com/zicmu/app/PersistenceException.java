package com.zicmu.app;

/** A failed local transaction. Its message can be displayed without another write. */
public final class PersistenceException extends RuntimeException {
    public PersistenceException(String message){super(message);}
    public PersistenceException(String message,Throwable cause){super(message,cause);}
}
