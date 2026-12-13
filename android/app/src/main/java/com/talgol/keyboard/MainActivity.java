package com.talgol.keyboard;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.inputmethod.InputMethodInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity {

    public static final String PREFS_NAME = "talgol_prefs";
    public static final String KEY_STUDIO_CONFIG = "studio_config_json";
    private static final int REQ_RECORD_AUDIO = 1001;
    private static final int REQ_STORAGE_PERM = 1002;
    private static final int REQ_FILE_CHOOSER = 1003;
    private static final int REQ_SAF_EXPORT = 1004;
    private static final int REQ_SAF_IMPORT = 1005;

    private WebView webView;
    private PermissionRequest pendingWebPermission;
    private ValueCallback<Uri[]> fileChooserCallback;
    private NativeVoiceRecognizer voiceRecognizer;
    private String pendingOpenTab = "";
    private String pendingSafExportContent = "";
    private String pendingSafExportName = "talgol_layout.json";

    private void handleOpenTabIntent(Intent intent) {
        if (intent == null) return;
        String tab = intent.getStringExtra("open_tab");
        if (tab != null && !tab.isEmpty()) {
            pendingOpenTab = tab;
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__talgolOpenTab && window.__talgolOpenTab(" + JSONObject.quote(tab) + ");",
                        null
                );
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        handleOpenTabIntent(getIntent());

        webView = new WebView(this);
        setContentView(webView);
        voiceRecognizer = new NativeVoiceRecognizer(this, webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);

        webView.addJavascriptInterface(new NativeImeBridge(), "TalGolNativeIME");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse local = LocalAssetHelper.intercept(MainActivity.this, request);
                return local != null ? local : super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && !LocalAssetHelper.ASSET_HOST.equalsIgnoreCase(uri.getHost())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                        return true;
                    } catch (Exception ignored) {
                        return false;
                    }
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                for (String res : request.getResources()) {
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) {
                        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                            request.grant(request.getResources());
                        } else {
                            pendingWebPermission = request;
                            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_RECORD_AUDIO);
                        }
                        return;
                    }
                }
                request.deny();
            }

            @Override
            public boolean onShowFileChooser(
                    WebView view,
                    ValueCallback<Uri[]> filePathCallback,
                    FileChooserParams fileChooserParams
            ) {
                if (fileChooserCallback != null) {
                    fileChooserCallback.onReceiveValue(null);
                }
                fileChooserCallback = filePathCallback;
                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(intent, REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception e) {
                    fileChooserCallback = null;
                    return false;
                }
            }
        });

        webView.loadUrl(LocalAssetHelper.BASE_URL);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOpenTabIntent(intent);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (isMainStorageWritable()) {
            ensureTalGolFolders();
        }
        if (webView != null) {
            webView.evaluateJavascript("window.dispatchEvent(new Event('focus'));", null);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && webView != null) {
            webView.evaluateJavascript("window.dispatchEvent(new Event('focus'));", null);
            webView.postDelayed(() -> {
                if (webView != null) {
                    webView.evaluateJavascript("window.dispatchEvent(new Event('focus'));", null);
                }
            }, 180);
        }
    }

    private String querySafDisplayName(Uri uri) {
        if (uri == null) return "";
        try (Cursor cursor = getContentResolver().query(
                uri,
                new String[]{android.provider.OpenableColumns.DISPLAY_NAME},
                null,
                null,
                null
        )) {
            if (cursor != null && cursor.moveToFirst()) {
                String name = cursor.getString(0);
                if (name != null) return name;
            }
        } catch (Exception ignored) {
        }
        String last = uri.getLastPathSegment();
        return last != null ? last : "";
    }

    private void dispatchSafResultToWeb(String callbackName, JSONObject payload) {
        if (webView == null) return;
        final String js = "window." + callbackName + " && window." + callbackName + "(" + JSONObject.quote(payload.toString()) + ");";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER && fileChooserCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            fileChooserCallback.onReceiveValue(results);
            fileChooserCallback = null;
            return;
        }

        if (requestCode == REQ_SAF_EXPORT) {
            JSONObject res = new JSONObject();
            try {
                if (resultCode == Activity.RESULT_OK && data != null && data.getData() != null) {
                    Uri uri = data.getData();
                    try (OutputStream os = getContentResolver().openOutputStream(uri, "wt")) {
                        if (os != null) {
                            os.write(pendingSafExportContent.getBytes(StandardCharsets.UTF_8));
                            os.flush();
                        }
                    }
                    String displayName = querySafDisplayName(uri);
                    res.put("ok", true);
                    res.put("name", displayName.isEmpty() ? pendingSafExportName : displayName);
                    res.put("uri", uri.toString());
                } else {
                    res.put("ok", false);
                    res.put("cancelled", true);
                }
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage() != null ? e.getMessage() : "SAF export failed");
                } catch (Exception ignored) {
                }
            } finally {
                pendingSafExportContent = "";
            }
            dispatchSafResultToWeb("__talgolSafExportResult", res);
            return;
        }

        if (requestCode == REQ_SAF_IMPORT) {
            JSONObject res = new JSONObject();
            try {
                if (resultCode == Activity.RESULT_OK && data != null && data.getData() != null) {
                    Uri uri = data.getData();
                    String content = "";
                    try (InputStream is = getContentResolver().openInputStream(uri)) {
                        if (is != null) {
                            content = readAllBytes(is);
                        }
                    }
                    res.put("ok", true);
                    res.put("name", querySafDisplayName(uri));
                    res.put("uri", uri.toString());
                    res.put("content", content);
                } else {
                    res.put("ok", false);
                    res.put("cancelled", true);
                }
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage() != null ? e.getMessage() : "SAF import failed");
                } catch (Exception ignored) {
                }
            }
            dispatchSafResultToWeb("__talgolSafImportResult", res);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO && pendingWebPermission != null) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                pendingWebPermission.grant(pendingWebPermission.getResources());
            } else {
                pendingWebPermission.deny();
            }
            pendingWebPermission = null;
        } else if (requestCode == REQ_STORAGE_PERM && webView != null) {
            webView.evaluateJavascript("window.dispatchEvent(new Event('focus'));", null);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (voiceRecognizer != null) {
            voiceRecognizer.destroy();
            voiceRecognizer = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private boolean isMainStorageWritable() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            return Environment.isExternalStorageManager();
        }
        return checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
    }

    private void ensureTalGolFolders() {
        try {
            File base = new File(Environment.getExternalStorageDirectory(), "TalGol");
            String[] subs = new String[]{
                    "theme",
                    "layout",
                    "layout/main",
                    "layout/custom",
                    "layout/edit",
                    "layout/numpad",
                    "layout/numpad_bengali",
                    "layout/symbol_1",
                    "layout/symbol_2",
                    "layout/calculator",
                    "layout/layout_switcher",
                    "sitting",
                    "backup",
                    "backup/theme",
                    "backup/layout",
                    "backup/settings",
                    "backup/full"
            };
            for (String sub : subs) {
                File dir = new File(base, sub);
                if (!dir.exists()) {
                    dir.mkdirs();
                }
            }
        } catch (Exception ignored) {
        }
    }

    private String sanitizeFolder(String folderType) {
        if (folderType == null || folderType.trim().isEmpty()) {
            return "sitting";
        }
        String raw = folderType.trim().replace('\\', '/');
        if (raw.toLowerCase().startsWith("talgol/")) {
            raw = raw.substring("talgol/".length());
        } else if (raw.equalsIgnoreCase("talgol")) {
            return "layout";
        }
        String[] parts = raw.split("/");
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            String clean = part.replaceAll("[^a-zA-Z0-9_\\- ]+", "").trim().replaceAll("\\s+", "_");
            if (clean.isEmpty() || ".".equals(clean) || "..".equals(clean)) {
                continue;
            }
            if (sb.length() > 0) sb.append("/");
            sb.append(clean);
        }
        String result = sb.toString();
        if (result.isEmpty()) return "sitting";
        if ("settings".equalsIgnoreCase(result)) return "sitting";
        return result;
    }

    private String sanitizeFileName(String fileName, String folder) {
        String base = fileName == null ? "" : fileName.replaceAll("[\\\\/:*?\"<>|\\s]+", "_").replaceAll("^_+|_+$", "");
        if (base.isEmpty()) base = "talgol_" + folder.replace('/', '_');
        if (!base.toLowerCase().endsWith(".json")) base = base + ".json";
        return base;
    }

    private String readAllBytes(InputStream is) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int len;
        while ((len = is.read(buf)) != -1) {
            bos.write(buf, 0, len);
        }
        return bos.toString(StandardCharsets.UTF_8.name());
    }

    private class NativeImeBridge {

        @JavascriptInterface
        public void openInputMethodSettings() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            });
        }

        @JavascriptInterface
        public void showInputMethodPicker() {
            runOnUiThread(() -> {
                InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.showInputMethodPicker();
                }
            });
        }

        @JavascriptInterface
        public boolean isTalGolEnabled() {
            InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            if (imm == null) return false;
            List<InputMethodInfo> list = imm.getEnabledInputMethodList();
            String pkg = getPackageName();
            for (InputMethodInfo info : list) {
                if (pkg.equals(info.getPackageName())) {
                    return true;
                }
            }
            return false;
        }

        @JavascriptInterface
        public boolean isTalGolSelected() {
            String current = Settings.Secure.getString(
                    getContentResolver(),
                    Settings.Secure.DEFAULT_INPUT_METHOD
            );
            return current != null && current.startsWith(getPackageName() + "/");
        }

        @JavascriptInterface
        public void syncConfig(String jsonConfig) {
            if (jsonConfig == null) return;
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            prefs.edit().putString(KEY_STUDIO_CONFIG, jsonConfig).apply();
        }

        @JavascriptInterface
        public String getPackageVersion() {
            return "1.0.0";
        }

        @JavascriptInterface
        public String consumePendingOpenTab() {
            String tab = pendingOpenTab;
            pendingOpenTab = "";
            return tab != null ? tab : "";
        }

        @JavascriptInterface
        public void startVoiceRecognition(String lang) {
            runOnUiThread(() -> {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_RECORD_AUDIO);
                    if (voiceRecognizer != null) {
                        webView.evaluateJavascript(
                                "window.__talgolVoiceError && window.__talgolVoiceError('মাইক্রোফোন অনুমতি দিয়ে আবার ট্যাপ করুন');",
                                null
                        );
                    }
                    return;
                }
                if (voiceRecognizer != null) {
                    voiceRecognizer.start(lang);
                }
            });
        }

        @JavascriptInterface
        public void stopVoiceRecognition() {
            if (voiceRecognizer != null) {
                voiceRecognizer.stop();
            }
        }

        @JavascriptInterface
        public boolean hasMainStoragePermission() {
            return isMainStorageWritable();
        }

        @JavascriptInterface
        public void ensureTalGolFoldersExist() {
            if (isMainStorageWritable()) {
                ensureTalGolFolders();
            }
        }

        @JavascriptInterface
        public void requestMainStoragePermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    try {
                        Intent intent = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION);
                        intent.setData(Uri.parse("package:" + getPackageName()));
                        startActivity(intent);
                    } catch (Exception e) {
                        Intent fallback = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
                        startActivity(fallback);
                    }
                } else {
                    requestPermissions(
                            new String[]{
                                    Manifest.permission.WRITE_EXTERNAL_STORAGE,
                                    Manifest.permission.READ_EXTERNAL_STORAGE
                            },
                            REQ_STORAGE_PERM
                    );
                }
            });
        }

        @JavascriptInterface
        public String saveBackupFile(String folderType, String fileName, String jsonContent) {
            JSONObject res = new JSONObject();
            String safeFolder = sanitizeFolder(folderType);
            String safeName = sanitizeFileName(fileName, safeFolder);
            String content = jsonContent == null ? "{}" : jsonContent;

            try {
                if (!isMainStorageWritable()) {
                    res.put("ok", false);
                    res.put("needsPermission", true);
                    res.put(
                            "error",
                            "ফোনের main storage-এর TalGol/" + safeFolder + "/ ফোল্ডারে সেভ করতে 'All files access' অনুমতি দিন"
                    );
                    return res.toString();
                }

                ensureTalGolFolders();
                File rootDir = new File(Environment.getExternalStorageDirectory(), "TalGol/" + safeFolder);
                if (!rootDir.exists() && !rootDir.mkdirs()) {
                    res.put("ok", false);
                    res.put("error", "TalGol/" + safeFolder + " ফোল্ডার তৈরি করা যায়নি");
                    return res.toString();
                }

                File outFile = new File(rootDir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile, false)) {
                    fos.write(content.getBytes(StandardCharsets.UTF_8));
                    fos.flush();
                }

                try {
                    MediaScannerConnection.scanFile(
                            MainActivity.this,
                            new String[]{outFile.getAbsolutePath()},
                            new String[]{"application/json"},
                            null
                    );
                } catch (Exception ignored) {
                }

                res.put("ok", true);
                res.put("path", "TalGol/" + safeFolder + "/" + safeName);
                return res.toString();
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage() != null ? e.getMessage() : "Storage write failed");
                } catch (Exception ignored) {
                }
                return res.toString();
            }
        }

        @JavascriptInterface
        public String listBackupFiles(String folderType) {
            JSONArray arr = new JSONArray();
            String safeFolder = sanitizeFolder(folderType);

            try {
                File rootDir = new File(Environment.getExternalStorageDirectory(), "TalGol/" + safeFolder);
                if (rootDir.exists() && rootDir.isDirectory() && rootDir.canRead()) {
                    File[] files = rootDir.listFiles((dir, name) -> name.toLowerCase().endsWith(".json"));
                    if (files != null) {
                        for (File f : files) {
                            JSONObject obj = new JSONObject();
                            obj.put("name", f.getName());
                            obj.put("path", "TalGol/" + safeFolder + "/" + f.getName());
                            obj.put("modifiedAt", f.lastModified());
                            obj.put("size", f.length());
                            arr.put(obj);
                        }
                    }
                }

                if ("sitting".equals(safeFolder) || "backup/settings".equals(safeFolder)) {
                    String[] legacySubs = new String[]{"TalGol/settings", "TalGol/sitting"};
                    for (String subPath : legacySubs) {
                        File legacyDir = new File(Environment.getExternalStorageDirectory(), subPath);
                        if (legacyDir.exists() && legacyDir.isDirectory() && legacyDir.canRead()) {
                            File[] files = legacyDir.listFiles((dir, name) -> name.toLowerCase().endsWith(".json"));
                            if (files != null) {
                                for (File f : files) {
                                    JSONObject obj = new JSONObject();
                                    obj.put("name", f.getName());
                                    obj.put("path", subPath + "/" + f.getName());
                                    obj.put("modifiedAt", f.lastModified());
                                    obj.put("size", f.length());
                                    arr.put(obj);
                                }
                            }
                        }
                    }
                } else if ("backup/theme".equals(safeFolder) || "backup/layout".equals(safeFolder)) {
                    String legacySub = "backup/theme".equals(safeFolder) ? "TalGol/theme" : "TalGol/layout";
                    File legacyDir = new File(Environment.getExternalStorageDirectory(), legacySub);
                    if (legacyDir.exists() && legacyDir.isDirectory() && legacyDir.canRead()) {
                        File[] files = legacyDir.listFiles((dir, name) -> name.toLowerCase().endsWith(".json"));
                        if (files != null) {
                            for (File f : files) {
                                JSONObject obj = new JSONObject();
                                obj.put("name", f.getName());
                                obj.put("path", legacySub + "/" + f.getName());
                                obj.put("modifiedAt", f.lastModified());
                                obj.put("size", f.length());
                                arr.put(obj);
                            }
                        }
                    }
                }

                if (arr.length() == 0 && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    String relPath = Environment.DIRECTORY_DOCUMENTS + "/TalGol/" + safeFolder + "/";
                    Uri collection = MediaStore.Files.getContentUri("external");
                    String[] projection = new String[]{
                            MediaStore.MediaColumns.DISPLAY_NAME,
                            MediaStore.MediaColumns.DATE_MODIFIED,
                            MediaStore.MediaColumns.SIZE
                    };
                    try (Cursor cursor = getContentResolver().query(
                            collection,
                            projection,
                            MediaStore.MediaColumns.RELATIVE_PATH + "=?",
                            new String[]{relPath},
                            MediaStore.MediaColumns.DATE_MODIFIED + " DESC"
                    )) {
                        if (cursor != null) {
                            while (cursor.moveToNext()) {
                                String name = cursor.getString(0);
                                if (name != null && name.toLowerCase().endsWith(".json")) {
                                    JSONObject obj = new JSONObject();
                                    obj.put("name", name);
                                    obj.put("path", "Documents/TalGol/" + safeFolder + "/" + name);
                                    obj.put("modifiedAt", cursor.getLong(1) * 1000L);
                                    obj.put("size", cursor.getLong(2));
                                    arr.put(obj);
                                }
                            }
                        }
                    }
                }
            } catch (Exception ignored) {
            }

            return arr.toString();
        }

        @JavascriptInterface
        public String readBackupFile(String folderType, String fileName) {
            String safeFolder = sanitizeFolder(folderType);
            String safeName = sanitizeFileName(fileName, safeFolder);

            try {
                File rootFile = new File(new File(Environment.getExternalStorageDirectory(), "TalGol/" + safeFolder), safeName);
                if (rootFile.exists() && rootFile.canRead()) {
                    try (FileInputStream fis = new FileInputStream(rootFile)) {
                        return readAllBytes(fis);
                    }
                }

                if ("sitting".equals(safeFolder) || "backup/settings".equals(safeFolder)) {
                    String[] legacySubs = new String[]{"TalGol/settings", "TalGol/sitting"};
                    for (String subPath : legacySubs) {
                        File legacyFile = new File(new File(Environment.getExternalStorageDirectory(), subPath), safeName);
                        if (legacyFile.exists() && legacyFile.canRead()) {
                            try (FileInputStream fis = new FileInputStream(legacyFile)) {
                                return readAllBytes(fis);
                            }
                        }
                    }
                } else if ("backup/theme".equals(safeFolder) || "backup/layout".equals(safeFolder)) {
                    String legacySub = "backup/theme".equals(safeFolder) ? "TalGol/theme" : "TalGol/layout";
                    File legacyFile = new File(new File(Environment.getExternalStorageDirectory(), legacySub), safeName);
                    if (legacyFile.exists() && legacyFile.canRead()) {
                        try (FileInputStream fis = new FileInputStream(legacyFile)) {
                            return readAllBytes(fis);
                        }
                    }
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    String relPath = Environment.DIRECTORY_DOCUMENTS + "/TalGol/" + safeFolder + "/";
                    Uri collection = MediaStore.Files.getContentUri("external");
                    try (Cursor cursor = getContentResolver().query(
                            collection,
                            new String[]{MediaStore.MediaColumns._ID},
                            MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?",
                            new String[]{relPath, safeName},
                            null
                    )) {
                        if (cursor != null && cursor.moveToFirst()) {
                            long id = cursor.getLong(0);
                            Uri uri = Uri.withAppendedPath(collection, String.valueOf(id));
                            try (InputStream is = getContentResolver().openInputStream(uri)) {
                                if (is != null) {
                                    return readAllBytes(is);
                                }
                            }
                        }
                    }
                }

                File appFile = new File(new File(getExternalFilesDir(null), "TalGol/" + safeFolder), safeName);
                if (appFile.exists() && appFile.canRead()) {
                    try (FileInputStream fis = new FileInputStream(appFile)) {
                        return readAllBytes(fis);
                    }
                }
            } catch (Exception ignored) {
            }
            return "";
        }

        @JavascriptInterface
        public void exportBackupSaf(String suggestedFileName, String initialFolderHint, String jsonContent) {
            final String safeFolder = sanitizeFolder(initialFolderHint);
            final String safeName = sanitizeFileName(suggestedFileName, safeFolder);
            pendingSafExportName = safeName;
            pendingSafExportContent = jsonContent == null ? "{}" : jsonContent;

            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("application/json");
                    intent.putExtra(Intent.EXTRA_TITLE, safeName);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        Uri initialUri = Uri.parse(
                                "content://com.android.externalstorage.documents/document/"
                                        + Uri.encode("primary:TalGol/" + safeFolder)
                        );
                        intent.putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI, initialUri);
                    }
                    startActivityForResult(intent, REQ_SAF_EXPORT);
                } catch (Exception e) {
                    JSONObject err = new JSONObject();
                    try {
                        err.put("ok", false);
                        err.put("error", e.getMessage() != null ? e.getMessage() : "Unable to open SAF export dialog");
                    } catch (Exception ignored) {
                    }
                    pendingSafExportContent = "";
                    dispatchSafResultToWeb("__talgolSafExportResult", err);
                }
            });
        }

        @JavascriptInterface
        public void importBackupSaf() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    intent.putExtra(
                            Intent.EXTRA_MIME_TYPES,
                            new String[]{"application/json", "text/plain"}
                    );
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        Uri initialUri = Uri.parse(
                                "content://com.android.externalstorage.documents/document/"
                                        + Uri.encode("primary:TalGol/layout")
                        );
                        intent.putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI, initialUri);
                    }
                    startActivityForResult(intent, REQ_SAF_IMPORT);
                } catch (Exception e) {
                    JSONObject err = new JSONObject();
                    try {
                        err.put("ok", false);
                        err.put("error", e.getMessage() != null ? e.getMessage() : "Unable to open SAF file picker");
                    } catch (Exception ignored) {
                    }
                    dispatchSafResultToWeb("__talgolSafImportResult", err);
                }
            });
        }
    }
}
