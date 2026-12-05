/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
package com.zampabook.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "ZampaFiles")
public class ZampaFilesPlugin extends Plugin {
    private boolean valid(PluginCall call) {
        String name = call.getString("name", "");
        String mime = call.getString("mime", "");
        if (name.isEmpty() || name.contains("/") || name.contains("\\") || name.equals(".") || name.equals("..") ||
            !(mime.equals("application/json") || mime.equals("application/pdf") || mime.equals("text/calendar")) || call.getString("data") == null) {
            call.reject("File non valido"); return false;
        }
        return true;
    }
    @PluginMethod
    public void save(PluginCall call) {
        if (!valid(call)) return;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(call.getString("mime"));
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("name"));
        try { startActivityForResult(call, intent, "saved"); }
        catch (Exception e) { call.reject("Impossibile aprire il selettore file", e); }
    }
    @ActivityCallback
    private void saved(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK) { finish(call, false); return; }
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (uri == null) { call.reject("Destinazione non disponibile"); return; }
        new Thread(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IllegalStateException("File non scrivibile");
                out.write(Base64.decode(call.getString("data"), Base64.DEFAULT));
                out.flush();
            } catch (Exception e) { call.reject("Salvataggio non riuscito", e); return; }
            finish(call, true);
        }).start();
    }
    @PluginMethod
    public void share(PluginCall call) {
        if (!valid(call)) return;
        new Thread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "zampabook-share");
                if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("Cache non disponibile");
                File folder = new File(dir, java.util.UUID.randomUUID().toString());
                if (!folder.mkdirs()) throw new IllegalStateException("Cache non disponibile");
                File file = new File(folder, call.getString("name"));
                try (FileOutputStream out = new FileOutputStream(file)) {out.write(Base64.decode(call.getString("data"), Base64.DEFAULT));}
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName()+".fileprovider", file);
                Intent send = new Intent(Intent.ACTION_SEND).setType(call.getString("mime"));
                send.putExtra(Intent.EXTRA_STREAM, uri);
                send.setClipData(android.content.ClipData.newRawUri("ZampaBook", uri));
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    try { getActivity().startActivity(Intent.createChooser(send, "Condividi ZampaBook")); finish(call, true); }
                    catch (Exception e) { call.reject("Condivisione non riuscita", e); }
                });
            } catch (Exception e) { call.reject("Preparazione file non riuscita", e); }
        }).start();
    }
    private void finish(PluginCall call, boolean completed) {
        JSObject result = new JSObject(); result.put("completed", completed); call.resolve(result);
    }
}
