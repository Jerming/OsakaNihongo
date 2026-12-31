package dev.jerming.osaka

import android.os.SystemClock
import android.util.AtomicFile
import org.json.JSONException
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.net.URL
import java.security.MessageDigest
import javax.net.ssl.HttpsURLConnection

private const val BOOK_LIMIT = 8 * 1024 * 1024
private val hashPattern = Regex("[0-9a-f]{64}")
private val diskLock = Any()
private val refreshLock = Any()

// The hash and the single-file page are committed together. An open reader
// keeps its own snapshot even if a newer edition arrives in the background.
internal class OfflineBook(folder: File) {
    private val file = AtomicFile(File(folder, "book-v1"))

    class Edition(val sha256: String, val page: ByteArray)

    fun cached(): Edition? = synchronized(diskLock) {
        try {
            DataInputStream(file.openRead()).use { input ->
                val expected = input.readUTF()
                val page = input.readLimited(BOOK_LIMIT)
                if (page.isNotEmpty() && page.sha256() == expected) Edition(expected, page) else null
            }
        } catch (_: IOException) {
            null
        }
    }

    // A second activity may open while the first one is still downloading.
    fun refresh(current: Edition?): Edition = synchronized(refreshLock) {
        val manifest = try {
            JSONObject(fetch("offline.json", 4096).decodeToString())
        } catch (e: JSONException) {
            throw IOException("Invalid offline manifest", e)
        }
        val hash = manifest.opt("sha256") as? String
        val size = manifest.opt("size") as? Int
        if (manifest.opt("version") != 1 || hash == null || !hashPattern.matches(hash) ||
            size == null || size !in 1..BOOK_LIMIT) throw IOException("Invalid offline manifest")
        if (current?.sha256 == hash && current.page.size == size) return current

        val page = fetch("index.html?sha256=$hash", size)
        if (page.size != size || page.sha256() != hash) throw IOException("Edition mismatch")
        synchronized(diskLock) {
            val output = file.startWrite()
            try {
                DataOutputStream(output).writeUTF(hash)
                output.write(page)
                file.finishWrite(output)
            } catch (e: IOException) {
                file.failWrite(output)
                throw e
            }
        }
        Edition(hash, page)
    }

    private fun fetch(path: String, limit: Int): ByteArray {
        val connection = URL(BuildConfig.PAGES_URL + path).openConnection() as HttpsURLConnection
        try {
            connection.instanceFollowRedirects = false
            connection.useCaches = false
            connection.connectTimeout = 8_000
            connection.readTimeout = 12_000
            connection.setRequestProperty("Cache-Control", "no-cache")
            if (connection.responseCode != 200) throw IOException("Page unavailable")
            return connection.inputStream.use { it.readLimited(limit) }
        } finally {
            connection.disconnect()
        }
    }

    private fun InputStream.readLimited(limit: Int): ByteArray {
        val deadline = SystemClock.elapsedRealtime() + 30_000
        val result = ByteArrayOutputStream()
        val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
        while (true) {
            val count = read(buffer)
            if (count == -1) return result.toByteArray()
            if (result.size() + count > limit || SystemClock.elapsedRealtime() > deadline) {
                throw IOException("Download limit exceeded")
            }
            result.write(buffer, 0, count)
        }
    }

    private fun ByteArray.sha256(): String =
        MessageDigest.getInstance("SHA-256").digest(this).joinToString("") { "%02x".format(it) }
}
