package app.pokedexultra;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Shows the site full screen, which browsers don't promise: no status bar, no dark mode
 * over the themes. Screens come from the site, so only changes in here need a new APK.
 */
public class MainActivity extends Activity {
    /** The system splash screen waits for the first page at most this long. */
    private static final long SPLASH_MS = 2500;
    private static final int SAVE_FILE = 1;
    private static final int PICK_FILE = 2;

    private WebView web;
    private LinearLayout offline;
    private boolean failed;
    private boolean drawn;
    /** What to write once the user chooses where, and who waits for the file they pick. */
    private String fileText;
    private ValueCallback<Uri[]> picked;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.background));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        // The site has its own: without this, Android draws a gray one over it.
        web.setVerticalScrollBarEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 33) settings.setAlgorithmicDarkeningAllowed(false);
        // The site shows the opening when it sees this (src/lib/launch.ts).
        settings.setUserAgentString(settings.getUserAgentString() + " PokedexUltraApp/" + BuildConfig.VERSION_NAME);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new FilePicker());
        web.addJavascriptInterface(new Bridge(), "PokedexUltraApp");

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.background));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        root.addView(offline = offlineScreen(), new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        getWindow().setDecorFitsSystemWindows(false);
        makeRoomForKeyboard(root);
        hideStatusBar();
        keepSplash(root);

        if (saved != null) fileText = saved.getString("fileText");
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(BuildConfig.SITE + "/");
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher()
                .registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
    }

    /** Hidden until pulled from the top; the line for gestures stays, over the app. */
    private void hideStatusBar() {
        WindowInsetsController bars = getWindow().getInsetsController();
        if (bars == null) return;
        bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsets.Type.statusBars());
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) hideStatusBar();
    }

    /** The page gets the camera cutout and the gesture bar as safe areas; the keyboard shrinks it. */
    private void makeRoomForKeyboard(View root) {
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int keyboard = insets.getInsets(WindowInsets.Type.ime()).bottom;
            view.setPadding(0, 0, 0, keyboard);
            if (keyboard == 0) return insets;
            return new WindowInsets.Builder(insets)
                .setInsets(WindowInsets.Type.ime(), Insets.NONE)
                .setInsets(WindowInsets.Type.navigationBars(), Insets.NONE)
                .build();
        });
    }

    /** Goes from the splash screen straight to the closed Pokédex, without an empty screen. */
    private void keepSplash(View root) {
        long limit = SystemClock.uptimeMillis() + SPLASH_MS;
        root.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                if (!drawn && SystemClock.uptimeMillis() < limit) {
                    root.postInvalidateDelayed(50);
                    return false;
                }
                root.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
    }

    /** Same scheme, host and port: comparing only the start would let https://site.com.evil.com in. */
    private static boolean isSite(Uri uri) {
        Uri site = Uri.parse(BuildConfig.SITE);
        return site.getScheme().equals(uri.getScheme())
            && site.getHost().equals(uri.getHost())
            && site.getPort() == uri.getPort();
    }

    /** What the site can ask for, as window.PokedexUltraApp (src/lib/launch.ts). */
    private class Bridge {
        /** Color of the phone's own buttons, which sit over the bottom of the theme. */
        @JavascriptInterface
        public void setDarkButtons(boolean dark) {
            int flag = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            runOnUiThread(() -> {
                WindowInsetsController bars = getWindow().getInsetsController();
                if (bars != null) bars.setSystemBarsAppearance(dark ? flag : 0, flag);
            });
        }

        /** Asks where to save a file; the page hears how it went in a "filesaved" event. */
        @JavascriptInterface
        public void saveFile(String name, String text) {
            runOnUiThread(() -> {
                if (fileText != null) return;
                fileText = text;
                Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, name);
                if (!choose(save, SAVE_FILE)) finishSaving("failed");
            });
        }
    }

    /** The system's own screens for files: they need no permission to the storage. */
    private boolean choose(Intent intent, int request) {
        try {
            startActivityForResult(intent, request);
            return true;
        } catch (ActivityNotFoundException noScreen) {
            return false;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri file = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == SAVE_FILE) {
            finishSaving(file == null ? "cancelled" : write(file) ? "saved" : "failed");
        } else if (request == PICK_FILE && picked != null) {
            picked.onReceiveValue(file == null ? null : new Uri[] { file });
            picked = null;
        }
    }

    private boolean write(Uri file) {
        if (fileText == null) return false;
        try (OutputStream out = getContentResolver().openOutputStream(file, "wt")) {
            out.write(fileText.getBytes(StandardCharsets.UTF_8));
            return true;
        } catch (IOException | RuntimeException refused) {
            return false;
        }
    }

    private void finishSaving(String result) {
        fileText = null;
        web.evaluateJavascript("dispatchEvent(new CustomEvent('filesaved', { detail: '" + result + "' }))", null);
    }

    private class FilePicker extends WebChromeClient {
        /** Any type: apps that send files can change it, and the site checks what it opens. */
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (picked != null) picked.onReceiveValue(null);
            Intent open = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*");
            boolean opened = choose(open, PICK_FILE);
            picked = opened ? callback : null;
            return opened;
        }
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isSite(uri)) return false;
            if ("https".equals(uri.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception noBrowser) {
                    // Nothing can open it.
                }
            }
            return true;
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (!request.isForMainFrame()) return;
            failed = true;
            drawn = true;
            offline.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) {
            drawn = true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (!failed) offline.setVisibility(View.GONE);
            failed = false;
        }

        /** Android may end the page's process to free memory; without this the whole app closes. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }
    }

    private LinearLayout offlineScreen() {
        LinearLayout screen = new LinearLayout(this);
        screen.setOrientation(LinearLayout.VERTICAL);
        screen.setGravity(Gravity.CENTER);
        screen.setBackgroundColor(getColor(R.color.background));
        int margin = Math.round(28 * getResources().getDisplayMetrics().density);
        screen.setPadding(margin, margin, margin, margin);
        screen.addView(line(R.string.offline, 22));
        screen.addView(line(R.string.offline_text, 16));
        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setOnClickListener(view -> web.reload());
        screen.addView(retry, new LinearLayout.LayoutParams(-2, -2));
        screen.setVisibility(View.GONE);
        return screen;
    }

    private TextView line(int text, int size) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(size);
        view.setTextColor(Color.WHITE);
        view.setGravity(Gravity.CENTER);
        view.setPadding(0, 0, 0, Math.round(14 * getResources().getDisplayMetrics().density));
        return view;
    }

    /** Closes what is open over the page or goes back a page; at the end the app stays alive behind. */
    private void back() {
        String isOpen = "!!document.querySelector('[role=dialog], [role=listbox]')";
        web.evaluateJavascript(isOpen, open -> {
            if ("true".equals(open)) {
                web.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ESCAPE));
                web.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ESCAPE));
            } else if (web.canGoBack()) {
                web.goBack();
            } else {
                moveTaskToBack(true);
            }
        });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        back(); // Android 12 and older
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
        // Android may end the app while the user chooses the folder.
        state.putString("fileText", fileText);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
