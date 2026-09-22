package com.playcent.casho.plugins

import android.webkit.CookieManager
import android.webkit.WebStorage
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin


@CapacitorPlugin(name = "LogoutPlugin")
class LogoutPlugin : Plugin() {

  @PluginMethod()
  open fun logout(call: PluginCall) {
    WebStorage.getInstance().deleteAllData()
    CookieManager.getInstance().removeAllCookies {}
  }
}
