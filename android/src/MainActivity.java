package br.renascer.novomundo.avaliacao;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;

public final class MainActivity extends Activity {
    private WebView game;
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        game = new WebView(this);
        game.setBackgroundColor(0xff041724);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); // android_asset remains accessible.
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        game.setWebViewClient(new LocalClient());
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }
    private static final class LocalClient extends WebViewClient {
        private boolean blocked(String url) {
            return !url.matches("file:///android_asset/index[.]html|http://(?:10(?:[.]\\d{1,3}){3}|192[.]168(?:[.]\\d{1,3}){2}|172[.](?:1[6-9]|2\\d|3[01])(?:[.]\\d{1,3}){2}|169[.]254(?:[.]\\d{1,3}){2})(?::\\d{1,5})?/?");
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return blocked(url);
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return blocked(request.getUrl().toString());
        }
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }
    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("typeof save==='function' && save()", null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
        immersive();
    }
    @Override public void onBackPressed() {
        if (game != null) {
            if (game.canGoBack()) game.goBack();
            else game.evaluateJavascript("typeof save==='function' && save(); typeof screen==='function' && screen('home');", null);
        }
    }
}
