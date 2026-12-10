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
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import java.util.concurrent.Executors

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private var speech: SpeechRecognizer? = null
    private var tts: TextToSpeech? = null
    private val network = Executors.newSingleThreadExecutor()
    private val prefs by lazy { getSharedPreferences("jarvis_session", MODE_PRIVATE) }
    private var language = "bn-BD"
    private lateinit var root: LinearLayout
    private lateinit var status: TextView
    private var emailInput: EditText? = null
    private var passwordInput: EditText? = null
    private var messageInput: EditText? = null

    private var accessToken: String
        get() = prefs.getString("access_token", "").orEmpty()
        set(value) { prefs.edit().putString("access_token", value).apply() }

    private var refreshToken: String
        get() = prefs.getString("refresh_token", "").orEmpty()
        set(value) { prefs.edit().putString("refresh_token", value).apply() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this, this)

        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 100)
        }

        if (accessToken.isNotBlank()) renderAssistant() else renderLogin()
    }

    private fun setupRoot() {
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(28, 32, 28, 32)
            setBackgroundColor(0xFF171329.toInt())
        }
        val scroll = ScrollView(this).apply { addView(root) }
        setContentView(scroll)
    }

    private fun matchWidth(): LinearLayout.LayoutParams =
        LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        )

    private fun addTitle() {
        root.addView(TextView(this).apply {
            text = "JARVIS AI"
            textSize = 32f
            gravity = Gravity.CENTER
            setTextColor(0xFFFFFFFF.toInt())
            setPadding(0, 8, 0, 22)
        }, matchWidth())
    }

    private fun addStatus(initial: String) {
        status = TextView(this).apply {
            text = initial
            textSize = 16f
            gravity = Gravity.CENTER
            setTextColor(0xFFE0D9FF.toInt())
            setPadding(0, 12, 0, 22)
        }
        root.addView(status, matchWidth())
    }

    private fun makeButton(label: String, action: () -> Unit): Button =
        Button(this).apply {
            text = label
            textSize = 16f
            isAllCaps = false
            setOnClickListener { action() }
        }

    private fun makeInput(hintText: String, isPassword: Boolean = false): EditText =
        EditText(this).apply {
            hint = hintText
            textSize = 16f
            setSingleLine(true)
            setPadding(18, 12, 18, 12)
            if (isPassword) {
                inputType = android.text.InputType.TYPE_CLASS_TEXT or
                    android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD
            } else if (hintText.contains("Email")) {
                inputType = android.text.InputType.TYPE_CLASS_TEXT or
                    android.text.InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
            }
            setTextColor(0xFFFFFFFF.toInt())
            setHintTextColor(0xFFB8B0D0.toInt())
            setBackgroundColor(0xFF29233F.toInt())
        }

    private fun renderLogin(message: String = "ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।") {
        setupRoot()
        addTitle()
        addStatus(message)

        val emailField = makeInput("Email address")
        val passwordField = makeInput("Password", true)
        emailInput = emailField
        passwordInput = passwordField
        root.addView(emailField, matchWidth())
        root.addView(passwordField, matchWidth())
        root.addView(makeButton("Login") { authenticate(false) }, matchWidth())
        root.addView(makeButton("Create account") { authenticate(true) }, matchWidth())
        root.addView(TextView(this).apply {
            text = "নতুন অ্যাকাউন্ট তৈরি করলে ইমেইল নিশ্চিত করতে হতে পারে।"
            textSize = 13f
            gravity = Gravity.CENTER
            setTextColor(0xFFB8B0D0.toInt())
            setPadding(0, 18, 0, 0)
        }, matchWidth())
    }

    private fun authenticate(signUp: Boolean) {
        val email = emailInput?.text?.toString()?.trim().orEmpty()
        val password = passwordInput?.text?.toString().orEmpty()

        if (email.isBlank() || password.length < 6) {
            status.text = "সঠিক ইমেইল এবং অন্তত ৬ অক্ষরের পাসওয়ার্ড দিন।"
            return
        }

        if (BuildConfig.SUPABASE_URL.isBlank() || BuildConfig.SUPABASE_ANON_KEY.isBlank()) {
            status.text = "Supabase সেটআপ বাকি। GitHub Actions secrets যোগ করতে হবে।"
            return
        }

        status.text = "অ্যাকাউন্ট যাচাই হচ্ছে..."
        network.execute {
            try {
                val path = if (signUp) {
                    "/auth/v1/signup"
                } else {
                    "/auth/v1/token?grant_type=password"
                }
                val result = authRequest(
                    path,
                    JSONObject().put("email", email).put("password", password)
                )
                if (result.optString("access_token").isNotBlank()) {
                    saveSession(result)
                    runOnUiThread { renderAssistant() }
                } else if (signUp) {
                    runOnUiThread {
                        renderLogin("অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল নিশ্চিত করে Login করুন।")
                    }
                } else {
                    throw IllegalStateException("Login session পাওয়া যায়নি।")
                }
            } catch (error: Exception) {
                runOnUiThread {
                    status.text = error.message ?: "Login ব্যর্থ হয়েছে।"
                }
            }
        }
    }

    private fun saveSession(data: JSONObject) {
        accessToken = data.optString("access_token")
        val newRefresh = data.optString("refresh_token")
        if (newRefresh.isNotBlank()) refreshToken = newRefresh
        prefs.edit()
            .putString("email", data.optJSONObject("user")?.optString("email").orEmpty())
            .apply()
    }

    private fun authRequest(path: String, body: JSONObject): JSONObject {
        val connection = URL(BuildConfig.SUPABASE_URL.trimEnd('/') + path)
            .openConnection() as HttpURLConnection
        try {
            connection.requestMethod = "POST"
            connection.connectTimeout = 20000
            connection.readTimeout = 30000
            connection.setRequestProperty("apikey", BuildConfig.SUPABASE_ANON_KEY)
            connection.setRequestProperty("Content-Type", "application/json")
            connection.doOutput = true
            connection.outputStream.use {
                it.write(body.toString().toByteArray(Charsets.UTF_8))
            }

            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val responseText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            val json = if (responseText.isBlank()) JSONObject() else JSONObject(responseText)

            if (code !in 200..299) {
                val message = json.optString(
                    "msg",
                    json.optString(
                        "message",
                        json.optString("error_description", "Authentication failed (" + code + ").")
                    )
                )
                throw IllegalStateException(message)
            }
            return json
        } finally {
            connection.disconnect()
        }
    }

    private fun renderAssistant() {
        setupRoot()
        addTitle()
        val savedEmail = prefs.getString("email", "").orEmpty()
        addStatus(
            if (savedEmail.isBlank()) "JARVIS প্রস্তুত। কথা বলুন বা লিখুন।"
            else "স্বাগতম, " + savedEmail
        )

        root.addView(makeButton("বাংলা") {
            language = "bn-BD"
            say("বাংলা ভাষা চালু হয়েছে")
        }, matchWidth())

        root.addView(makeButton("English") {
            language = "en-US"
            say("English selected")
        }, matchWidth())

        root.addView(makeButton("🎙 Start Voice") { startListening() }, matchWidth())
        root.addView(makeButton("Stop Voice") {
            speech?.cancel()
            status.text = "Voice stopped."
        }, matchWidth())

        val messageField = makeInput("এখানে লিখুন...")
        messageField.setSingleLine(false)
        messageInput = messageField
        root.addView(messageField, matchWidth())

        root.addView(makeButton("Send to JARVIS") {
            val text = messageInput?.text?.toString()?.trim().orEmpty()
            if (text.isNotBlank()) {
                messageInput?.setText("")
                sendToAi(text)
            }
        }, matchWidth())

        root.addView(makeButton("Logout") {
            speech?.cancel()
            prefs.edit().clear().apply()
            renderLogin("আপনি লগআউট করেছেন।")
        }, matchWidth())
    }

    private fun startListening() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            status.text = "এই ফোনে Speech Recognition পাওয়া যাচ্ছে না।"
            return
        }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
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
                val words = results
                    ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull().orEmpty()
                if (words.isNotBlank()) handleCommand(words)
                else status.text = "কথা বুঝতে পারিনি। আবার চেষ্টা করুন।"
            }

            override fun onError(error: Int) {
                status.text = "Voice error: " + error + ". আবার চেষ্টা করুন।"
            }

            override fun onBeginningOfSpeech() {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
            override fun onPartialResults(partialResults: Bundle?) {}
            override fun onRmsChanged(rmsdB: Float) {}
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(
                RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
            )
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
                say("সেটিংস খুলছি")
                startActivity(Intent(android.provider.Settings.ACTION_SETTINGS))
            }

            command.contains("ক্রোম") || command.contains("chrome") ||
                command.contains("browser") -> {
                val intent = packageManager.getLaunchIntentForPackage("com.android.chrome")
                if (intent != null) startActivity(intent) else say("Chrome পাওয়া যায়নি")
            }

            command.contains("কল") || command.contains("dialer") || command == "ফোন" -> {
                say("ফোন ডায়ালার খুলছি")
                startActivity(Intent(Intent.ACTION_DIAL))
            }

            command.contains("বন্ধ") || command == "stop" -> {
                speech?.cancel()
                say("ঠিক আছে")
            }

            else -> sendToAi(raw)
        }
    }

    private fun sendToAi(message: String) {
        if (accessToken.isBlank()) {
            renderLogin("AI ব্যবহার করতে আগে Login করুন।")
            return
        }

        status.text = "JARVIS উত্তর তৈরি করছে..."
        network.execute {
            try {
                var response = chatRequest(message, accessToken)
                if (response.first == 401 && refreshToken.isNotBlank()) {
                    val refreshed = authRequest(
                        "/auth/v1/token?grant_type=refresh_token",
                        JSONObject().put("refresh_token", refreshToken)
                    )
                    saveSession(refreshed)
                    response = chatRequest(message, accessToken)
                }

                val json = response.second
                if (response.first !in 200..299) {
                    throw IllegalStateException(
                        json.optString("error", "AI request failed (" + response.first + ").")
                    )
                }

                val reply = json.optString("reply")
                if (reply.isBlank()) throw IllegalStateException("JARVIS কোনো উত্তর পায়নি।")
                runOnUiThread { say(reply) }
            } catch (error: Exception) {
                runOnUiThread {
                    status.text = error.message ?: "AI সংযোগে সমস্যা হয়েছে।"
                }
            }
        }
    }

    private fun chatRequest(message: String, token: String): Pair<Int, JSONObject> {
        val connection = URL(
            BuildConfig.JARVIS_API_BASE_URL.trimEnd('/') + "/api/chat"
        ).openConnection() as HttpURLConnection

        try {
            connection.requestMethod = "POST"
            connection.connectTimeout = 20000
            connection.readTimeout = 60000
            connection.setRequestProperty("Authorization", "Bearer " + token)
            connection.setRequestProperty("Content-Type", "application/json")
            connection.doOutput = true
            connection.outputStream.use {
                it.write(
                    JSONObject().put("message", message)
                        .toString().toByteArray(Charsets.UTF_8)
                )
            }

            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            return Pair(code, if (text.isBlank()) JSONObject() else JSONObject(text))
        } finally {
            connection.disconnect()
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
        network.shutdownNow()
        super.onDestroy()
    }
}
