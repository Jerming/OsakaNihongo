package dev.jerming.osaka

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import android.window.OnBackInvokedDispatcher
import java.io.IOException
import java.time.LocalDate
import kotlin.concurrent.thread

private const val SAVE = 1
private const val IMPORT = 2

class MainActivity : Activity() {
    private lateinit var web: WebView
    private var reading = false
    private val speech = JapaneseSpeech(this) { message("請先在系統安裝日文離線語音") }
    private var picker: ValueCallback<Array<Uri>>? = null
    private var pendingBackup: String? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        val root = FrameLayout(this)
        if (Build.VERSION.SDK_INT >= 30) {
            if (Build.VERSION.SDK_INT < 35) {
                @Suppress("DEPRECATION")
                window.setDecorFitsSystemWindows(false)
            }
            root.setOnApplyWindowInsetsListener { view, insets ->
                val edges = insets.getInsets(
                    WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime()
                )
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom)
                WindowInsets.CONSUMED
            }
        }
        val surface = getColor(R.color.surface)
        root.setBackgroundColor(surface)
        web = WebView(this).apply {
            setBackgroundColor(surface)
            settings.apply {
                allowFileAccess = false
                allowContentAccess = false
                javaScriptEnabled = true
                domStorageEnabled = true
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                blockNetworkLoads = true
                cacheMode = WebSettings.LOAD_NO_CACHE
            }
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    view: WebView,
                    result: ValueCallback<Array<Uri>>,
                    params: FileChooserParams
                ): Boolean {
                    picker?.onReceiveValue(null)
                    picker = result
                    chooseDocument(IMPORT)
                    return true
                }
            }
            addJavascriptInterface(WebViewBridge(this@MainActivity, speech::say, ::exportProgress), "Osaka")
        }
        root.addView(web, FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT)
        setContentView(root)
        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, ::back)
        }
        openBook(root, state)
    }

    private fun openBook(root: FrameLayout, state: Bundle?) {
        val book = OfflineBook(noBackupFilesDir)
        val status = layoutInflater.inflate(R.layout.download, root, false)
        val label = status.findViewById<TextView>(R.id.status)
        val busy = status.findViewById<View>(R.id.busy)
        val retry = status.findViewById<View>(R.id.retry)

        fun show(edition: OfflineBook.Edition) = runOnUiThread {
            if (isFinishing || isDestroyed) return@runOnUiThread
            root.removeView(status)
            web.webViewClient = OfflineClient(edition.page, ::openLink)
            reading = true
            if (state == null || web.restoreState(state) == null) web.loadUrl(START)
        }

        fun download() {
            label.setText(R.string.downloading)
            busy.visibility = View.VISIBLE
            retry.visibility = View.GONE
            thread(name = "osaka-pages") {
                val saved = book.cached()
                if (saved != null) {
                    show(saved)
                } else runOnUiThread {
                    if (!isDestroyed && !isFinishing && status.parent == null) root.addView(status)
                }
                try {
                    val updated = book.refresh(saved)
                    if (saved == null) show(updated)
                } catch (_: IOException) {
                    if (saved == null) runOnUiThread {
                        if (isDestroyed || isFinishing) return@runOnUiThread
                        label.setText(R.string.download_failed)
                        busy.visibility = View.GONE
                        retry.visibility = View.VISIBLE
                    }
                }
            }
        }

        retry.setOnClickListener { download() }
        download()
    }

    private fun openLink(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: ActivityNotFoundException) {
            message("找不到瀏覽器")
        }
    }

    private fun exportProgress(json: String) {
        if (pendingBackup != null) return
        pendingBackup = json
        chooseDocument(SAVE)
    }

    private fun chooseDocument(request: Int) {
        val action = if (request == SAVE) Intent.ACTION_CREATE_DOCUMENT else Intent.ACTION_OPEN_DOCUMENT
        val intent = Intent(action).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "application/json"
            if (request == SAVE) putExtra(Intent.EXTRA_TITLE, "osaka-${LocalDate.now()}.json")
        }
        try {
            startActivityForResult(intent, request)
        } catch (_: ActivityNotFoundException) {
            if (request == SAVE) pendingBackup = null else completePicker(null)
            message("無法開啟檔案選擇器")
        }
    }

    private fun completePicker(uri: Uri?) {
        val callback = picker
        picker = null
        callback?.onReceiveValue(uri?.let { arrayOf(it) })
    }

    override fun onActivityResult(request: Int, result: Int, data: Intent?) {
        super.onActivityResult(request, result, data)
        val uri = data?.data?.takeIf { result == RESULT_OK && it.scheme == "content" }
        when (request) {
            IMPORT -> completePicker(uri)
            SAVE -> {
                val json = pendingBackup
                pendingBackup = null
                if (uri == null) return
                if (json == null) return message("請重新匯出")
                saveProgress(uri, json)
            }
        }
    }

    private fun saveProgress(uri: Uri, json: String) {
        thread(name = "osaka-export") {
            val success = try {
                val stream = contentResolver.openOutputStream(uri, "wt") ?: throw IOException()
                stream.use { it.write(json.toByteArray()) }
                true
            } catch (_: IOException) {
                false
            } catch (_: SecurityException) {
                false
            }
            runOnUiThread {
                if (!isDestroyed) message(if (success) "已匯出進度" else "無法儲存檔案")
            }
        }
    }

    private fun message(text: String) = Toast.makeText(this, text, Toast.LENGTH_SHORT).show()

    override fun onSaveInstanceState(state: Bundle) {
        super.onSaveInstanceState(state)
        if (reading) web.saveState(state)
    }

    private fun back() {
        if (!reading) return finish()
        val closeDialog = "(() => {const d=document.querySelector('dialog[open]');d?.close();return !!d})()"
        web.evaluateJavascript(closeDialog) { closed ->
            if (isDestroyed || closed == "true") return@evaluateJavascript
            if (web.canGoBack()) web.goBack() else finish()
        }
    }

    // API 33+ uses the platform dispatcher registered in onCreate.
    @SuppressLint("GestureBackNavigation")
    @Deprecated("Legacy callback for Android 8–12L only")
    override fun onBackPressed() = back()

    override fun onDestroy() {
        completePicker(null)
        speech.release()
        web.removeJavascriptInterface("Osaka")
        (web.parent as? ViewGroup)?.removeView(web)
        web.destroy()
        super.onDestroy()
    }
}
