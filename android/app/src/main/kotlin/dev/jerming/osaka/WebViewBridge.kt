package dev.jerming.osaka

import android.app.Activity
import android.net.Uri
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient

// Keep the original WebView origin so upgrades retain localStorage.
private const val HOST = "appassets.androidplatform.net"
internal const val START = "https://$HOST/index.html"

internal class OfflineClient(
    private val page: ByteArray,
    private val openLink: (Uri) -> Unit
) : WebViewClient() {
    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
        if (request.isForMainFrame && request.method == "GET" && request.url.isReader()) {
            return WebResourceResponse("text/html", "UTF-8", 200, "OK",
                mapOf("Cache-Control" to "no-store"), page.inputStream())
        }
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null, null)
    }

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        if (request.isForMainFrame && uri.isReader()) return false
        if (request.isForMainFrame && request.hasGesture() && uri.scheme == "https") openLink(uri)
        return true
    }

    private fun Uri.isReader() = toString().substringBefore('#') == START
}

// The shared web UI calls only Osaka.say(text) and Osaka.backup(json).
internal class WebViewBridge(
    private val host: Activity,
    private val speak: (String) -> Unit,
    private val export: (String) -> Unit
) {
    @JavascriptInterface
    fun say(text: String?) = dispatch(text, 2_000, speak)

    @JavascriptInterface
    fun backup(json: String?) = dispatch(json, 6_000_000, export)

    private fun dispatch(value: String?, limit: Int, handle: (String) -> Unit) {
        if (value.isNullOrEmpty() || value.length > limit) return
        host.runOnUiThread {
            if (!host.isDestroyed && !host.isFinishing) handle(value)
        }
    }
}
