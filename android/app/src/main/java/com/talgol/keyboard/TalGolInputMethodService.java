package com.talgol.keyboard;

import android.annotation.SuppressLint;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Rect;
import android.inputmethodservice.InputMethodService;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONArray;

public class TalGolInputMethodService extends InputMethodService {

    private WebView imeWebView;
    private NativeVoiceRecognizer voiceRecognizer;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private boolean floatingActive = false;
    private final Rect floatingTouchableRect = new Rect();

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    public View onCreateInputView() {
        imeWebView = new WebView(this);
        voiceRecognizer = new NativeVoiceRecognizer(this, imeWebView);
        imeWebView.setBackgroundColor(Color.TRANSPARENT);
        int heightPx = Math.round(350 * getResources().getDisplayMetrics().density);
        imeWebView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                heightPx
        ));

        WebSettings settings = imeWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);

        imeWebView.addJavascriptInterface(new ImeConnectionBridge(), "TalGolIMEConnection");

        imeWebView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse local = LocalAssetHelper.intercept(TalGolInputMethodService.this, request);
                return local != null ? local : super.shouldInterceptRequest(view, request);
            }
        });

        imeWebView.loadUrl(LocalAssetHelper.IME_URL);
        return imeWebView;
    }

    @Override
    public void onStartInputView(EditorInfo info, boolean restarting) {
        super.onStartInputView(info, restarting);
        if (imeWebView != null) {
            imeWebView.evaluateJavascript("window.dispatchEvent(new Event('focus'));", null);
        }
    }

    @Override
    public void onComputeInsets(Insets outInsets) {
        super.onComputeInsets(outInsets);
        if (floatingActive && imeWebView != null) {
            int decorHeight = getResources().getDisplayMetrics().heightPixels;
            if (getWindow() != null && getWindow().getWindow() != null) {
                int h = getWindow().getWindow().getDecorView().getHeight();
                if (h > 0) decorHeight = h;
            }
            outInsets.contentTopInsets = decorHeight;
            outInsets.visibleTopInsets = decorHeight;
            outInsets.touchableInsets = Insets.TOUCHABLE_INSETS_REGION;
            if (!floatingTouchableRect.isEmpty()) {
                outInsets.touchableRegion.set(floatingTouchableRect);
            } else {
                int w = getResources().getDisplayMetrics().widthPixels;
                int fallbackTop = Math.max(0, decorHeight - Math.round(320 * getResources().getDisplayMetrics().density));
                outInsets.touchableRegion.set(0, fallbackTop, w, decorHeight);
            }
        }
    }

    @Override
    public void onDestroy() {
        if (voiceRecognizer != null) {
            voiceRecognizer.destroy();
            voiceRecognizer = null;
        }
        if (imeWebView != null) {
            imeWebView.destroy();
            imeWebView = null;
        }
        super.onDestroy();
    }

    private class ImeConnectionBridge {

        @JavascriptInterface
        public void commitText(String text) {
            if (text == null) return;
            InputConnection ic = getCurrentInputConnection();
            if (ic == null) return;
            if ("\n".equals(text)) {
                sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER);
            } else {
                ic.commitText(text, 1);
            }
        }

        @JavascriptInterface
        public void deleteSurrounding(int beforeLength, int afterLength) {
            InputConnection ic = getCurrentInputConnection();
            if (ic == null) return;
            CharSequence selected = ic.getSelectedText(0);
            if (!TextUtils.isEmpty(selected)) {
                ic.commitText("", 1);
            } else {
                ic.deleteSurroundingText(Math.max(0, beforeLength), Math.max(0, afterLength));
            }
        }

        @JavascriptInterface
        public void replaceText(int beforeCount, String newText) {
            InputConnection ic = getCurrentInputConnection();
            if (ic == null) return;
            ic.beginBatchEdit();
            if (beforeCount > 0) {
                ic.deleteSurroundingText(beforeCount, 0);
            }
            if (newText != null && !newText.isEmpty()) {
                ic.commitText(newText, 1);
            }
            ic.endBatchEdit();
        }

        @JavascriptInterface
        public void performEditAction(String action) {
            InputConnection ic = getCurrentInputConnection();
            if (ic == null || action == null) return;
            switch (action) {
                case "Undo":
                    ic.performContextMenuAction(android.R.id.undo);
                    break;
                case "Redo":
                    ic.performContextMenuAction(android.R.id.redo);
                    break;
                case "Cut":
                    ic.performContextMenuAction(android.R.id.cut);
                    break;
                case "Copy":
                    ic.performContextMenuAction(android.R.id.copy);
                    break;
                case "Copy all":
                    ic.beginBatchEdit();
                    ic.performContextMenuAction(android.R.id.selectAll);
                    ic.performContextMenuAction(android.R.id.copy);
                    ic.endBatchEdit();
                    break;
                case "Paste":
                    ic.performContextMenuAction(android.R.id.paste);
                    break;
                case "Select all":
                    ic.performContextMenuAction(android.R.id.selectAll);
                    break;
                case "delete all":
                    ic.beginBatchEdit();
                    ic.performContextMenuAction(android.R.id.selectAll);
                    ic.commitText("", 1);
                    ic.endBatchEdit();
                    break;
                case "Left":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_LEFT);
                    break;
                case "Right":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_RIGHT);
                    break;
                case "Up":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_UP);
                    break;
                case "Down":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_DOWN);
                    break;
                case "Move HOME":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_MOVE_HOME);
                    break;
                case "Move END":
                    sendDownUpKeyEvents(KeyEvent.KEYCODE_MOVE_END);
                    break;
                default:
                    break;
            }
        }

        @JavascriptInterface
        public void hideKeyboard() {
            mainHandler.post(() -> requestHideSelf(0));
        }

        @JavascriptInterface
        public void switchNextIme() {
            mainHandler.post(() -> {
                InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.showInputMethodPicker();
                }
            });
        }

        @JavascriptInterface
        public String getSavedConfig() {
            SharedPreferences prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE);
            return prefs.getString(MainActivity.KEY_STUDIO_CONFIG, "");
        }

        @JavascriptInterface
        public void syncConfig(String jsonConfig) {
            if (jsonConfig == null) return;
            SharedPreferences prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE);
            prefs.edit().putString(MainActivity.KEY_STUDIO_CONFIG, jsonConfig).apply();
        }

        @JavascriptInterface
        public void startVoiceRecognition(String lang) {
            if (voiceRecognizer != null) {
                voiceRecognizer.start(lang);
            }
        }

        @JavascriptInterface
        public void stopVoiceRecognition() {
            if (voiceRecognizer != null) {
                voiceRecognizer.stop();
            }
        }

        @JavascriptInterface
        public int deleteVoiceChunks(String chunksJson) {
            InputConnection ic = getCurrentInputConnection();
            if (ic == null || chunksJson == null || chunksJson.isEmpty()) return 0;
            int deletedCount = 0;
            try {
                JSONArray arr = new JSONArray(chunksJson);
                ic.beginBatchEdit();
                for (int i = 0; i < arr.length(); i++) {
                    String chunk = arr.optString(i, "");
                    if (chunk.isEmpty()) continue;

                    CharSequence beforeSeq = ic.getTextBeforeCursor(4000, 0);
                    if (beforeSeq == null) {
                        ic.deleteSurroundingText(chunk.length(), 0);
                        deletedCount++;
                        continue;
                    }

                    String before = beforeSeq.toString();
                    if (before.endsWith(chunk)) {
                        ic.deleteSurroundingText(chunk.length(), 0);
                        deletedCount++;
                    } else {
                        String trimmed = chunk.trim();
                        if (!trimmed.isEmpty() && before.endsWith(trimmed + " ")) {
                            ic.deleteSurroundingText(trimmed.length() + 1, 0);
                            deletedCount++;
                        } else if (!trimmed.isEmpty() && before.endsWith(trimmed)) {
                            ic.deleteSurroundingText(trimmed.length(), 0);
                            deletedCount++;
                        } else {
                            int idx = before.lastIndexOf(chunk);
                            String target = chunk;
                            if (idx < 0 && !trimmed.isEmpty()) {
                                idx = before.lastIndexOf(trimmed);
                                target = trimmed;
                            }
                            if (idx >= 0) {
                                int distFromEnd = before.length() - idx;
                                String tail = before.substring(idx + target.length());
                                ic.deleteSurroundingText(distFromEnd, 0);
                                if (!tail.isEmpty()) {
                                    ic.commitText(tail, 1);
                                }
                                deletedCount++;
                            }
                        }
                    }
                }
                ic.endBatchEdit();
            } catch (Exception ignored) {
                try {
                    ic.endBatchEdit();
                } catch (Exception ignoredAgain) {
                }
            }
            return deletedCount;
        }

        @JavascriptInterface
        public String getTextBeforeCursor(int maxChars) {
            InputConnection ic = getCurrentInputConnection();
            if (ic == null) return "";
            try {
                CharSequence seq = ic.getTextBeforeCursor(Math.max(1, Math.min(512, maxChars)), 0);
                return seq != null ? seq.toString() : "";
            } catch (Exception ignored) {
                return "";
            }
        }

        @JavascriptInterface
        public void setFloatingBounds(
                boolean floating,
                float leftCss,
                float topCss,
                float rightCss,
                float bottomCss,
                float viewportW,
                float viewportH
        ) {
            mainHandler.post(() -> {
                if (imeWebView == null) return;
                boolean modeChanged = (floatingActive != floating);
                floatingActive = floating;

                int dockedHeight = Math.round(350 * getResources().getDisplayMetrics().density);
                int screenHeight = getResources().getDisplayMetrics().heightPixels;
                ViewGroup.LayoutParams lp = imeWebView.getLayoutParams();
                int targetHeight = floating ? screenHeight : dockedHeight;

                if (lp != null && lp.height != targetHeight) {
                    lp.height = targetHeight;
                    imeWebView.setLayoutParams(lp);
                }

                if (floating && rightCss > leftCss && bottomCss > topCss) {
                    int[] loc = new int[2];
                    imeWebView.getLocationInWindow(loc);
                    float density = getResources().getDisplayMetrics().density;
                    float scaleX = (viewportW > 0 && imeWebView.getWidth() > 0)
                            ? (imeWebView.getWidth() / viewportW)
                            : density;
                    float scaleY = (viewportH > 0 && imeWebView.getHeight() > 0)
                            ? (imeWebView.getHeight() / viewportH)
                            : density;

                    int l = loc[0] + Math.round(leftCss * scaleX);
                    int t = loc[1] + Math.round(topCss * scaleY);
                    int r = loc[0] + Math.round(rightCss * scaleX);
                    int b = loc[1] + Math.round(bottomCss * scaleY);
                    floatingTouchableRect.set(l, t, r, b);
                } else {
                    floatingTouchableRect.setEmpty();
                }

                if (modeChanged || floating) {
                    imeWebView.requestLayout();
                }
            });
        }
    }
}
