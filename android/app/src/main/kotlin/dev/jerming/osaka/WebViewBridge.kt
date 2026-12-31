package dev.jerming.osaka

import android.app.Activity
import android.content.res.AssetManager
import android.net.Uri
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.IOException

// Keep the original WebView origin so upgrades retain localStorage.
private const val HOST = "appassets.androidplatform.net"
internal const val START = "https://$HOST/index.html"

internal class OfflineClient(
    private val assets: AssetManager,
    private val openLink: (Uri) -> Unit
) : WebViewClient() {
    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
        val uri = request.url
        val path = uri.path
        val mime = when (path) {
            "/index.html" -> "text/html"
            "/app.css" -> "text/css"
            "/app.js", "/data.js" -> "application/javascript"
            "/mark.svg" -> "image/svg+xml"
            else -> null
        }
        if (uri.scheme == "https" && uri.authority == HOST && path != null && mime != null) {
            try {
                return WebResourceResponse(mime, "UTF-8", assets.open(path.drop(1)))
            } catch (_: IOException) {
                // Never fall back to the network if a bundled resource is missing.
            }
        }
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null, null)
    }

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        if (uri.buildUpon().fragment(null).build().toString() == START) return false
        if (request.isForMainFrame && request.hasGesture() && uri.scheme == "https") openLink(uri)
        return true
    }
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
