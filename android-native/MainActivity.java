package br.com.pestanazero;

import android.content.Intent;
import android.os.Bundle;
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
