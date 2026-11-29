package br.com.pestanazero;

import android.content.Intent;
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

    @CapacitorPlugin(name = "PzKeys")
    public static class PzKeys extends Plugin {
        @PluginMethod
        public void setCapture(PluginCall call) {
            capture = Boolean.TRUE.equals(call.getBoolean("on", false));
            call.resolve();
        }

        /* Abre a página da cifra num navegador interno invisível (igual ao Chrome) e lê o bloco da cifra */
        private static final String EXTRACT = "(function(){var ps=[].slice.call(document.querySelectorAll('pre'));if(!ps.length)return '';"
            + "var p=ps.sort(function(a,b){return b.textContent.length-a.textContent.length})[0];if(p.textContent.length<20)return '';var ar='';"
            + "[].forEach.call(document.querySelectorAll('script[type=\"application/ld+json\"]'),function(s){try{var j=JSON.parse(s.textContent);if(j.byArtist&&j.byArtist.name)ar=j.byArtist.name}catch(e){}});"
            + "return JSON.stringify({ar:ar,h:'<title>'+document.title.replace(/</g,'')+'</title>'+p.outerHTML});})()";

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
        readShare(getIntent());
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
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
