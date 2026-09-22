package com.playcent.casho.plugins

import android.content.Intent
import com.playcent.casho.PluginSingleton
import com.playcent.casho.WebViewActivity
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin


@CapacitorPlugin
class CashoWebView : Plugin() {

  @PluginMethod(returnType = PluginMethod.RETURN_CALLBACK)
  open fun show(call: PluginCall) {
    val eventsStr = call.getString("events")
    val platformStr = call.getString("platform")

    val myIntent = Intent(bridge.webView.context, WebViewActivity::class.java)
    myIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)

    myIntent.putExtra("events", eventsStr)
    myIntent.putExtra("platform", platformStr)
    bridge.webView.context.startActivity(myIntent)

    call.setKeepAlive(true)
    PluginSingleton.webViewPlugin = call
  }

}





