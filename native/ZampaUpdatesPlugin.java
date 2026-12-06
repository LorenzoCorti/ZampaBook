/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
package com.zampabook.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ZampaUpdates")
public class ZampaUpdatesPlugin extends Plugin {
    private PackageInfo installed() throws Exception {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
    }
    @PluginMethod
    public void version(PluginCall call) {
        try {
            PackageInfo p = installed();
            JSObject result = new JSObject();
            result.put("name", p.versionName);
            result.put("code", PackageInfoCompat.getLongVersionCode(p));
            call.resolve(result);
        } catch (Exception e) { call.reject("Versione non disponibile", e); }
    }
    // Apre solo i servizi noti; se l'app non è avviabile usa il sito ufficiale.
    @PluginMethod
    public void openTracker(PluginCall call) {
        String service = call.getString("service", "");
        final String packageName;
        final String url;
        switch (service) {
            case "google": packageName = "com.google.android.apps.adm"; url = "https://android.com/find"; break;
            case "samsung": packageName = "com.samsung.android.app.find"; url = "https://samsungfind.samsung.com"; break;
            case "tractive": packageName = "com.tractive.android.gps"; url = "https://my.tractive.com"; break;
            default: call.reject("Servizio non supportato"); return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(packageName);
                if (launch != null) {
                    getActivity().startActivity(launch);
                    call.resolve();
                    return;
                }
            } catch (Exception ignored) { /* Ripiego sul servizio web. */ }
            try {
                Intent web = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                web.addCategory(Intent.CATEGORY_BROWSABLE);
                getActivity().startActivity(web);
                call.resolve();
            } catch (Exception e) { call.reject("Servizio esterno non disponibile", e); }
        });
    }
    @PluginMethod
    public void openWeb(PluginCall call) {
        String url = call.getString("url", "");
        Uri uri = Uri.parse(url);
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null) {
            call.reject("Indirizzo non valido"); return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        getActivity().runOnUiThread(() -> {
            try { getActivity().startActivity(intent); call.resolve(); }
            catch (Exception e) { call.reject("Servizio esterno non disponibile", e); }
        });
    }
    @PluginMethod
    public void openDownload(PluginCall call) {
        try {
            Integer code = call.getInt("code");
            if (code == null || code <= PackageInfoCompat.getLongVersionCode(installed()) || code > 2100000000) {
                call.reject("Versione non valida"); return;
            }
            String url = "https://github.com/LorenzoCorti/ZampaBook/releases/download/android-v" + code + "/ZampaBook-android-" + code + ".apk";
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            getActivity().runOnUiThread(() -> {
                try { getActivity().startActivity(intent); call.resolve(); }
                catch (Exception e) { call.reject("Browser non disponibile", e); }
            });
        } catch (Exception e) { call.reject("Download non disponibile", e); }
    }
}
