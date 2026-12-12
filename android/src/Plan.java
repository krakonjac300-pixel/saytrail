package app.saytrail.practice;

import java.time.*;
import java.util.Set;

final class Plan {
    final long at;
    final boolean follow;
    Plan(ZonedDateTime date, boolean second) {
        at = date.toInstant().toEpochMilli();
        follow = second;
    }

    // Dates are local. Delay is measured from the actual first alert, including any OS delay.
    static Plan next(ZonedDateTime now, LocalTime time, Set<Integer> days, int delay, String completed,
                     String muted, String first, long firstAt, String second) {
        for (int n = 0; n <= 7; ++n) {
            LocalDate date = now.toLocalDate().plusDays(n);
            String key = date.toString();
            if (!days.contains(date.getDayOfWeek().getValue() % 7)
                    || key.equals(completed) || key.equals(muted)) continue;
            boolean follow = key.equals(first);
            ZonedDateTime due;
            if (follow) {
                if (delay == 0 || key.equals(second)) continue;
                due = Instant.ofEpochMilli(firstAt).atZone(now.getZone()).plusMinutes(delay);
                if (!due.toLocalDate().equals(date) || due.getHour() >= 21 ||
                        (n == 0 && now.getHour() >= 21)) continue;
            } else {
                due = date.atTime(time).atZone(now.getZone());
            }
            if (!now.isBefore(due.plusMinutes(60))) continue;
            return new Plan(due, follow);
        }
        return null;
    }
}
