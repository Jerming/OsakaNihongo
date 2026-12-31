package dev.jerming.osaka;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/index.html";
    private static final int SAVE = 1, IMPORT = 2;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private String pendingBackup;
    private TextToSpeech engine;
    private boolean japanese;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        int surface = getColor(R.color.surface);
        root.setBackgroundColor(surface);
        web = new WebView(this);
        web.setBackgroundColor(surface);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBlockNetworkLoads(true);
        web.addJavascriptInterface(new LocalTools(), "Osaka");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                String path = uri.getPath();
                if ("https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getAuthority()) && path != null) {
                    String type = null;
                    switch (path) {
                        case "/index.html": type="text/html"; break;
                        case "/data.js": case "/app.js": type="application/javascript"; break;
                        case "/app.css": type="text/css"; break;
                        case "/mark.svg": type="image/svg+xml"; break;
                    }
                    if (type != null) try {
                        return new WebResourceResponse(type, "UTF-8",
                            getAssets().open(path.substring(1)));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null, null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                if (uri.buildUpon().fragment(null).build().toString().equals(START)) return false;
                if (req.isForMainFrame() && req.hasGesture() && "https".equals(uri.getScheme())) {
                    try {startActivity(new Intent(Intent.ACTION_VIEW, uri));}
                    catch (ActivityNotFoundException ex) {message("找不到瀏覽器");}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = result;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"), IMPORT);
                } catch (ActivityNotFoundException ex) {
                    picker = null;
                    result.onReceiveValue(null);
                    message("無法開啟檔案選擇器");
                }
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        }
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    // Preserve the reading route when Android recreates this activity for night mode.
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    private void message(String s) {
        Toast.makeText(this, s, Toast.LENGTH_SHORT).show();
    }

    private final class LocalTools {
        @JavascriptInterface public void backup(String json) {
            if (json == null || json.length() > 6000000) return;
            runOnUiThread(() -> {
                if (pendingBackup != null) return;
                pendingBackup = json;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                        .putExtra(Intent.EXTRA_TITLE,"osaka-"+java.time.LocalDate.now()+".json"), SAVE);
                } catch (ActivityNotFoundException ex) {
                    pendingBackup = null;
                    message("無法儲存，請檢查檔案選擇器");
                }
            });
        }
        @JavascriptInterface public void say(String text) {
            if (text == null || text.length() > 2000) return;
            runOnUiThread(() -> {
                if (engine != null) {speak(text); return;}
                engine = new TextToSpeech(MainActivity.this, status -> {
                    if (engine == null || isDestroyed()) return;
                    if (status == TextToSpeech.SUCCESS && engine.getVoices() != null) {
                        for (Voice voice:engine.getVoices()) {
                            if (!voice.isNetworkConnectionRequired() && "ja".equals(voice.getLocale().getLanguage())
                                && !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
                                && engine.setVoice(voice) == TextToSpeech.SUCCESS) {
                                japanese = true;
                                engine.setSpeechRate(0.9f);
                                break;
                            }
                        }
                    }
                    speak(text);
                });
            });
        }
    }

    private void speak(String text) {
        if (!japanese || engine.speak(text,TextToSpeech.QUEUE_FLUSH,null,"osaka") == TextToSpeech.ERROR) {
            message("請先在系統安裝日文離線語音");
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri doc = result == RESULT_OK && data != null ? data.getData() : null;
        if (doc != null && !"content".equals(doc.getScheme())) doc = null;
        if (request == IMPORT && picker != null) {
            picker.onReceiveValue(doc == null ? null : new Uri[]{doc});
            picker = null;
        } else if (request == SAVE) {
            String json = pendingBackup;
            pendingBackup = null;
            if (doc == null) return;
            if (json == null) {message("請重新匯出");return;}
            try (OutputStream os = getContentResolver().openOutputStream(doc, "wt")) {
                if (os == null) throw new IOException();
                os.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException ex) {
                message("無法儲存檔案");
                return;
            }
            message("已匯出進度");
        }
    }

    private void back() {
        web.evaluateJavascript("(() => {const d=document.querySelector('dialog[open]');if(d){d.close();return true}return false})()", closed -> {
            if ("true".equals(closed)) return;
            if (web.canGoBack()) web.goBack();
            else finish();
        });
    }
    @Override public void onBackPressed() {back();}
    @Override protected void onDestroy() {
        if (picker != null) picker.onReceiveValue(null);
        if (engine != null) {engine.stop(); engine.shutdown();engine=null;}
        web.removeJavascriptInterface("Osaka");
        web.destroy();super.onDestroy();
    }
}
