package app.saytrail.practice;
import java.time.*;
import java.util.*;

public class PlanTest {
    private static final Set<Integer> ALL = Set.of(0,1,2,3,4,5,6);
    static final ZonedDateTime t = ZonedDateTime.parse("2026-12-12T18:00+01:00[Europe/Belgrade]");
    static final String key = t.toLocalDate().toString();
    static final long millis = t.toInstant().toEpochMilli();
    static void check(Plan p,ZonedDateTime expected,boolean follow){
        if(p==null||p.at!=expected.toInstant().toEpochMilli()||p.follow!=follow)throw new AssertionError(expected);
    }
    public static void main(String[] args) {
        LocalTime alarm=t.toLocalTime();
        check(Plan.next(t,alarm,ALL,60,"","","",0,""),t,false);
        check(Plan.next(t,alarm,ALL,60,"","",key,millis,""),t.plusHours(1),true);
        check(Plan.next(t.plusMinutes(65),alarm,ALL,60,"","",key,millis,""),t.plusHours(1),true);
        check(Plan.next(t,alarm,ALL,60,key,"",key,millis,""),t.plusDays(1),false);
        check(Plan.next(t,alarm,ALL,60,"",key,key,millis,""),t.plusDays(1),false);
        check(Plan.next(t,alarm,ALL,60,"","",key,millis,key),t.plusDays(1),false);
        check(Plan.next(t,alarm,ALL,0,"","",key,millis,""),t.plusDays(1),false);
        check(Plan.next(t,alarm,ALL,180,"","",key,millis,""),t.plusDays(1),false);
        check(Plan.next(t.plusHours(3),alarm,ALL,120,"","",key,millis,""),t.plusDays(1),false);
        check(Plan.next(t.plusMinutes(60),alarm,Set.of(6),0,"","","",0,""),t.plusDays(7),false);
        check(Plan.next(t,alarm,Set.of(1),0,"","","",0,""),t.plusDays(2),false);
        ZonedDateTime dst = ZonedDateTime.parse("2026-03-28T19:00+01:00[Europe/Belgrade]");
        check(Plan.next(dst,alarm,ALL,0,"","","",0,""),dst.plusDays(1).withHour(18),false);
        System.out.println("12 Android scheduling cases passed.");
    }
}
