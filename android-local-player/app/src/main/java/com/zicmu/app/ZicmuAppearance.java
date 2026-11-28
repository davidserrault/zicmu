package com.zicmu.app;

import android.app.Activity;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.drawable.Drawable;
import android.view.WindowInsetsController;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Draws system-bar insets to match the current presentation; it stores no application state. */
final class ZicmuAppearance extends Drawable {
    static final int IVORY=Color.rgb(255,250,240), INK=Color.rgb(25,21,37), YELLOW=Color.rgb(255,237,0);
    private final Activity activity;
    private final WebView web;
    private final Paint paint=new Paint();
    private int canvas=IVORY, navigation=INK, bottomInset;
    private String route="";

    ZicmuAppearance(Activity activity,FrameLayout host,WebView web){
        this.activity=activity;this.web=web;host.setBackground(this);
        activity.getWindow().setStatusBarContrastEnforced(false);
        activity.getWindow().setNavigationBarContrastEnforced(false);
        apply("collection");
    }
    void bottomInset(int value){if(bottomInset!=value){bottomInset=value;invalidateSelf();}}
    void apply(String next){
        if(route.equals(next))return;route=next;
        boolean player="player".equals(route),fullScreen=player||"queue".equals(route);
        canvas=player?YELLOW:IVORY;navigation=fullScreen?canvas:INK;
        web.setBackgroundColor(canvas);
        WindowInsetsController controller=activity.getWindow().getInsetsController();
        if(controller!=null){
            int light=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
            if(fullScreen)light|=WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            controller.setSystemBarsAppearance(light,WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        invalidateSelf();
    }
    @Override public void draw(Canvas surface){
        paint.setColor(canvas);surface.drawRect(getBounds(),paint);
        paint.setColor(navigation);surface.drawRect(getBounds().left,Math.max(getBounds().top,getBounds().bottom-bottomInset),getBounds().right,getBounds().bottom,paint);
    }
    @Override public void setAlpha(int alpha){}
    @Override public void setColorFilter(ColorFilter filter){}
    @Override public int getOpacity(){return PixelFormat.OPAQUE;}
}
