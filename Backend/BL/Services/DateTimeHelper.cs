using System;

namespace BL.Services
{
    public static class DateTimeHelper
    {
        // 📅 إرجاع التاريخ والوقت الحالي في مصر
        public static DateTime NowInEgypt()
        {
            var egyptZone = TimeZoneInfo.FindSystemTimeZoneById("Egypt Standard Time");
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, egyptZone);
        }

        // ⏰ إرجاع الوقت فقط كنص
        public static string GetTimeInEgypt()
        {
            return NowInEgypt().ToString("HH:mm:ss");
        }

        // 📆 إرجاع التاريخ فقط كنص
        public static string GetDateInEgypt()
        {
            return NowInEgypt().ToString("yyyy-MM-dd");
        }

        // 📅🕒 إرجاع التاريخ والوقت معًا كنص
        public static string GetDateTimeInEgypt()
        {
            return NowInEgypt().ToString("yyyy-MM-dd HH:mm:ss");
        }

        // 📌 أول يوم في الشهر الحالي (بتوقيت مصر)
        public static DateTime CurrentMonthStart()
        {
            var now = NowInEgypt();
            return new DateTime(now.Year, now.Month, 1);
        }

        // 📌 أول يوم في الشهر اللي فات
        public static DateTime LastMonthStart()
        {
            return CurrentMonthStart().AddMonths(-1);
        }

        // 📌 آخر لحظة في الشهر اللي فات
        public static DateTime LastMonthEnd()
        {
            return CurrentMonthStart().AddTicks(-1);
        }

        public static (DateTime current, DateTime lastStart, DateTime lastEnd) GetMonthRange()
        {
            return (
                CurrentMonthStart(),
                LastMonthStart(),
                LastMonthEnd()
            );
        }

    }
}
