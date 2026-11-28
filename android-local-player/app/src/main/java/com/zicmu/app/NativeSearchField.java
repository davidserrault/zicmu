package com.zicmu.app;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.text.Editable;
import android.text.InputFilter;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.WebView;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import org.json.JSONObject;

/** A real Android text editor, positioned over the local page's reserved search slot. */
final class NativeSearchField {
    interface Listener {void changed(String value);void submitted(String value);default void focused(){}}
    private final Context context;
    private final FrameLayout host;
    private final LinearLayout container;
    private final EditText editor;
    private final ImageButton clear;
    private final Listener listener;
    private boolean suppress=false,shown=false,keyboardVisible=false;
    private int maxLength=4096;private boolean geometryHidePending;
    private final Runnable geometryHide=()->{geometryHidePending=false;hide();};

    NativeSearchField(Context context,FrameLayout host,Listener listener){
        this.context=context;this.host=host;this.listener=listener;
        container=new LinearLayout(context);container.setOrientation(LinearLayout.HORIZONTAL);container.setGravity(Gravity.CENTER_VERTICAL);
        GradientDrawable background=new GradientDrawable();background.setColor(Color.WHITE);background.setCornerRadius(dp(12));background.setStroke(dp(2),ZicmuAppearance.INK);container.setBackground(background);
        container.setPadding(dp(12),0,dp(2),0);container.setVisibility(View.GONE);
        ImageView icon=new ImageView(context);icon.setImageDrawable(new SearchGlyph(context,false));icon.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        container.addView(icon,new LinearLayout.LayoutParams(dp(24),dp(24)));
        editor=new EditText(context);editor.setSingleLine(true);editor.setMaxLines(1);editor.setHorizontallyScrolling(true);editor.setGravity(Gravity.CENTER_VERTICAL);
        editor.setTextSize(16);editor.setTextColor(ZicmuAppearance.INK);editor.setHintTextColor(Color.rgb(81,75,94));editor.setBackground(context.getDrawable(R.drawable.zicmu_ripple));
        editor.setPadding(dp(8),0,0,0);editor.setIncludeFontPadding(false);editor.setTypeface(context.getResources().getFont(R.font.archivo));
        editor.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_NORMAL);
        editor.setImeOptions(EditorInfo.IME_ACTION_SEARCH|EditorInfo.IME_FLAG_NO_EXTRACT_UI);
        editor.setFilters(new InputFilter[]{new InputFilter.LengthFilter(4096)});
        editor.setHint("Search tracks");editor.setContentDescription("Search tracks");editor.setSaveEnabled(false);
        container.addView(editor,new LinearLayout.LayoutParams(0,-1,1));
        clear=new ImageButton(context);clear.setImageDrawable(new SearchGlyph(context,true));clear.setBackground(context.getDrawable(R.drawable.zicmu_ripple));clear.setContentDescription("Clear search");clear.setPadding(dp(12),dp(12),dp(12),dp(12));
        clear.setMinimumWidth(dp(48));clear.setMinimumHeight(dp(48));container.addView(clear,new LinearLayout.LayoutParams(dp(48),-1));
        clear.setOnClickListener(view->{editor.setText("");editor.requestFocus();showKeyboard();});
        editor.addTextChangedListener(new TextWatcher(){
            @Override public void beforeTextChanged(CharSequence text,int start,int count,int after){}
            @Override public void onTextChanged(CharSequence text,int start,int before,int count){updateClear();if(!suppress)listener.changed(text.toString());}
            @Override public void afterTextChanged(Editable text){}
        });
        editor.setOnFocusChangeListener((view,focused)->{if(focused)listener.focused();});
        editor.setOnEditorActionListener((view,action,event)->{
            if(action==EditorInfo.IME_ACTION_SEARCH||event!=null&&event.getKeyCode()==KeyEvent.KEYCODE_ENTER){
                if(event==null||event.getAction()==KeyEvent.ACTION_UP){listener.submitted(editor.getText().toString());dismissKeyboard();}
                return true;
            }
            return false;
        });
        host.addView(container,new FrameLayout.LayoutParams(0,0,Gravity.TOP|Gravity.LEFT));updateClear();
    }

    void update(JSONObject state,WebView web){
        if(!state.optBoolean("visible")||web==null||web.getWidth()<=0||web.getHeight()<=0){hide();return;}
        double viewport=state.optDouble("viewportWidth",0),x=state.optDouble("x",Double.NaN),y=state.optDouble("y",Double.NaN),width=state.optDouble("width",Double.NaN),height=state.optDouble("height",Double.NaN);
        if(!Double.isFinite(viewport)||viewport<=0||!Double.isFinite(x)||!Double.isFinite(y)||!Double.isFinite(width)||!Double.isFinite(height)||width<=0||height<=0||width>viewport+1){deferGeometryHide();return;}
        double ratio=web.getWidth()/viewport;
        if(!Double.isFinite(ratio)||ratio<=0||x< -1/ratio||y< -1/ratio||x+width>viewport+1/ratio||y+height>web.getHeight()/ratio+1/ratio){deferGeometryHide();return;}
        int nativeX=(int)Math.round(x*ratio),nativeY=(int)Math.round(y*ratio),nativeWidth=(int)Math.round(width*ratio),nativeHeight=(int)Math.round(height*ratio);
        if(nativeX< -1||nativeY< -1||nativeWidth<dp(48)||nativeHeight<dp(48)-1||nativeX+nativeWidth>web.getWidth()+1||nativeY+nativeHeight>web.getHeight()+1){deferGeometryHide();return;}
        container.removeCallbacks(geometryHide);geometryHidePending=false;
        FrameLayout.LayoutParams params=new FrameLayout.LayoutParams(nativeWidth,nativeHeight,Gravity.TOP|Gravity.LEFT);
        // FrameLayout applies host padding itself. The WebView's own position already includes it.
        params.leftMargin=web.getLeft()-host.getPaddingLeft()+Math.max(0,nativeX);params.topMargin=web.getTop()-host.getPaddingTop()+Math.max(0,nativeY);
        FrameLayout.LayoutParams previous=(FrameLayout.LayoutParams)container.getLayoutParams();
        if(previous.width!=params.width||previous.height!=params.height||previous.leftMargin!=params.leftMargin||previous.topMargin!=params.topMargin)container.setLayoutParams(params);
        int limit=Math.max(1,Math.min(4096,state.optInt("maxLength",4096)));
        if(limit!=maxLength){suppress=true;try{editor.setFilters(new InputFilter[]{new InputFilter.LengthFilter(limit)});maxLength=limit;}finally{suppress=false;}}
        String value=state.optString("value","");if(value.length()>limit)value=value.substring(0,limit);
        if(!value.contentEquals(editor.getText())&&(!editor.hasFocus()||state.optBoolean("forceValue"))){
            suppress=true;try{editor.setText(value);editor.setSelection(editor.length());}finally{suppress=false;}
        }
        String placeholder=state.optString("placeholder","Search tracks");if(placeholder.length()>128)placeholder=placeholder.substring(0,128);if(!android.text.TextUtils.equals(editor.getHint(),placeholder))editor.setHint(placeholder);String label=state.optString("label",placeholder);if(label.length()>128)label=label.substring(0,128);if(!android.text.TextUtils.equals(editor.getContentDescription(),label))editor.setContentDescription(label);
        container.setVisibility(View.VISIBLE);shown=true;if(host.indexOfChild(container)!=host.getChildCount()-1)container.bringToFront();updateClear();
        if(state.optBoolean("focus")){editor.requestFocus();editor.post(this::showKeyboard);}
    }

    void onKeyboardVisibility(boolean visible){keyboardVisible=visible;}
    boolean handleBack(){
        if(shown&&editor.hasFocus()&&keyboardVisible){dismissKeyboard();return true;}
        if(editor.hasFocus())editor.clearFocus();return false;
    }
    void dismissKeyboard(){
        if(!editor.hasFocus())return;
        try{InputMethodManager keyboard=(InputMethodManager)context.getSystemService(Context.INPUT_METHOD_SERVICE);if(keyboard!=null)keyboard.hideSoftInputFromWindow(editor.getWindowToken(),0);}catch(RuntimeException ignored){}
        editor.clearFocus();keyboardVisible=false;
    }
    void deferGeometryHide(){
        // Insets and the WebView viewport can update on adjacent frames during IME animation.
        // Keep editing focus briefly until the page supplies its next valid bounds.
        if(!editor.hasFocus()){hide();return;}
        if(!geometryHidePending){geometryHidePending=true;container.postDelayed(geometryHide,400);}
    }
    void hide(){container.removeCallbacks(geometryHide);geometryHidePending=false;if(shown||editor.hasFocus())dismissKeyboard();shown=false;container.setVisibility(View.GONE);}
    void dispose(){hide();if(container.getParent()==host)host.removeView(container);}
    private void showKeyboard(){if(!shown||!editor.hasFocus())return;InputMethodManager keyboard=(InputMethodManager)context.getSystemService(Context.INPUT_METHOD_SERVICE);if(keyboard!=null)keyboard.showSoftInput(editor,InputMethodManager.SHOW_IMPLICIT);}
    private void updateClear(){clear.setVisibility(editor.length()==0?View.INVISIBLE:View.VISIBLE);}
    private int dp(int value){return Math.round(value*context.getResources().getDisplayMetrics().density);}

    private static final class SearchGlyph extends Drawable {
        private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);private final boolean close;
        SearchGlyph(Context context,boolean close){this.close=close;paint.setStyle(Paint.Style.STROKE);paint.setColor(Color.rgb(81,75,94));paint.setStrokeWidth(2*context.getResources().getDisplayMetrics().density);paint.setStrokeCap(Paint.Cap.ROUND);}
        @Override public void draw(Canvas canvas){Rect bounds=getBounds();float scale=Math.min(bounds.width(),bounds.height())/24f,left=bounds.exactCenterX()-12*scale,top=bounds.exactCenterY()-12*scale;if(close){canvas.drawLine(left+7*scale,top+7*scale,left+17*scale,top+17*scale,paint);canvas.drawLine(left+17*scale,top+7*scale,left+7*scale,top+17*scale,paint);}else{canvas.drawCircle(left+10.5f*scale,top+10.5f*scale,6.5f*scale,paint);canvas.drawLine(left+15.5f*scale,top+15.5f*scale,left+21*scale,top+21*scale,paint);}}
        @Override public void setAlpha(int alpha){paint.setAlpha(alpha);invalidateSelf();}
        @Override public void setColorFilter(ColorFilter filter){paint.setColorFilter(filter);invalidateSelf();}
        @Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}
    }
}
