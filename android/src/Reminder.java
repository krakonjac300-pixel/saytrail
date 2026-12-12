package app.saytrail.practice;

import android.app.*;
import android.content.*;
import android.graphics.BitmapFactory;
import android.util.Log;
import org.json.*;
import java.time.*;
import java.util.*;

public final class Reminder extends BroadcastReceiver {
    static final String CHANNEL = "practice";
    static final int NOTICE = 17;
    static final int FLAGS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("saytrail", Context.MODE_PRIVATE); }
    static NotificationManager manager(Context c) { return c.getSystemService(NotificationManager.class); }

    static void channel(Context c) {
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Practice reminders", NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription("Daily practice and the optional follow-up");
        manager(c).createNotificationChannel(ch);
    }
    static boolean allowed(Context c) {
        NotificationChannel ch = manager(c).getNotificationChannel(CHANNEL);
        return manager(c).areNotificationsEnabled() && ch != null && ch.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }
    static PendingIntent action(Context c, String name) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Reminder.class).setAction(name), FLAGS);
    }
    static boolean show(Context c, String title, String body, boolean test) {
        if (!allowed(c)) return false;
        Intent launch = new Intent(c, MainActivity.class).setAction("resume")
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        Notification.Builder b = new Notification.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.mark)
            .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.pip))
            .setColor(0xff245de1)
            .setContentTitle(title).setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setContentIntent(PendingIntent.getActivity(c, 1, launch, FLAGS))
            .setCategory(Notification.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setTimeoutAfter(test ? 120000L : 3600000L);
        if (!test) b.addAction(new Notification.Action.Builder(null, "Skip today", action(c,"mute")).build());
        try {
            manager(c).notify(test ? 18 : NOTICE, b.build());
            return true;
        } catch (SecurityException denied) { return false; }
    }

    static synchronized boolean save(Context c, String profile, String meta) {
        try {
            JSONObject p = new JSONObject(profile).getJSONObject("prefs");
            JSONObject info = new JSONObject(meta);
            if (!prefs(c).edit().putString("profile",profile).putString("prefs",p.toString())
                .putString("info",info.toString()).commit()) return false;
            if (!p.getBoolean("desktop") || LocalDate.now().toString().equals(info.optString("last"))) {
                manager(c).cancel(NOTICE);
            }
            reconcile(c, false);
            return true;
        } catch (JSONException e) { return false; }
    }

    static synchronized void reconcile(Context c, boolean deliver) {
        SharedPreferences store = prefs(c);
        AlarmManager alarms = c.getSystemService(AlarmManager.class);
        PendingIntent alarm = action(c, "practice");
        alarms.cancel(alarm);
        channel(c);
        if (!allowed(c)) return;
        try {
            JSONObject p = new JSONObject(store.getString("prefs","{}"));
            if (!p.optBoolean("desktop")) return;
            JSONObject info = new JSONObject(store.getString("info","{}"));
            Set<Integer> days = new HashSet<>();
            JSONArray weekdays = p.getJSONArray("days");
            for (int i=0; i<weekdays.length(); i++) days.add(weekdays.getInt(i));
            ZonedDateTime now = ZonedDateTime.now();
            String today = now.toLocalDate().toString();
            Plan plan = Plan.next(now, LocalTime.parse(p.getString("time")), days, p.optInt("follow"),
                info.optString("last"), store.getString("muted",""), store.getString("first",""),
                store.getLong("firstAt",0), store.getString("second",""));
            if (plan == null) return;
            long ts = now.toInstant().toEpochMilli();
            if (!deliver || plan.at > ts) {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, Math.max(plan.at, ts + 1500), alarm);
                return;
            }
            int due = 0;
            JSONArray dates = info.getJSONArray("due");
            for(int i=0;i<dates.length();i++) if(dates.getString(i).compareTo(today)<=0) due++;
            String lesson = info.optString("lesson");
            String focus = due > 0 ? "Review " + due + (due == 1 ? " phrase." : " phrases.")
                : lesson.isEmpty() ? "Keep your phrases fresh." : "Try “" + lesson + "”.";
            String title = (plan.follow ? "Still time for " : "Time for ") + info.getString("name");
            String body = (plan.follow ? "One short round is enough. " : "Pip is ready. ") + focus;
            boolean shown = show(c,title,body,false);
            JSONArray history = new JSONArray(store.getString("history","[]"));
            history.put(new JSONObject().put("date",today).put("ts",ts)
                .put("channel",plan.follow?"phone-follow":"phone").put("status",shown?"shown":"failed"));
            while(history.length()>20) history.remove(0);
            SharedPreferences.Editor edit = store.edit().putString("history",history.toString());
            if(plan.follow) edit.putString("second",today);
            else if(shown) edit.putString("first",today).putLong("firstAt",ts);
            else edit.putString("muted",today);
            edit.apply();
            reconcile(c,false);
        } catch(JSONException | DateTimeException e) {
            Log.e("Saytrail","Invalid reminder configuration",e);
        }
    }

    @Override public void onReceive(Context c, Intent i) {
        String action = i.getAction();
        if ("mute".equals(action)) {
            prefs(c).edit().putString("muted",LocalDate.now().toString()).apply();
            manager(c).cancel(NOTICE);
        }
        reconcile(c,"practice".equals(action));
    }
}
