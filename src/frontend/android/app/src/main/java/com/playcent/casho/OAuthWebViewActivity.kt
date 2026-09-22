package com.playcent.casho

import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.os.Bundle
import android.view.MenuItem
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.playcent.casho.databinding.ActivityWebViewBinding
import com.getcapacitor.JSObject


/**
 * An example full-screen activity that shows and hides the system UI (i.e.
 * status bar and navigation/system bar) with user interaction.
 */
class OAuthWebViewActivity : AppCompatActivity() {

  private lateinit var binding: ActivityWebViewBinding
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    binding = ActivityWebViewBinding.inflate(layoutInflater)
    setContentView(binding.root)
    supportActionBar?.setDisplayHomeAsUpEnabled(true)

    // Find the WebView by its unique ID
    val webView: WebView = binding.web

    webView.settings.javaScriptEnabled = true
    webView.settings.domStorageEnabled = true

    val cookieManager: CookieManager = CookieManager.getInstance()
    cookieManager.setAcceptCookie(true)

    val oauthUrl = intent.extras?.getString("oauthUrl")
    val redirectUri = intent.extras?.getString("redirectUrl")
    if (oauthUrl != null) {
      binding.web.loadUrl(oauthUrl)
    }


    webView.webViewClient = object : WebViewClient() {
      override fun onPageFinished(view: WebView?, url: String?) {
        // Match the redirect URI. On finish resolve the method.
        if (url != null && url.contains(redirectUri.toString())) {
          resolveData(url)
          finish()
        }
      }
    }
  }
  private fun resolveData(response: String) {

    // Convert the data to JSObject
    val jobject = JSObject()
    jobject.put("data", response);

    // Send the data back to Angular
    PluginSingleton.webViewPlugin.resolve(jobject)
  }


  override fun onOptionsItemSelected(item: MenuItem): Boolean {
    return when (item.itemId) {
      android.R.id.home -> {
        showAlertDialog()
        true
      }

      else -> super.onOptionsItemSelected(item)
    }
  }

  override fun onBackPressed() {
    showAlertDialog()
  }

  private fun showAlertDialog() {
    val alertDialogBuilder = AlertDialog.Builder(this)
    val alertDialog = alertDialogBuilder.create()
    alertDialog.show()
    alertDialog.setContentView(R.layout.dialog_fragment)
    alertDialog.window!!.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
    alertDialog.window!!
      .findViewById<View>(R.id.btnCancel).setOnClickListener { finish() }
    alertDialog.window!!.findViewById<View>(R.id.btnOk)
      .setOnClickListener { alertDialog.dismiss() }
  }
}
