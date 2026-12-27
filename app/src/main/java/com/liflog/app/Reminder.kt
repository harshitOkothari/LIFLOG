package com.liflog.app

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import java.time.LocalDate
import java.util.Calendar

class Reminder : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (i.action == Intent.ACTION_BOOT_COMPLETED) { schedule(c); return }
        val p = c.getSharedPreferences("remind", Context.MODE_PRIVATE)
        if (!p.getBoolean("on", false)) return
        val today = LocalDate.now().toString()
        val due = (p.getString("tasks", "") ?: "").split("\n")
            .filter { it.contains("|") && (it.substringBefore("|").isEmpty() || it.substringBefore("|") <= today) }
            .map { "• " + it.substringAfter("|") }
        val recap = p.getString("recap", "") ?: ""
        val sunday = Calendar.getInstance().get(Calendar.DAY_OF_WEEK) == Calendar.SUNDAY && recap.isNotEmpty()
        val text = if (sunday) recap else if (due.isEmpty()) "Open LIFLOG and tick today's savings box." else due.joinToString("\n")
        val nm = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        // a new channel id: Android never changes the vibration of an existing channel
        nm.deleteNotificationChannel("daily")
        val ch = NotificationChannel("daily_soft", "Daily reminder", NotificationManager.IMPORTANCE_DEFAULT)
        ch.enableVibration(true)
        ch.vibrationPattern = longArrayOf(0, 35, 90, 55)
        nm.createNotificationChannel(ch)
        val open = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        nm.notify(1, Notification.Builder(c, "daily_soft").setSmallIcon(R.drawable.ic_fg).setContentTitle(if (sunday) "Your week in LIFLOG" else "Today's important tasks")
            .setContentText(text).setStyle(Notification.BigTextStyle().bigText(text)).setContentIntent(open).setAutoCancel(true).build())
    }

    companion object {
        fun schedule(c: Context) {
            val p = c.getSharedPreferences("remind", Context.MODE_PRIVATE)
            val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val pi = PendingIntent.getBroadcast(c, 1, Intent(c, Reminder::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            am.cancel(pi)
            if (!p.getBoolean("on", false)) return
            val t = Calendar.getInstance()
            t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 8))
            t.set(Calendar.MINUTE, p.getInt("m", 0))
            t.set(Calendar.SECOND, 0)
            if (t.timeInMillis <= System.currentTimeMillis()) t.add(Calendar.DATE, 1)
            am.setInexactRepeating(AlarmManager.RTC_WAKEUP, t.timeInMillis, AlarmManager.INTERVAL_DAY, pi)
        }
    }
}
