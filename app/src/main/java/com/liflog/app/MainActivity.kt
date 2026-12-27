package com.liflog.app

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebChromeClient
import android.webkit.ValueCallback
import android.webkit.WebResourceRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.time.*

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private val askNotify = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    private fun saveReminder(on: Boolean, h: Int, m: Int, tasks: String) {
        val p = getSharedPreferences("remind", MODE_PRIVATE)
        val changed = p.getBoolean("on", false) != on || p.getInt("h", 8) != h || p.getInt("m", 0) != m
        p.edit().putBoolean("on", on).putInt("h", h).putInt("m", m).putString("tasks", tasks).apply()
        if (changed) {
            Reminder.schedule(this)
            if (on && android.os.Build.VERSION.SDK_INT >= 33) askNotify.launch("android.permission.POST_NOTIFICATIONS")
        }
    }
    private val perms = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(RestingHeartRateRecord::class),
        HealthPermission.getReadPermission(WeightRecord::class),
        HealthPermission.getReadPermission(ExerciseSessionRecord::class),
        HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class),
        HealthPermission.getReadPermission(DistanceRecord::class)
    )
    private val ask = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) {
        if (it.isNotEmpty()) readAndPush() else push("{\"error\":\"permission\"}")
    }

    private var fileCb: ValueCallback<Array<Uri>>? = null
    private val picker = registerForActivityResult(ActivityResultContracts.GetContent()) { u ->
        fileCb?.onReceiveValue(if (u == null) null else arrayOf(u)); fileCb = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.textZoom = 100 // phone font size setting must not break the layout
            overScrollMode = WebView.OVER_SCROLL_NEVER
            addJavascriptInterface(object { @JavascriptInterface fun sync() { runOnUiThread { connect() } }
                @JavascriptInterface fun recap(text: String) { getSharedPreferences("remind", MODE_PRIVATE).edit().putString("recap", text).apply() }
                @JavascriptInterface fun remind(on: Boolean, h: Int, m: Int, tasks: String) { runOnUiThread { saveReminder(on, h, m, tasks) } } }, "Android")
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(v: WebView?, cb: ValueCallback<Array<Uri>>?, p: FileChooserParams?): Boolean {
                    fileCb?.onReceiveValue(null); fileCb = cb; picker.launch("*/*"); return true
                }
            }
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(v: WebView?, r: WebResourceRequest?): Boolean {
                    val u = r?.url ?: return false
                    if (u.scheme != "https" && u.scheme != "http") return false
                    startActivity(Intent(Intent.ACTION_VIEW, u)); return true
                }
            }
            loadUrl("file:///android_asset/index.html")
        }
        setContentView(web)
    }

    private fun connect() {
        val st = HealthConnectClient.getSdkStatus(this)
        if (st != HealthConnectClient.SDK_AVAILABLE) {
            push("{\"error\":\"unavailable\"}")
            if (st == HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.apps.healthdata")))
            return
        }
        val c = HealthConnectClient.getOrCreate(this)
        lifecycleScope.launch {
            if (c.permissionController.getGrantedPermissions().isNotEmpty()) readAndPush() else ask.launch(perms)
        }
    }

    private fun readAndPush() = lifecycleScope.launch {
        val c = HealthConnectClient.getOrCreate(this@MainActivity)
        val out = JSONObject().put("pulled", LocalDateTime.now().toString())
        val days = JSONArray(); val wk = JSONArray()
        try {
            val end = LocalDate.now().plusDays(1).atStartOfDay()
            val res = c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(
                metrics = setOf(StepsRecord.COUNT_TOTAL, SleepSessionRecord.SLEEP_DURATION_TOTAL,
                    RestingHeartRateRecord.BPM_AVG, WeightRecord.WEIGHT_AVG, ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL, DistanceRecord.DISTANCE_TOTAL),
                timeRangeFilter = TimeRangeFilter.between(end.minusDays(30), end),
                timeRangeSlicer = Period.ofDays(1)))
            res.forEach { r ->
                val a = r.result
                days.put(JSONObject().put("date", r.startTime.toLocalDate().toString())
                    .put("steps", a[StepsRecord.COUNT_TOTAL] ?: JSONObject.NULL)
                    .put("sleepMin", a[SleepSessionRecord.SLEEP_DURATION_TOTAL]?.toMinutes() ?: JSONObject.NULL)
                    .put("restHr", a[RestingHeartRateRecord.BPM_AVG] ?: JSONObject.NULL)
                    .put("weightKg", a[WeightRecord.WEIGHT_AVG]?.inKilograms ?: JSONObject.NULL)
                    .put("distKm", a[DistanceRecord.DISTANCE_TOTAL]?.inKilometers ?: JSONObject.NULL)
                    .put("kcal", a[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories ?: JSONObject.NULL))
            }
            c.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class,
                TimeRangeFilter.between(Instant.now().minus(Duration.ofDays(30)), Instant.now()))).records
                .sortedByDescending { it.startTime }.forEach {
                    wk.put(JSONObject().put("date", it.startTime.atZone(ZoneId.systemDefault()).toLocalDate().toString())
                        .put("title", it.title ?: "Exercise type ${it.exerciseType}")
                        .put("run", it.exerciseType == ExerciseSessionRecord.EXERCISE_TYPE_RUNNING)
                        .put("min", Duration.between(it.startTime, it.endTime).toMinutes()))
                }
        } catch (e: Exception) { out.put("note", e.message ?: "read error") }
        push(out.put("days", days).put("workouts", wk).toString())
    }

    private fun push(json: String) = runOnUiThread { web.evaluateJavascript("window.onHealthData($json)", null) }
}
