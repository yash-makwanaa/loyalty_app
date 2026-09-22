package com.playcent.casho

import android.animation.ObjectAnimator
import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.MenuItem
import android.view.View
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.playcent.casho.databinding.ActivityWebViewBinding
import okhttp3.Headers.Companion.toHeaders
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okio.BufferedSink
import okio.buffer
import okio.sink
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.File
import java.io.IOException

/**
 * An example full-screen activity that shows and hides the system UI (i.e.
 * status bar and navigation/system bar) with user interaction.
 */
class WebViewActivity : AppCompatActivity() {

  private lateinit var binding: ActivityWebViewBinding
  private var totalActionCount = 0
  private var currentUrl = String()

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    supportActionBar?.hide()

    binding = ActivityWebViewBinding.inflate(layoutInflater)
    setContentView(binding.root)
    supportActionBar?.setDisplayHomeAsUpEnabled(true)

    binding.btnCancel.setOnClickListener(View.OnClickListener { view ->
      showAlertDialog()
    })

    binding.btnCancelLoader.setOnClickListener(View.OnClickListener { view ->
      showAlertDialog()
    })


    setPlatformDetails()


    // Find the WebView by its unique ID
    val webView: WebView = binding.web

    val eventsStr = intent.extras?.getString("events")
    this.loadEvents(eventsStr)

    // this will enable the javascript.
    webView.settings.javaScriptEnabled = true
    webView.settings.domStorageEnabled = true

    // Add a JavascriptInterface to handle promises and callbacks.
    webView.addJavascriptInterface(this, "bridge")

    CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

    loadCurrentEvent()

    webView.webViewClient = object : WebViewClient() {

      override fun onPageFinished(view: WebView?, url: String?) {
        super.onPageFinished(view, url)

        synchronized(this) {
          if (!url.isNullOrEmpty()) {
            EventQueue.peek()?.let { event ->
              if (currentUrl != url) {
                currentUrl = url
                if (event.scraper != null) {
                  scrapJS(event)
                } else if (!event.actionJs.isNullOrEmpty()) {
                  actionJS(event)
                }
              }

              if (Uri.parse(url).host != Uri.parse(event.connectUrl).host) {
                binding.loader.visibility = View.GONE;
              }
            }
          }
        }
      }

      override fun shouldInterceptRequest(
        view: WebView?,
        request: WebResourceRequest?
      ): WebResourceResponse? {
        EventQueue.peek()?.interceptor?.forEach { it ->
          if (request != null && it.api.let { url ->
              request.url.toString().contains(url)
            } && it.httpMethod == request.method
          ) {

            val okHttpClient = OkHttpClient();

            it.cookieFor?.let {
              for (cookie in it.split(",")) {
                val cookies = CookieManager.getInstance().getCookie(cookie)
                if (!cookies.isNullOrEmpty()) {
                  request.requestHeaders?.set("Cookie", cookies)
                }
              }
            }


            try {
              if (it.responseType?.lowercase() == "blob") {
                return interceptDownload(request)
              } else {
                val call = okHttpClient.newCall(
                  Request.Builder()
                    .url(request.url.toString())
                    .method(request.method, null)
                    .headers(request.requestHeaders.toHeaders())
                    .build()
                )
                val response = call.execute()

                if (response.isSuccessful) {
                  val responseBody = response.body?.string();
                  responseBody?.let { body ->
                    var jObject: Any? = JSONObject(body)
                    val responseObject = JSONObject()
                    it.attributesToCapture.let { attributes ->
                      for (i in 0 until attributes.size) {

                        val attribute = attributes[i]
                        val attributeKeys = attribute.attribute.split(".")

                        for (key in attributeKeys) {
                          if (jObject != null && jObject is JSONObject) {
                            var obj: Any? = (jObject as JSONObject).optJSONObject(key)
                            if (obj == null) {
                              obj = (jObject as JSONObject).optJSONArray(key)
                            }

                            if (obj == null) {
                              obj = (jObject as JSONObject).optString(key)
                            }

                            jObject = obj
                          }
                        }
                        responseObject.put(attribute.responseKey, jObject)
                      }

                      if (!it.checkStop.isNullOrBlank() && responseBody.contains(it.checkStop) && EventQueue.peek()?.isGlobalExit == true) {
                        onElementFoundWithPreviousData(responseObject.toString())
                      } else if (!it.checkStop.isNullOrBlank() && responseBody.contains(it.checkStop)) {
                        // Send the data back to the URL
                        resolveData(responseObject.toString(), EventQueue.peek())
                        incrementActionCompletedCount()
                        runOnUiThread {
                          checkEventQueue()
                        }
                      } else {
                        runOnUiThread {
                          onElementFound(responseObject.toString())
                        }
                      }
                    }
                  }
                  return WebResourceResponse(
                    response.header("content-type", "application/json"),
                    response.header("content-encoding", "utf-8"),
                    response.code, "OK", response.headers.toMap(),
                    responseBody?.byteInputStream()
                  );
                } else {
                  return null
                }
              }

            } catch (e: IOException) {
              e.printStackTrace();
              return null
            }
          }
        }

        return super.shouldInterceptRequest(view, request)
      }
    }
  }

  fun interceptDownload(request: WebResourceRequest): WebResourceResponse {
    val client = OkHttpClient()

    val call = client.newCall(
      Request.Builder()
        .url(request.url.toString())
        .method(request.method, null)
        .headers(request.requestHeaders.toHeaders())
        .build()
    )

    call.execute().use { response: Response ->
      if (!response.isSuccessful) throw IOException("Unexpected code $response")

      val fileName = request.url.lastPathSegment
      if (fileName != null) {
        val downloadedFile = File(cacheDir, fileName)

        val sink: BufferedSink = downloadedFile.sink().buffer()
        sink.writeAll(response.body!!.source())
        sink.close()

        resolveData(fileName, EventQueue.peek(), false)

        runOnUiThread {
          checkEventQueue()
        }
      }
    }
    return WebResourceResponse(
      "application/json",
      "utf-8",
      200, "OK", HashMap<String, String>(),
      ByteArrayInputStream("".encodeToByteArray())
    );
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    val eventsStr = intent.extras?.getString("events")
    this.loadEvents(eventsStr)
    // loading url in the WebView.
    loadCurrentEvent()
  }

  private fun loadEvents(eventsStr: String?) {
    val eventsArray = JSONArray(eventsStr)

    for (i in 0 until eventsArray.length()) {
      val jsonObject: JSONObject = eventsArray.getJSONObject(i)
      val headersJSONObj = jsonObject.optJSONObject("headers")
      val headers = HashMap<String, String>()
      if (headersJSONObj != null) {
        for (key in headersJSONObj.keys()) {
          headers[key] = headersJSONObj[key].toString()
        }
      }
      val event = Event(
        jsonObject.getString("connect_url"),
        jsonObject.optString("action_js"),
        jsonObject.optJSONObject("scraper")?.let {
          Scraper(
            it.getString("scrape_js"),
            it.getString("res_endpoint")
          )
        },
        ArrayList(),
        jsonObject.getInt("max_action_count"),
        jsonObject.optString("user_agent"),
        jsonObject.optBoolean("is_global_exit"),
        headers
      )

      this.totalActionCount += event.maxActionCount



      if (jsonObject.has("interceptor")) {
        val jsonInterceptors = jsonObject.getJSONArray("interceptor")
        (0 until jsonInterceptors.length()).forEach {
          val jsonInterceptor = jsonInterceptors.getJSONObject(it)

          val attributesToCapture = ArrayList<Attribute>()
          val jsonAttributes = jsonInterceptor.getJSONArray("attributes_to_capture")


          for (index in 0 until jsonAttributes.length()) {
            val jsonAttribute = jsonAttributes.getJSONObject(index);
            attributesToCapture.add(
              Attribute(
                jsonAttribute.getString("attribute"),
                jsonAttribute.getString("response_key")
              )
            )
          }

          val interceptor = Interceptor(
            jsonInterceptor.getString("api"),
            attributesToCapture,
            jsonInterceptor.getString("http_method"),
            jsonInterceptor.getString("res_endpoint"),
            jsonInterceptor.optString("check_stop"),
            jsonInterceptor.optString("cookie_for"),
            jsonInterceptor.optString("response_type")
          )
          event.interceptor.add(interceptor)
        }
      }
      EventQueue.enqueue(event)
    }

    if (EventQueue.peek() == null) {
      dismissWith100Progress()
      return;
    }
  }


  // Sets the details of the platform needed when showing the loader.
  private fun setPlatformDetails() {
    val platformStr = intent.extras?.getString("platform")
    if (platformStr != null) {

      val platformJSON: JSONObject = JSONObject(platformStr)
      val platform = Platform()

      if (platformJSON.has("platform_key")) {
        platform.displayName = platformJSON.getString("platform_key")
        binding.platformText.text = getString(R.string.platform_text, platform.displayName)
      }
    }
  }

  private fun loadCurrentEvent() {
    // Take the current event, set the user agent and load it's URL
    EventQueue.peek()?.let {
      if (!it.userAgent.isNullOrEmpty()) {
        binding.web.settings.userAgentString = it.userAgent
      }

      binding.web.loadUrl(it.connectUrl, it.headers)
    }
  }

  private fun scrapJS(event: Event) {
    event.scraper?.let { scraper ->
      binding.web.evaluateJavascript(scraper.scrapeJs) { scrapResponse ->

        when (scrapResponse) {
          "\"await\"" -> {
            // Do nothing
          }

          else -> {
            checkEventQueue()
          }
        }
      }
    }
  }

  private fun resolveData(
    response: String,
    event: Event?,
    endOfScrape: Boolean = false,
    status: String = "completed"
  ) {
    // Convert the data to JSObject
    val jobject = JSObject()
    jobject.put("data", response);
    jobject.put("status", status);
    jobject.put("endOfScrape", endOfScrape)
    val eventJObject = JSObject()
    if (event != null) {
      eventJObject.put("connect_url", event.connectUrl)
      eventJObject.put("action_js", event.actionJs)
      if (event.scraper != null) {
        val scraperJObject = JSObject()
        scraperJObject.put("scrape_js", event.scraper.scrapeJs)
        scraperJObject.put("res_endpoint", event.scraper.resEndPoint)
        eventJObject.put("scraper", scraperJObject)
      }

      if (event.interceptor.size > 0) {
        val interceptorJArray = JSArray()
        val interceptorJObject = JSObject()
        for (interceptorItem in event.interceptor) {
          interceptorJObject.put("api", interceptorItem.api)
          interceptorJObject.put("check_stop", interceptorItem.checkStop)
          interceptorJObject.put("res_endpoint", interceptorItem.resEndPoint)
          interceptorJObject.put("http_method", interceptorItem.httpMethod)
          interceptorJObject.put("cookie_for", interceptorItem.cookieFor)
          interceptorJObject.put("response_type", interceptorItem.responseType)
          interceptorJArray.put(interceptorJObject)
        }

        eventJObject.put("interceptor", interceptorJArray)
      }
      eventJObject.put("max_action_count", event.maxActionCount)
      eventJObject.put("user_agent", event.userAgent)
      eventJObject.put("is_global_exit", event.isGlobalExit)
    }

    jobject.put("event", eventJObject)

    // Send the data back to Angular
    PluginSingleton.webViewPlugin.resolve(jobject)
  }


  private fun actionJS(event: Event) {
    if (event.actionJs.isNullOrEmpty()) {
      this.checkEventQueue()
    } else {
      // Evaluate action JS.
      runOnUiThread {
        binding.web.evaluateJavascript(event.actionJs) { actionResponse ->
          if (actionResponse == "\"true\"") {
            // Process the Response
            actionResponse(event)
          } else if (actionResponse == "\"await\"") {
            // Do Nothing
          } else {
            // Remove the event since the JS evaluation wasn't successful and check for the next event
            checkEventQueue()
          }
        }
      }
    }
  }

  private fun actionResponse(event: Event) {
    if (event.maxActionCount <= 1) {
      // If the max count has reached, check for the next event
      checkEventQueue()
    } else {
      // If the max count hasn't reached, reduce the count by 1
      EventQueue.peek()?.maxActionCount =
        (EventQueue.peek()?.maxActionCount ?: 1) - 1
    }
  }

  private fun checkEventQueue() {
    // Poll the event
    val currentEvent = EventQueue.dequeue()


    if (EventQueue.peek() == null) {
      runOnUiThread {
        resolveData("", currentEvent, true)
        if (currentEvent.isGlobalExit) {
          // If the event queue is empty pop the web view activity
          dismissWith100Progress()
        }
      }

    } else {
      // Else load the current event
      loadCurrentEvent()
    }
  }

  // The callback to be called when the required element is found for scraping
  @JavascriptInterface
  fun onElementFound(scrapResponse: String?) {

    // Send the data back to the URL
    scrapResponse?.let { resolveData(it, EventQueue.peek()) }

    this.incrementActionCompletedCount()
    // Perform the action JS
    EventQueue.peek()?.let {
      actionJS(it)
    }
  }

  // The callback to be called when the required element is found for scraping.
  // Also since the previous data was found stop further scraping and return the string.
  @JavascriptInterface
  fun onEventInProgress() {
    resolveData("", EventQueue.peek(), endOfScrape = false, status = "ongoing")
    runOnUiThread {
      dismissWith100Progress()
    }
  }

  // The callback to be called when the required element is found for scraping.
  // Also since the previous data was found stop further scraping and return the string.
  @JavascriptInterface
  fun onElementFoundWithPreviousData(scrapResponse: String?) {
    var lastEvent = EventQueue.peek()
    if (!scrapResponse.isNullOrEmpty()) {
      runOnUiThread {
        // Send the data back to the URL
        resolveData(scrapResponse, lastEvent)
      }
    }

    // Remove all the pending events
    while (EventQueue.peek() != null) {
      // Do nothing
      lastEvent = EventQueue.dequeue()
    }

    // Return to the previous screen
    resolveData("", lastEvent, true)
    // If the event queue is empty pop the web view activity
    dismissWith100Progress()
  }

  @JavascriptInterface
  fun onStartScraping() {
    runOnUiThread {
      binding.loader.visibility = View.VISIBLE;
    }
  }

  @JavascriptInterface
  fun onStopScraping() {
    binding.loader.visibility = View.GONE;
  }

  @JavascriptInterface
  fun onProgress(progress: Float) {
    this.updateProgress((progress * 100.0).toInt())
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

  @Deprecated("Deprecated in Java")
  override fun onBackPressed() {
    super.onBackPressed()
    showAlertDialog()
  }

  override fun onDestroy() {
    super.onDestroy()

    // Stop web view loading immediately
    binding.web.stopLoading()

    // Remove all the pending events
    while (EventQueue.peek() != null) {
      // Do nothing
      EventQueue.dequeue()
    }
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

  private fun dismissWith100Progress() {
    binding.progressText.text = getString(R.string.loader_progress_text, "100")
    runOnUiThread {
      ObjectAnimator.ofInt(binding.progressBar, "progress", 100)
        .setDuration(500)
        .start();
    }
    Handler(Looper.getMainLooper()).postDelayed({
      finish()
    }, 600)

  }

  private fun incrementActionCompletedCount() {
    val progress = 100.0 / this.totalActionCount.toFloat()
    val updatedProgress = (binding.progressBar.progress + progress)
    updateProgress(updatedProgress.toInt())
  }

  private fun updateProgress(progress: Int) {
    if (progress > binding.progressBar.progress && progress < 100) {
      binding.progressBar.progress = progress;
      binding.progressText.text = getString(
        R.string.loader_progress_text,
        progress.toString()
      )
    }
  }
}
