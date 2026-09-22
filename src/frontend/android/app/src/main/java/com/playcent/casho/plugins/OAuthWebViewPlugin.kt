package com.playcent.casho.plugins

import android.content.Intent
import com.playcent.casho.PluginSingleton
import com.playcent.casho.OAuthWebViewActivity
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin


@CapacitorPlugin(name = "OAuthWebViewPlugin")
class OAuthWebViewPlugin : Plugin() {

  @PluginMethod()
  open fun show(call: PluginCall) {
    val oauthUrl = call.getString("oauthUrl")
    val redirectUrl = call.getString("redirectUrl")
    val myIntent = Intent(bridge.webView.context, OAuthWebViewActivity::class.java)
    myIntent.putExtra("oauthUrl", oauthUrl)
    myIntent.putExtra("redirectUrl", redirectUrl)
    bridge.webView.context.startActivity(myIntent)

    call.setKeepAlive(true)
    PluginSingleton.webViewPlugin = call
  }

}
