package app.saytrail.practice;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import java.util.*;
import java.io.*;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView web;
    private TextToSpeech speaker;
    private volatile boolean speechReady;

    private void run(String code) {
        runOnUiThread(() -> { if(web != null)web.evaluateJavascript(code,null); });
    }
    private final class Device {
        @JavascriptInterface public boolean motionAllowed(){
            return android.animation.ValueAnimator.areAnimatorsEnabled();
        }
        @JavascriptInterface public void haptic(boolean correct){
            runOnUiThread(() -> {
                if (web == null || !web.hasWindowFocus()) return;
                int effect = HapticFeedbackConstants.VIRTUAL_KEY;
                if (Build.VERSION.SDK_INT >= 30) {
                    effect = correct ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.REJECT;
                }
                web.performHapticFeedback(effect);
            });
        }
        @JavascriptInterface public String newId(){return UUID.randomUUID().toString();}
        @JavascriptInterface public void stopAudio(){if(speechReady && speaker!=null)speaker.stop();}
        @JavascriptInterface public String readProfile(){ return Reminder.prefs(MainActivity.this).getString("profile",""); }
        @JavascriptInterface public boolean saveProfile(String profile,String info){ return Reminder.save(MainActivity.this,profile,info); }
        @JavascriptInterface public String history(){ return Reminder.prefs(MainActivity.this).getString("history","[]"); }
        @JavascriptInterface public boolean allowed(){ return Reminder.allowed(MainActivity.this); }
        @JavascriptInterface public boolean testNotice(String title,String message){ return Reminder.show(MainActivity.this,title,message,true); }
        @JavascriptInterface public void requestPermission(){
            runOnUiThread(()->{
                if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},1);
                else permissionResult();
            });
        }
        @JavascriptInterface public void openSettings(){
            runOnUiThread(()->startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName())));
        }
        @JavascriptInterface public void minimize(){ runOnUiThread(()->moveTaskToBack(true)); }
        @JavascriptInterface public boolean canSpeak(String tag){
            return speechReady && speaker!=null && speaker.isLanguageAvailable(Locale.forLanguageTag(tag))>=0;
        }
        @JavascriptInterface public void speak(String tag,String words){
            if(canSpeak(tag)) {
                speaker.setLanguage(Locale.forLanguageTag(tag));
                speaker.setSpeechRate(0.85f);
                speaker.speak(words,TextToSpeech.QUEUE_FLUSH,null,"practice");
            }
        }
    }

    private void permissionResult(){
        run("window.onNotificationPermission?.("+Reminder.allowed(this)+")");
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==1)permissionResult();
    }

    private WebResourceResponse resource(Uri url) {
        String path = url.getPath();
        if (url.toString().startsWith(ORIGIN) && path != null && path.matches("/[a-z]+\\.(html|css|js|svg|png|woff2)")) {
            String name = path.substring(1);
            String ext = name.substring(name.lastIndexOf('.')+1);
            String mime = "text/html";
            if(ext.equals("css"))mime="text/css";
            if(ext.equals("js"))mime="text/javascript";
            if(ext.equals("svg"))mime="image/svg+xml";
            if(ext.equals("png"))mime="image/png";
            if(ext.equals("woff2"))mime="font/woff2";
            try {
                Map<String,String> headers=new HashMap<>();
                headers.put("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src 'none'; base-uri 'none'; form-action 'none'");
                headers.put("Cache-Control","no-store");
                return new WebResourceResponse(mime,"UTF-8",200,"OK",headers,getAssets().open(name));
            } catch(IOException missing) { android.util.Log.e("Saytrail","Missing bundled asset "+name); }
        }
        return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        Reminder.channel(this);
        web=new WebView(this);
        web.setBackgroundColor(0xfff8fafc);
        android.widget.FrameLayout root = new android.widget.FrameLayout(this);
        root.setBackgroundColor(0xfff8fafc);
        root.addView(web);
        root.setOnApplyWindowInsetsListener((view,insets)->{
            if(Build.VERSION.SDK_INT>=30){
                Insets safe=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(safe.left,safe.top,safe.right,safe.bottom);
                return WindowInsets.CONSUMED;
            }
            return view.onApplyWindowInsets(insets);
        });
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        setContentView(root);
        boolean resume = "resume".equals(getIntent().getAction());
        getIntent().setAction(Intent.ACTION_MAIN);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new Device(),"SaytrailAndroid");
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                return resource(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                return !request.getUrl().toString().startsWith(ORIGIN+"index.html#");
            }
        });
        speaker=new TextToSpeech(this,status->{
            speechReady=status==TextToSpeech.SUCCESS;
            if(speechReady)run("window.onVoiceReady?.()");
        });
        web.loadUrl(ORIGIN+"index.html"+(resume?"#resume":"#today"));
    }

    @Override public void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if("resume".equals(intent.getAction()))run("window.fromAlert?.()");
    }
    @Override public void onResume(){ super.onResume(); Reminder.reconcile(this,false); }
    @Override public void onBackPressed(){ run("window.goBack ? window.goBack() : SaytrailAndroid.minimize()"); }
    @Override public void onDestroy(){
        speechReady=false;
        if(speaker!=null)speaker.shutdown();
        if(web!=null){web.removeJavascriptInterface("SaytrailAndroid");web.destroy();web=null;}
        super.onDestroy();
    }
}
