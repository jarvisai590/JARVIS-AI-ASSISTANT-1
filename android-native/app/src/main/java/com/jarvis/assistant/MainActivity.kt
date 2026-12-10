package com.jarvis.assistant

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import java.util.Locale

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private var speech: SpeechRecognizer? = null
    private var tts: TextToSpeech? = null
    private lateinit var status: TextView
    private var language = "bn-BD"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this, this)
        buildScreen()
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
            != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 100)
        }
    }

    private fun buildScreen() {
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(28, 40, 28, 40)
            setBackgroundColor(0xFF171329.toInt())
        }

        val title = TextView(this).apply {
            text = "JARVIS AI"
            textSize = 34f
            setTextColor(0xFFFFFFFF.toInt())
            gravity = Gravity.CENTER
        }

        status = TextView(this).apply {
            text = "আমি প্রস্তুত। কথা বলতে Start Voice চাপুন।"
            textSize = 18f
            setTextColor(0xFFE0D9FF.toInt())
            gravity = Gravity.CENTER
            setPadding(0, 35, 0, 35)
        }

        val bangla = makeButton("বাংলা")
        bangla.setOnClickListener {
            language = "bn-BD"
            say("বাংলা ভাষা চালু হয়েছে")
        }

        val english = makeButton("English")
        english.setOnClickListener {
            language = "en-US"
            say("English language selected")
        }

        val start = makeButton("🎙 Start Voice")
        start.setOnClickListener { startListening() }

        val stop = makeButton("Stop Voice")
        stop.setOnClickListener {
            speech?.cancel()
            status.text = "Voice stopped."
        }

        layout.addView(title)
        layout.addView(status)
        layout.addView(bangla)
        layout.addView(english)
        layout.addView(start)
        layout.addView(stop)
        setContentView(layout)
    }

    private fun makeButton(label: String): Button {
        return Button(this).apply {
            text = label
            textSize = 17f
            isAllCaps = false
        }
    }

    private fun startListening() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            status.text = "এই ফোনে Speech Recognition পাওয়া যাচ্ছে না।"
            return
        }

        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
            != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 100)
            return
        }

        speech?.destroy()
        speech = SpeechRecognizer.createSpeechRecognizer(this)
        speech?.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {
                status.text = "শুনছি... এখন কথা বলুন।"
            }
            override fun onResults(results: Bundle?) {
                val words = results?.getStringArrayList(
                    SpeechRecognizer.RESULTS_RECOGNITION
                )?.firstOrNull().orEmpty()
                status.text = "আপনি বলেছেন: $words"
                handleCommand(words)
            }
            override fun onError(error: Int) {
                status.text = "Voice error: $error. আবার চেষ্টা করুন।"
            }
            override fun onBeginningOfSpeech() {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
            override fun onPartialResults(partialResults: Bundle?) {}
            override fun onRmsChanged(rmsdB: Float) {}
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
        }
        speech?.startListening(intent)
    }

    private fun handleCommand(raw: String) {
        val command = raw.lowercase(Locale.ROOT)

        when {
            command.contains("সেটিংস") || command.contains("settings") -> {
                startActivity(Intent(android.provider.Settings.ACTION_SETTINGS))
                say("সেটিংস খুলছি")
            }
            command.contains("ক্রোম") || command.contains("chrome") ||
                command.contains("browser") -> {
                val intent = packageManager.getLaunchIntentForPackage(
                    "com.android.chrome"
                )
                if (intent != null) startActivity(intent)
                else say("Chrome পাওয়া যায়নি")
            }
            command.contains("কল") || command.contains("dialer") ||
                command.contains("ফোন") -> {
                startActivity(Intent(Intent.ACTION_DIAL))
                say("ফোন ডায়ালার খুলছি")
            }
            command.contains("বন্ধ") || command.contains("stop") -> {
                speech?.cancel()
                say("ঠিক আছে")
            }
            else -> {
                say("কমান্ডটি শুনেছি। AI সংযোগ পরের ধাপে যুক্ত করব।")
            }
        }
    }

    private fun say(message: String) {
        status.text = message
        tts?.speak(message, TextToSpeech.QUEUE_FLUSH, null, "jarvis_reply")
    }

    override fun onInit(result: Int) {
        if (result == TextToSpeech.SUCCESS) {
            tts?.language = Locale("bn", "BD")
        }
    }

    override fun onDestroy() {
        speech?.destroy()
        tts?.shutdown()
        super.onDestroy()
    }
}
