package dev.jerming.osaka

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech

internal class JapaneseSpeech(
    private val context: Context,
    private val unavailable: () -> Unit
) {
    private val main = Handler(Looper.getMainLooper())
    private var engine: TextToSpeech? = null
    private var pending: String? = null

    // A second tap during initialization replaces the pending utterance.
    fun say(text: String) {
        val current = engine
        if (current != null && pending == null) {
            play(current, text)
            return
        }
        pending = text
        if (current == null) {
            engine = TextToSpeech(context) { status -> main.post { initialized(status) } }
        }
    }

    private fun initialized(status: Int) {
        val current = engine ?: return
        val text = pending ?: return
        val ready = status == TextToSpeech.SUCCESS && current.voices.orEmpty().any { voice ->
            voice.locale.language == "ja" && !voice.isNetworkConnectionRequired &&
                TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in voice.features.orEmpty() &&
                current.setVoice(voice) == TextToSpeech.SUCCESS
        }
        if (!ready) {
            release()
            unavailable()
            return
        }
        pending = null
        current.setSpeechRate(0.9f)
        play(current, text)
    }

    private fun play(current: TextToSpeech, text: String) {
        if (current.speak(text, TextToSpeech.QUEUE_FLUSH, null, "osaka") == TextToSpeech.ERROR) {
            release()
            unavailable()
        }
    }

    fun release() {
        pending = null
        engine?.apply { stop(); shutdown() }
        engine = null
    }
}
