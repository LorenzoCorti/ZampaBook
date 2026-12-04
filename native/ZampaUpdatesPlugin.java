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
