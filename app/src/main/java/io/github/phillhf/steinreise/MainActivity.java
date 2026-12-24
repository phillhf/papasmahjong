package io.github.phillhf.steinreise;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Zeigt das Spiel aus den mitgelieferten Dateien an. */
public class MainActivity extends Activity {
    private static final int GRUND = 0xFF0B151C;
    private static final int SPEICHERN = 1, HOLEN = 2, GROESSTE_DATEI = 4 * 1024 * 1024;
    private WebView web;
    private boolean bereit; // Seite ist geladen
    private Runnable danach; // wartet, bis die Seite geladen ist (Android kann die App während der Dateiauswahl beenden)

    @Override
    protected void onCreate(Bundle stand) {
        super.onCreate(stand);
        // Handys bleiben im Hochformat, damit die Steine groß sind. Tablets dürfen sich drehen.
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        }
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // Lautstärketasten regeln das Spiel
        FrameLayout rahmen = new FrameLayout(this);
        rahmen.setBackgroundColor(GRUND);
        web = new WebView(this);
        web.setBackgroundColor(GRUND);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bruecke(), "App");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String adresse) {
                bereit = true;
                if (danach != null) {
                    danach.run();
                    danach = null;
                }
            }
        });
        rahmen.addView(web);
        // Abstand zu Statusleiste, Navigationsleiste und Kameraloch
        rahmen.setOnApplyWindowInsetsListener((v, i) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets r = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(r.left, r.top, r.right, r.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(),
                    i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
        setContentView(rahmen);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::zurueck);
        }
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Was das Spiel von Android braucht: eine Datei speichern oder öffnen. Den Ort wählt immer der Nutzer selbst. */
    private class Bruecke {
        @JavascriptInterface
        public void speichern(String name) {
            waehle(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SPEICHERN);
        }

        @JavascriptInterface
        public void holen() {
            // Alle Dateien anbieten: Viele Dateiverwaltungen kennen den Typ JSON nicht und würden die Sicherung ausgrauen
            waehle(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), HOLEN);
        }
    }

    @SuppressWarnings("deprecation") // der Nachfolger braucht eine zusätzliche Bibliothek
    private void waehle(Intent auswahl, int wofuer) {
        runOnUiThread(() -> {
            try {
                startActivityForResult(auswahl.addCategory(Intent.CATEGORY_OPENABLE), wofuer);
            } catch (ActivityNotFoundException e) {
                web.evaluateJavascript("melde('Auf diesem Gerät gibt es keine Dateiauswahl.')", null);
            }
        });
    }

    @Override
    protected void onActivityResult(int wofuer, int ergebnis, Intent daten) {
        super.onActivityResult(wofuer, ergebnis, daten);
        if (ergebnis != RESULT_OK || daten == null || daten.getData() == null) return;
        Uri datei = daten.getData();
        Runnable tun = wofuer == SPEICHERN ? () -> schreibe(datei) : () -> lies(datei);
        if (bereit) tun.run(); else danach = tun;
    }

    private void schreibe(Uri datei) {
        web.evaluateJavascript("sicherungsText()", antwort -> new Thread(() -> {
            boolean gut = false;
            // „wt“ leert eine vorhandene Datei, sonst blieben Reste der alten Sicherung stehen
            try (OutputStream aus = getContentResolver().openOutputStream(datei, "wt")) {
                if (aus != null) {
                    aus.write(((String) new JSONTokener(antwort).nextValue()).getBytes(StandardCharsets.UTF_8));
                    gut = true;
                }
            } catch (IOException | JSONException | RuntimeException e) {
                gut = false;
            }
            melde("gesichert(" + gut + ")");
        }).start());
    }

    private void lies(Uri datei) {
        new Thread(() -> {
            String text = "";
            try (InputStream ein = getContentResolver().openInputStream(datei)) {
                ByteArrayOutputStream alles = new ByteArrayOutputStream();
                byte[] stueck = new byte[8192];
                int n;
                while (ein != null && (n = ein.read(stueck)) > 0 && alles.size() < GROESSTE_DATEI) alles.write(stueck, 0, n);
                text = new String(alles.toByteArray(), StandardCharsets.UTF_8);
            } catch (IOException | RuntimeException e) {
                text = "";
            }
            melde("geholt(" + JSONObject.quote(text) + ")");
        }).start();
    }

    private void melde(String aufruf) {
        runOnUiThread(() -> {
            if (!isDestroyed()) web.evaluateJavascript(aufruf, null);
        });
    }

    private void zurueck() {
        web.evaluateJavascript("window.zurueckTaste ? zurueckTaste() : false", erledigt -> {
            if (!"true".equals(erledigt)) finish();
        });
    }

    @Override
    @SuppressWarnings({"deprecation", "GestureBackNavigation"}) // nur bis Android 12, danach gilt der Rückruf oben
    public void onBackPressed() {
        zurueck();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.pausieren && pausieren()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.weiter && weiter()", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
