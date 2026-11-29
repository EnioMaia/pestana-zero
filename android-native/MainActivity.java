package br.com.pestanazero;

import android.os.Bundle;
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

    @CapacitorPlugin(name = "PzKeys")
    public static class PzKeys extends Plugin {
        @PluginMethod
        public void setCapture(PluginCall call) {
            capture = Boolean.TRUE.equals(call.getBoolean("on", false));
            call.resolve();
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PzKeys.class);
        super.onCreate(savedInstanceState);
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
