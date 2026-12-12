package app.saytrail.practice;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.SpeechRecognizer;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import java.nio.charset.StandardCharsets;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONException;
import android.view.*;
import android.webkit.*;
import java.util.*;
import java.io.*;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView web;
    private PermissionRequest pendingMic;
    private TextToSpeech speaker;
    private volatile boolean speechReady;
    private volatile String speechEngine;
    private int generation;
    private String pendingBackup, recognitionTag;
    private int recognitionId;
    private SpeechRecognizer recognizer;

    private void run(String code) {
        runOnUiThread(() -> { if(web != null)web.evaluateJavascript(code,null); });
    }
    private boolean ready(Voice voice) {
        return voice != null && voice.getLocale() != null && voice.getName() != null
            && (voice.getFeatures() == null ||
                !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
    }
    private final class Device {
        @JavascriptInterface public void writeBackup(String json) {
            runOnUiThread(()->{
                if(json==null || json.length()>8388608 || web==null || !web.hasWindowFocus())return;
                pendingBackup=json;
                chooseBackup(true);
            });
        }
        @JavascriptInterface public void readBackup(){
            runOnUiThread(()->{if(web!=null && web.hasWindowFocus())chooseBackup(false);});
        }
        @JavascriptInterface public boolean canRecognize(){
            if(Build.VERSION.SDK_INT<31)return false;
            try{return SpeechRecognizer.isOnDeviceRecognitionAvailable(MainActivity.this);}
            catch(RuntimeException unavailable){return false;}
        }
        @JavascriptInterface public void recognize(String lang,int id){
            runOnUiThread(()->{
                cancelRecognition();
                recognitionId=id;
                recognitionTag=lang;
                if(web==null || !web.hasWindowFocus() || lang==null || !lang.matches("[A-Za-z-]{2,12}") ||
                    !canRecognize() || pendingMic!=null){recognitionResult(null); return;}
                if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},3);
                else listen();
            });
        }
        @JavascriptInterface public void cancelRecognitionRequest(){runOnUiThread(()->cancelRecognition());}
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
        @JavascriptInterface public String voices(){
            JSONArray result = new JSONArray();
            if (!speechReady || speaker == null) return result.toString();
            try {
                Set<Voice> available = speaker.getVoices();
                if (available == null) return result.toString();
                for (Voice v : available) {
                    if (!ready(v)) continue;
                    result.put(new JSONObject()
                        .put("name",v.getName())
                        .put("voiceURI",speechEngine+"/"+v.getName())
                        .put("lang",v.getLocale().toLanguageTag())
                        .put("quality",v.getQuality())
                        .put("localService",!v.isNetworkConnectionRequired()));
                }
            } catch (JSONException | RuntimeException e) {
                return "[]";
            }
            return result.toString();
        }
        @JavascriptInterface public boolean speakVoice(String uri, String name, String lang, boolean online,
                String words, double rate, int request){
            if (!speechReady || speaker == null || words == null
                || words.length() > TextToSpeech.getMaxSpeechInputLength()
                || !(speechEngine+"/"+name).equals(uri)) return false;
            try {
                Set<Voice> available = speaker.getVoices();
                if (available == null || !Objects.equals(speechEngine,speaker.getDefaultEngine())) return false;
                for (Voice v : available) {
                    if (!ready(v) || !v.getName().equals(name)
                        || !v.getLocale().toLanguageTag().equals(lang)
                        || v.isNetworkConnectionRequired() != online) continue;
                    if (speaker.setVoice(v) != TextToSpeech.SUCCESS) return false;
                    Voice active = speaker.getVoice();
                    if (!ready(active) || !active.getName().equals(name)
                        || !active.getLocale().toLanguageTag().equals(lang)
                        || active.isNetworkConnectionRequired() != online) return false;
                    if (speaker.setSpeechRate(rate < 0.9 ? 0.76f : 1f) != TextToSpeech.SUCCESS) return false;
                    return speaker.speak(words, TextToSpeech.QUEUE_FLUSH, null,
                        Integer.toString(request)) == TextToSpeech.SUCCESS;
                }
            } catch (RuntimeException e) {
                return false;
            }
            return false;
        }
    }

    private void cancelRecognition(){
        recognitionTag=null;
        SpeechRecognizer old=recognizer;
        recognizer=null;
        if(old!=null){old.cancel(); old.destroy();}
    }
    private void recognitionResult(String text){
        int id=recognitionId;
        cancelRecognition();
        run("window.heard?.("+id+","+(text==null?"null":JSONObject.quote(text))+")");
    }
    private void listen(){
        if(recognitionTag==null || Build.VERSION.SDK_INT<31)return;
        try {
            SpeechRecognizer current=SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            recognizer=current;
            current.setRecognitionListener(new RecognitionListener(){
                public void onReadyForSpeech(Bundle p){}
                public void onBeginningOfSpeech(){}
                public void onRmsChanged(float v){}
                public void onBufferReceived(byte[] bytes){}
                public void onEndOfSpeech(){}
                public void onPartialResults(Bundle p){}
                public void onEvent(int type,Bundle p){}
                public void onError(int code){if(current==recognizer)recognitionResult(null);}
                public void onResults(Bundle b){
                    if(current!=recognizer)return;
                    ArrayList<String> words=b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    recognitionResult(words==null || words.isEmpty()?null:words.get(0));
                }
            });
            current.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE,recognitionTag)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true));
        }catch(RuntimeException failure){recognitionResult(null);}
    }
    private void chooseBackup(boolean writing){
        Intent pick=new Intent(writing?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
        if(writing)pick.putExtra(Intent.EXTRA_TITLE,"saytrail-"+java.time.LocalDate.now()+".json");
        try {startActivityForResult(pick,writing?20:21);}
        catch(ActivityNotFoundException e){pendingBackup=null;run("window.onFileResult?.('File picker unavailable.')");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=20 && request!=21)return;
        String backup=pendingBackup;
        pendingBackup=null;
        if(result!=RESULT_OK || data==null)return;
        Uri uri=data.getData();
        if(uri==null || !"content".equals(uri.getScheme()))return;
        new Thread(()->{
            try{
                if(request==20){
                    if(backup==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        if(out==null)throw new IOException();
                        out.write(backup.getBytes(StandardCharsets.UTF_8));
                    }
                    run("window.onFileResult?.('Backup saved.')");
                }else{
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    try(InputStream input=getContentResolver().openInputStream(uri)){
                        if(input==null)throw new IOException();
                        byte[] block=new byte[8192];
                        int n;
                        while((n=input.read(block))!=-1){
                            if(bytes.size()+n>8388608)throw new IOException();
                            bytes.write(block,0,n);
                        }
                    }
                    String encoded=android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);
                    run("window.onFileResult?.('',new TextDecoder().decode(Uint8Array.from(atob('"+encoded+"'),c=>c.charCodeAt(0))))");
                }
            }catch(IOException|RuntimeException e){run("window.onFileResult?.('File unavailable or over 8 MB.')");}
        }).start();
    }
    private void permissionResult(){
        run("window.onNotificationPermission?.("+Reminder.allowed(this)+")");
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==1)permissionResult();
        if(code==3 && recognitionTag!=null){
            if(results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED)listen();
            else recognitionResult(null);
        }
        if(code==2 && pendingMic!=null){
            PermissionRequest request=pendingMic;
            pendingMic=null;
            if(results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED && web!=null)
                request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else request.deny();
        }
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
                headers.put("Content-Security-Policy","default-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-src 'none'; base-uri 'none'; form-action 'none'");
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
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){
                String[] audio={PermissionRequest.RESOURCE_AUDIO_CAPTURE};
                String origin=request.getOrigin().toString();
                if(!(ORIGIN.equals(origin) || ORIGIN.equals(origin+"/")) ||
                        !Arrays.equals(audio, request.getResources()) || pendingMic!=null){
                    request.deny();
                }else if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED){
                    request.grant(audio);
                }else{
                    pendingMic=request;
                    requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},2);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request){
                if(pendingMic==request)pendingMic=null;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                return resource(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                return !request.getUrl().toString().startsWith(ORIGIN+"index.html#");
            }
        });
        initSpeech();
        web.loadUrl(ORIGIN+"index.html"+(resume?"#resume":"#today"));
    }

    private void initSpeech(){
        speechReady=false;
        int current=++generation;
        if(speaker!=null)speaker.shutdown();
        speaker=new TextToSpeech(this,status->{
            if (current!=generation || web==null) return;
            speechReady=status==TextToSpeech.SUCCESS;
            if (speechReady && speaker != null) {
                speechEngine=speaker.getDefaultEngine();
                speaker.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                    @Override public void onStart(String id){}
                    @Override public void onDone(String id){
                        if(id!=null && id.matches("[0-9]+"))run("window.onVoiceDone?.("+id+")");
                    }
                    @Override public void onError(String id){
                        if (id != null && id.matches("[0-9]+")) run("window.onVoiceError?.("+id+")");
                    }
                });
                run("window.onVoiceReady?.()");
            }
        });
    }

    @Override public void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if("resume".equals(intent.getAction()))run("window.fromAlert?.()");
    }
    @Override public void onResume(){
        super.onResume();
        if(speechReady && speaker!=null && !Objects.equals(speechEngine,speaker.getDefaultEngine())){
            initSpeech();
            run("window.onVoiceReady?.()");
        }
        Reminder.reconcile(this,false);
    }
    @Override public void onBackPressed(){ run("window.goBack ? window.goBack() : SaytrailAndroid.minimize()"); }
    @Override public void onDestroy(){
        cancelRecognition();
        if(pendingMic!=null){pendingMic.deny();pendingMic=null;}
        speechReady=false;
        if(speaker!=null)speaker.shutdown();
        if(web!=null){web.removeJavascriptInterface("SaytrailAndroid");web.destroy();web=null;}
        super.onDestroy();
    }
}
