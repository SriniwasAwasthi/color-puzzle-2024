package com.example.puzzle2024

import android.annotation.SuppressLint
import android.content.ContentValues
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.io.FileOutputStream

class MainActivity : ComponentActivity() {
  private lateinit var webView: WebView
  private var lastBackPressMs: Long = 0L

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val darkBar = Color.parseColor("#0D0C1A")
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(darkBar),
      navigationBarStyle = SystemBarStyle.dark(darkBar)
    )

    val root = FrameLayout(this).apply {
      setBackgroundColor(darkBar)
    }

    webView = WebView(this).apply {
      setBackgroundColor(darkBar)
      overScrollMode = View.OVER_SCROLL_NEVER
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
    }

    root.addView(
      webView,
      FrameLayout.LayoutParams(
        FrameLayout.LayoutParams.MATCH_PARENT,
        FrameLayout.LayoutParams.MATCH_PARENT
      )
    )

    // Keep content safely clear of iQOO Z9s camera punch-hole & bottom gesture pill
    ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
      val bars = insets.getInsets(
        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
      )
      view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      insets
    }

    setContentView(root)

    val assetLoader = WebViewAssetLoader.Builder()
      .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
      .build()

    webView.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      databaseEnabled = true
      mediaPlaybackRequiresUserGesture = false
      allowFileAccess = false
      allowContentAccess = false
      cacheMode = WebSettings.LOAD_NO_CACHE
      userAgentString = "$userAgentString Puzzle2024APK/1.0"
    }

    webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")
    webView.webChromeClient = WebChromeClient()

    webView.webViewClient = object : WebViewClient() {
      private fun intercept(uri: Uri): WebResourceResponse? {
        val resp = assetLoader.shouldInterceptRequest(uri) ?: return null
        val path = uri.path ?: ""
        if (path.endsWith(".js") || path.endsWith(".mjs")) {
          resp.mimeType = "application/javascript"
        } else if (path.endsWith(".css")) {
          resp.mimeType = "text/css"
        }
        return resp
      }

      override fun shouldInterceptRequest(
        view: WebView,
        request: WebResourceRequest
      ): WebResourceResponse? {
        return intercept(request.url)
      }

      @Suppress("DEPRECATION")
      override fun shouldInterceptRequest(view: WebView, url: String): WebResourceResponse? {
        return intercept(Uri.parse(url))
      }
    }

    webView.loadUrl("https://appassets.androidplatform.net/index.html")

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          webView.evaluateJavascript(
            "(function(){ return window.__handleAndroidBack ? window.__handleAndroidBack() : false; })()"
          ) { result ->
            if (result == "true") return@evaluateJavascript
            if (webView.canGoBack()) {
              webView.goBack()
              return@evaluateJavascript
            }
            val now = System.currentTimeMillis()
            if (now - lastBackPressMs < 2000L) {
              finish()
            } else {
              lastBackPressMs = now
              Toast.makeText(
                this@MainActivity,
                "Swipe back again to exit",
                Toast.LENGTH_SHORT
              ).show()
            }
          }
        }
      }
    )
  }

  override fun onPause() {
    webView.onPause()
    super.onPause()
  }

  override fun onResume() {
    super.onResume()
    webView.onResume()
  }

  override fun onDestroy() {
    webView.destroy()
    super.onDestroy()
  }

  inner class AndroidBridge {
    @JavascriptInterface
    fun savePng(dataUrl: String, filename: String) {
      runOnUiThread {
        try {
          val base64Part = dataUrl.substringAfter("base64,", "")
          if (base64Part.isEmpty()) {
            Toast.makeText(this@MainActivity, "Failed to decode PNG card", Toast.LENGTH_SHORT).show()
            return@runOnUiThread
          }
          val bytes = Base64.decode(base64Part, Base64.DEFAULT)
          val safeName = filename.ifBlank { "puzzle-2024-card.png" }

          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
              put(MediaStore.Downloads.DISPLAY_NAME, safeName)
              put(MediaStore.Downloads.MIME_TYPE, "image/png")
              put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
            }
            val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
            if (uri != null) {
              contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
              Toast.makeText(
                this@MainActivity,
                "Saved to Downloads/$safeName",
                Toast.LENGTH_SHORT
              ).show()
            }
          } else {
            val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
            dir.mkdirs()
            FileOutputStream(File(dir, safeName)).use { it.write(bytes) }
            Toast.makeText(
              this@MainActivity,
              "Saved to Downloads/$safeName",
              Toast.LENGTH_SHORT
            ).show()
          }
        } catch (e: Exception) {
          Toast.makeText(
            this@MainActivity,
            "Could not save card: ${e.message}",
            Toast.LENGTH_SHORT
          ).show()
        }
      }
    }
  }
}
