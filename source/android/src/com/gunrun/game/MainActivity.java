package com.gunrun.game;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;

/* GUN RUN for Android: shows the online game (always the newest version).
   Without internet the same address is served from the copy inside the app, so progress stays in one place. */
public class MainActivity extends Activity {
  static final String HOST = "pipipotato339-jpg.github.io";
  static final String BASE = "https://" + HOST + "/gun-run/";
  WebView web;
  boolean offline = false;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    requestWindowFeature(Window.FEATURE_NO_TITLE);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    web = new WebView(this);
    web.setBackgroundColor(0xFF160C2C);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setCacheMode(WebSettings.LOAD_DEFAULT);
    s.setUserAgentString(s.getUserAgentString() + " GunRunApp/1.0");
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!offline || !HOST.equals(r.getUrl().getHost())) return null;
        String p = r.getUrl().getPath();
        if (p == null || !p.startsWith("/gun-run")) return null;
        String f = p.substring("/gun-run".length()).replaceFirst("^/", "");
        if (f.isEmpty()) f = "index.html";
        try {
          InputStream in = getAssets().open(f);
          return new WebResourceResponse(mime(f), "utf-8", in);
        } catch (Exception e) { return null; }
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame() && !offline) { offline = true; v.loadUrl(BASE + "index.html"); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        String h = r.getUrl().getHost();
        if (HOST.equals(h)) return false;
        try { startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ex) { }
        return true;
      }
    });
    setContentView(web);
    immersive();
    if (b != null) web.restoreState(b); else web.loadUrl(BASE);
  }
  static String mime(String f) {
    if (f.endsWith(".html")) return "text/html";
    if (f.endsWith(".js")) return "application/javascript";
    if (f.endsWith(".json") || f.endsWith(".webmanifest")) return "application/json";
    if (f.endsWith(".png")) return "image/png";
    return "application/octet-stream";
  }
  void immersive() {
    web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
  @Override public void onBackPressed() {
    web.evaluateJavascript("(function(){try{if(typeof modalOpen==='function'&&modalOpen()){closeModal();return 1}if(typeof UI!=='undefined'&&UI.cur&&UI.cur!=='lobby'&&!G){UI.show('lobby');return 1}if(typeof G!=='undefined'&&G&&UI.pauseBattle){UI.pauseBattle();return 1}}catch(e){}return 0})()",
      (res) -> { if (!"1".equals(res)) MainActivity.super.onBackPressed(); });
  }
}
