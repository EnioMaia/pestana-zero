package br.com.pestanazero;

import android.content.Intent;
import android.app.AlertDialog;
import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.JSObject;
import android.view.KeyEvent;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Repassa teclas de volume (controle de selfie) e botões de mídia (fone)
   para o app enquanto o modo palco ou a tela "+ Botão" estiverem abertos. */
public class MainActivity extends BridgeActivity {
    static volatile boolean capture = false;
    static volatile JSObject pendingShare = null;
    static volatile String pendingUrl = null;
    static MainActivity self;
    PzKeys pz;
    FrameLayout browserRoot; WebView bwv; Button bImport, bSites; TextView bTitle; int imported = 0; String homeUrl = "https://www.cifraclub.com.br/", bMode = "cifra";
    final Handler ui = new Handler(Looper.getMainLooper());

    /* Lê a cifra da página aberta: busca a versão original (sem quebras do celular) e, se não der, usa a página na tela */
    static final String BROWSER_EXTRACT = "(function(){var h='';try{var x=new XMLHttpRequest();x.open('GET',location.href,false);x.send();"
        + "var m=x.responseText.match(new RegExp('<pre[^]*?</pre>','gi'));if(m){m.sort(function(a,b){return b.length-a.length});h=m[0]}}catch(e){}"
        + "if(!h||h.replace(new RegExp('<[^>]+>','g'),'').length<40){var ps=[].slice.call(document.querySelectorAll('pre'));if(!ps.length)return '';"
        + "ps.sort(function(a,b){return b.textContent.length-a.textContent.length});if(ps[0].textContent.length<40)return '';h=ps[0].outerHTML}"
        + "var ar='',bc=[];[].forEach.call(document.querySelectorAll('script[type=\"application/ld+json\"]'),function(s){try{var j=JSON.parse(s.textContent);if(j.byArtist&&j.byArtist.name)ar=j.byArtist.name;if(j.itemListElement)bc=j.itemListElement.map(function(i){return i.name||(i.item&&i.item.name)||''})}catch(e){}});"
        + "return JSON.stringify({ar:ar,bc:bc,h:'<title>'+document.title.replace(new RegExp('<','g'),'')+'</title>'+h});})()";

    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    int sysBar(String name) { int id = getResources().getIdentifier(name, "dimen", "android"); return id > 0 ? getResources().getDimensionPixelSize(id) : 0; }
    Button mkBtn(String t) {
        Button b = new Button(this); b.setText(t); b.setAllCaps(false); b.setTextColor(0xFFF4EEE6); b.setTextSize(18);
        GradientDrawable g = new GradientDrawable(); g.setColor(0xFF2A2420); g.setCornerRadius(dp(12)); b.setBackground(g);
        b.setMinWidth(dp(44)); b.setMinimumWidth(dp(44)); b.setMinHeight(dp(44)); b.setMinimumHeight(dp(44)); b.setPadding(dp(10), 0, dp(10), 0);
        return b;
    }
    void showBrowser(String url, String mode) {
        bMode = mode == null ? "cifra" : mode;
        if (browserRoot == null) {
            Context c = this;
            browserRoot = new FrameLayout(c); browserRoot.setBackgroundColor(0xFF0F0D0C); browserRoot.setClickable(true);
            LinearLayout col = new LinearLayout(c); col.setOrientation(LinearLayout.VERTICAL);
            LinearLayout bar = new LinearLayout(c); bar.setOrientation(LinearLayout.HORIZONTAL); bar.setGravity(Gravity.CENTER_VERTICAL);
            bar.setBackgroundColor(0xFF1A1715); bar.setPadding(dp(8), sysBar("status_bar_height") + dp(6), dp(8), dp(8));
            Button close = mkBtn("✕"), back = mkBtn("‹"), home = mkBtn("⌂"), sites = mkBtn("Sites"); bSites = sites;
            bTitle = new TextView(c); bTitle.setTextColor(0xFFF4EEE6); bTitle.setTextSize(15); bTitle.setSingleLine(true); bTitle.setEllipsize(TextUtils.TruncateAt.END);
            bTitle.setTypeface(Typeface.DEFAULT_BOLD); bTitle.setPadding(dp(10), 0, dp(10), 0);
            LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT); sp.setMargins(0, 0, dp(6), 0);
            bar.addView(close, sp); bar.addView(back, sp); bar.addView(home, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT));
            bar.addView(bTitle, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)); bar.addView(sites);
            bwv = new WebView(c);
            bwv.getSettings().setJavaScriptEnabled(true); bwv.getSettings().setDomStorageEnabled(true);
            bwv.setWebViewClient(new WebViewClient() {
                @Override public void onPageFinished(WebView v, String u) { bTitle.setText(v.getTitle() == null ? u : v.getTitle()); }
            });
            col.addView(bar, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
            col.addView(bwv, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
            browserRoot.addView(col, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
            bImport = new Button(c); bImport.setAllCaps(false); bImport.setTextSize(16); bImport.setTypeface(Typeface.DEFAULT_BOLD); bImport.setTextColor(0xFF1B0F08);
            GradientDrawable g = new GradientDrawable(); g.setColor(0xFFFF8A4C); g.setCornerRadius(dp(28)); bImport.setBackground(g);
            bImport.setPadding(dp(26), dp(14), dp(26), dp(14)); bImport.setElevation(dp(8));
            FrameLayout.LayoutParams fl = new FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
            fl.bottomMargin = sysBar("navigation_bar_height") + dp(22);
            browserRoot.addView(bImport, fl);
            close.setOnClickListener(v -> hideBrowser());
            back.setOnClickListener(v -> { if (bwv.canGoBack()) bwv.goBack(); });
            home.setOnClickListener(v -> bwv.loadUrl(homeUrl));
            home.setContentDescription("Início do site");
            sites.setOnClickListener(v -> chooseSite());
            bImport.setOnClickListener(v -> doImport());
            ((FrameLayout) getWindow().getDecorView()).addView(browserRoot, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        }
        imported = 0; resetImportBtn(); bSites.setVisibility("yt".equals(bMode) ? View.GONE : View.VISIBLE);
        browserRoot.setVisibility(View.VISIBLE); browserRoot.bringToFront();
        if (url != null && url.length() > 0) { homeUrl = url; bwv.loadUrl(url); }
    }
    void resetImportBtn() { bImport.setEnabled(true); String t = "yt".equals(bMode) ? "＋  Adicionar ao repertório" : "⬇  Importar esta cifra"; bImport.setText(imported > 0 ? t + "  ·  " + imported : t); }
    void browserStatus(String t) {
        bImport.setText(t); ui.removeCallbacksAndMessages(null); ui.postDelayed(this::resetImportBtn, 2200);
    }
    void chooseSite() {
        final String[] names = { "Cifra Club", "Cifras.com.br", "Ultimate Guitar", "Buscar no Google" };
        final String[] urls = { "https://www.cifraclub.com.br/", "https://www.cifras.com.br/", "https://www.ultimate-guitar.com/", "https://www.google.com/search?q=cifra" };
        new AlertDialog.Builder(this).setTitle("Abrir site de cifras").setItems(names, (d, w) -> { homeUrl = urls[w]; bwv.loadUrl(urls[w]); }).show();
    }
    static final String YT_EXTRACT = "(function(){var u=location.href;var m=u.match(new RegExp('(?:[?&]v=|youtu\\\\.be/|/shorts/|/live/)([A-Za-z0-9_-]{11})'));if(!m)return '';"
        + "var t=(document.title||'').replace(new RegExp('\\\\s*-\\\\s*YouTube\\\\s*$'),'');var c='';var a=document.querySelector('ytm-slim-owner-renderer .slim-owner-channel-name, .slim-owner-channel-name, #owner #channel-name a, ytm-channel-name');if(a)c=a.textContent.trim();"
        + "return JSON.stringify({vid:m[1],title:t,channel:c,url:u});})()";
    void doImport() {
        if ("yt".equals(bMode)) {
            bImport.setEnabled(false); bImport.setText("Adicionando…");
            bwv.evaluateJavascript(YT_EXTRACT, value -> {
                if (value != null && value.length() > 4 && !"null".equals(value) && !"\"\"".equals(value)) {
                    JSObject d = new JSObject(); d.put("raw", value); if (pz != null) pz.emit("ytadd", d); else browserStatus("Abra o app de novo e tente");
                } else browserStatus("Abra um vídeo para adicionar");
            });
            return;
        }
        bImport.setEnabled(false); bImport.setText("Importando…");
        bwv.evaluateJavascript(BROWSER_EXTRACT, value -> {
            if (value != null && value.length() > 4 && !"null".equals(value) && !"\"\"".equals(value)) {
                JSObject d = new JSObject(); d.put("raw", value); d.put("url", bwv.getUrl());
                if (pz != null) pz.emit("cifra", d); else browserStatus("Abra o app de novo e tente");
            } else browserStatus("Abra a página de uma música para importar");
        });
    }
    void hideBrowser() {
        if (browserRoot == null || browserRoot.getVisibility() != View.VISIBLE) return;
        browserRoot.setVisibility(View.GONE);
        JSObject d = new JSObject(); d.put("count", imported);
        if (pz != null) pz.emit("browserClosed", d);
    }

    @CapacitorPlugin(name = "PzKeys")
    public static class PzKeys extends Plugin {
        @PluginMethod
        public void setCapture(PluginCall call) {
            capture = Boolean.TRUE.equals(call.getBoolean("on", false));
            call.resolve();
        }

        /* Abre a página da cifra num navegador interno invisível (igual ao Chrome) e lê o bloco da cifra */
        private static final String EXTRACT = "(function(){var ps=[].slice.call(document.querySelectorAll('pre'));if(!ps.length)return '';"
            + "var p=ps.sort(function(a,b){return b.textContent.length-a.textContent.length})[0];if(p.textContent.length<20)return '';var ar='',bc=[];"
            + "[].forEach.call(document.querySelectorAll('script[type=\"application/ld+json\"]'),function(s){try{var j=JSON.parse(s.textContent);if(j.byArtist&&j.byArtist.name)ar=j.byArtist.name;if(j.itemListElement)bc=j.itemListElement.map(function(i){return i.name||(i.item&&i.item.name)||''})}catch(e){}});"
            + "return JSON.stringify({ar:ar,bc:bc,h:'<title>'+document.title.replace(/</g,'')+'</title>'+p.outerHTML});})()";

        @PluginMethod
        public void fetchCifra(PluginCall call) {
            final String url = call.getString("url");
            if (url == null) { call.reject("sem link"); return; }
            getActivity().runOnUiThread(() -> {
                final Handler h = new Handler(Looper.getMainLooper());
                final WebView wv = new WebView(getContext());
                final boolean[] done = { false }, started = { false };
                wv.getSettings().setJavaScriptEnabled(true);
                wv.getSettings().setDomStorageEnabled(true);
                // versão de computador, para o site não quebrar as linhas como faz no celular
                wv.getSettings().setUserAgentString("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");
                wv.getSettings().setUseWideViewPort(true);
                wv.getSettings().setLoadWithOverviewMode(true);
                wv.setAlpha(0f);
                final ViewGroup root = (ViewGroup) getActivity().getWindow().getDecorView();
                root.addView(wv, new ViewGroup.LayoutParams(1600, 1200));
                final Runnable finish = () -> { try { root.removeView(wv); wv.destroy(); } catch (Exception ignored) {} };
                final Runnable[] extract = new Runnable[1];
                final int[] tries = { 0 };
                extract[0] = () -> wv.evaluateJavascript(EXTRACT, value -> {
                    if (done[0]) return;
                    if (value != null && value.length() > 4 && !"null".equals(value)) {
                        done[0] = true; JSObject r = new JSObject(); r.put("raw", value); call.resolve(r); finish.run();
                    } else if (++tries[0] < 24) h.postDelayed(extract[0], 800);
                    else { done[0] = true; call.reject("Não achei a cifra nessa página"); finish.run(); }
                });
                wv.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView view, String u) {
                        if (!started[0]) { started[0] = true; h.postDelayed(extract[0], 700); }
                    }
                });
                h.postDelayed(() -> { if (!done[0]) { done[0] = true; call.reject("A página demorou demais para abrir"); finish.run(); } }, 30000);
                wv.loadUrl(url);
            });
        }

        public void emit(String ev, JSObject d) { notifyListeners(ev, d); }

        @PluginMethod
        public void openBrowser(PluginCall call) {
            final String url = call.getString("url", "https://www.cifraclub.com.br/");
            final String mode = call.getString("mode", "cifra");
            final MainActivity a = (MainActivity) getActivity(); a.pz = this;
            a.runOnUiThread(() -> { a.showBrowser(url, mode); call.resolve(); });
        }

        @PluginMethod
        public void browserStatus(PluginCall call) {
            final String t = call.getString("text", "");
            final boolean ok = Boolean.TRUE.equals(call.getBoolean("ok", true));
            final MainActivity a = (MainActivity) getActivity();
            a.runOnUiThread(() -> { if (a.bImport != null) { if (ok) a.imported++; a.browserStatus(t); } call.resolve(); });
        }

        // salva o vídeo gravado direto na galeria (Filmes/Palco Cifras), sem passar pelo Compartilhar
        @PluginMethod
        public void saveVideo(PluginCall call) {
            final String uri = call.getString("uri");
            final String name = call.getString("name", "palco-cifras.mp4");
            final String mime = call.getString("mime", "video/mp4");
            if (uri == null) { call.reject("sem arquivo"); return; }
            new Thread(() -> {
                try {
                    java.io.File src = new java.io.File(android.net.Uri.parse(uri).getPath());
                    android.content.Context ctx = getContext();
                    String where;
                    if (android.os.Build.VERSION.SDK_INT >= 29) {
                        android.content.ContentValues cv = new android.content.ContentValues();
                        cv.put(android.provider.MediaStore.Video.Media.DISPLAY_NAME, name);
                        cv.put(android.provider.MediaStore.Video.Media.MIME_TYPE, mime);
                        cv.put(android.provider.MediaStore.Video.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_MOVIES + "/Palco Cifras");
                        cv.put(android.provider.MediaStore.Video.Media.IS_PENDING, 1);
                        android.content.ContentResolver cr = ctx.getContentResolver();
                        android.net.Uri dst = cr.insert(android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);
                        if (dst == null) throw new Exception("galeria indisponível");
                        try (java.io.InputStream in = new java.io.FileInputStream(src); java.io.OutputStream out = cr.openOutputStream(dst)) {
                            byte[] buf = new byte[1 << 16]; int n; while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        }
                        cv.clear(); cv.put(android.provider.MediaStore.Video.Media.IS_PENDING, 0); cr.update(dst, cv, null, null);
                        where = "Galeria › Filmes › Palco Cifras";
                    } else {
                        java.io.File dir = new java.io.File(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_MOVIES), "Palco Cifras");
                        dir.mkdirs();
                        java.io.File out = new java.io.File(dir, name);
                        try (java.io.InputStream in = new java.io.FileInputStream(src); java.io.OutputStream o = new java.io.FileOutputStream(out)) {
                            byte[] buf = new byte[1 << 16]; int n; while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                        }
                        android.media.MediaScannerConnection.scanFile(ctx, new String[]{ out.getAbsolutePath() }, new String[]{ mime }, null);
                        where = "Filmes/Palco Cifras";
                    }
                    JSObject r = new JSObject(); r.put("where", where); call.resolve(r);
                } catch (Exception e) { call.reject(e.getMessage() == null ? "falhou" : e.getMessage()); }
            }).start();
        }

        @PluginMethod
        public void getUrl(PluginCall call) {
            JSObject r = new JSObject();
            if (pendingUrl != null) r.put("url", pendingUrl);
            pendingUrl = null;
            call.resolve(r);
        }

        @PluginMethod
        public void getShare(PluginCall call) {
            JSObject r = pendingShare != null ? pendingShare : new JSObject();
            pendingShare = null;
            call.resolve(r);
        }
    }

    /* Texto recebido pelo "Compartilhar" do Android */
    private void readShare(Intent intent) {
        if (intent == null) return;
        if (Intent.ACTION_VIEW.equals(intent.getAction()) && intent.getData() != null
                && "br.com.pestanazero".equals(intent.getData().getScheme())) {
            pendingUrl = intent.getData().toString();
            intent.setAction(Intent.ACTION_MAIN);
            if (bridge != null && bridge.getWebView() != null) {
                JSObject o = new JSObject(); o.put("url", pendingUrl);
                bridge.triggerWindowJSEvent("pzurl", o.toString());
            }
            return;
        }
        if ((Intent.ACTION_SEND.equals(intent.getAction()) || Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction())) && readAudioShare(intent)) return;
        if (!Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null) { CharSequence cs = intent.getCharSequenceExtra(Intent.EXTRA_TEXT); if (cs != null) text = cs.toString(); }
        if (text == null || text.trim().isEmpty()) return;
        String title = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        JSObject o = new JSObject();
        o.put("text", text);
        o.put("title", title == null ? "" : title);
        pendingShare = o;
        intent.setAction(Intent.ACTION_MAIN);
        if (bridge != null && bridge.getWebView() != null) {
            bridge.triggerWindowJSEvent("pzshare", o.toString());
        }
    }

    /* Áudio ou vídeo compartilhado de outro app: copia para o cache e entrega ao app */
    boolean readAudioShare(Intent intent) {
        String type = intent.getType();
        java.util.ArrayList<android.net.Uri> uris = new java.util.ArrayList<>();
        try {
            if (Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction())) {
                java.util.ArrayList<android.os.Parcelable> l = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
                if (l != null) for (android.os.Parcelable x : l) if (x instanceof android.net.Uri) uris.add((android.net.Uri) x);
            } else {
                android.os.Parcelable x = intent.getParcelableExtra(Intent.EXTRA_STREAM);
                if (x instanceof android.net.Uri) uris.add((android.net.Uri) x);
            }
        } catch (Exception e) { return false; }
        if (uris.isEmpty()) return false;
        if (type != null && !(type.startsWith("audio/") || type.startsWith("video/") || type.equals("application/ogg") || type.equals("*/*") || type.equals("application/octet-stream"))) return false;
        intent.setAction(Intent.ACTION_MAIN);
        final android.content.ContentResolver cr = getContentResolver();
        new Thread(() -> {
            com.getcapacitor.JSArray arr = new com.getcapacitor.JSArray();
            java.io.File dir = new java.io.File(getCacheDir(), "pzshare"); dir.mkdirs();
            java.io.File[] old = dir.listFiles(); if (old != null) for (java.io.File f : old) f.delete();
            int i = 0;
            for (android.net.Uri u : uris) {
                try {
                    String name = "audio" + i;
                    try (android.database.Cursor c = cr.query(u, new String[]{android.provider.OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                        if (c != null && c.moveToFirst()) { String n = c.getString(0); if (n != null) name = n; }
                    } catch (Exception ignored) {}
                    String mt = cr.getType(u);
                    java.io.File out = new java.io.File(dir, (i++) + "_" + name.replaceAll("[\\\\/:*?\"<>|]", "_"));
                    try (java.io.InputStream in = cr.openInputStream(u); java.io.OutputStream os = new java.io.FileOutputStream(out)) {
                        byte[] buf = new byte[65536]; int r; while ((r = in.read(buf)) > 0) os.write(buf, 0, r);
                    }
                    JSObject f = new JSObject(); f.put("path", out.getAbsolutePath()); f.put("name", name); f.put("type", mt == null ? "" : mt); f.put("size", out.length());
                    arr.put(f);
                } catch (Exception ignored) {}
            }
            JSObject o = new JSObject(); o.put("files", arr);
            new Handler(Looper.getMainLooper()).post(() -> {
                pendingShare = o;
                if (bridge != null && bridge.getWebView() != null) bridge.triggerWindowJSEvent("pzshare", o.toString());
            });
        }).start();
        return true;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        readShare(intent);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PzKeys.class);
        super.onCreate(savedInstanceState);
        self = this;
        readShare(getIntent());
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        // navegador de cifras aberto: voltar navega para trás e, na primeira página, fecha
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && browserRoot != null && browserRoot.getVisibility() == View.VISIBLE) {
            if (e.getAction() == KeyEvent.ACTION_UP) { if (bwv.canGoBack()) bwv.goBack(); else hideBrowser(); }
            return true;
        }
        // voltar do celular: volta a tela anterior do app; só sai (vai pro fundo) no Início
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP) {
                final WebView w = bridge != null ? bridge.getWebView() : null;
                if (w == null) { moveTaskToBack(true); return true; }
                w.evaluateJavascript("window.pzBack?pzBack():'none'", r -> {
                    String v = r == null ? "" : r;
                    if (v.contains("ok")) return;
                    if (w.canGoBack()) { w.goBack(); return; }
                    if (v.contains("exit")) { moveTaskToBack(true); return; }
                    w.evaluateJavascript("(function(){var h=location.hash||'';if(h&&h!=='#home'){location.replace('#home');return 'ok'}return 'exit'})()", r2 -> {
                        if (r2 == null || !r2.contains("ok")) moveTaskToBack(true);
                    });
                });
            }
            return true;
        }
        String code = null;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_VOLUME_UP: code = "AudioVolumeUp"; break;
            case KeyEvent.KEYCODE_VOLUME_DOWN: code = "AudioVolumeDown"; break;
            case KeyEvent.KEYCODE_HEADSETHOOK:
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE: code = "MediaPlayPause"; break;
            case KeyEvent.KEYCODE_MEDIA_NEXT: code = "MediaTrackNext"; break;
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: code = "MediaTrackPrevious"; break;
            default: break;
        }
        if (code != null && capture) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0 && bridge != null) {
                bridge.triggerWindowJSEvent("pzkey", "{\"code\":\"" + code + "\"}");
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }
}
