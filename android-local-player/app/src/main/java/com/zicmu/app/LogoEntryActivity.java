package com.zicmu.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/** Keep the running player independent of whichever launcher alias is selected. */
public final class LogoEntryActivity extends Activity {
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        startActivity(new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP));
        finish();
    }
}
