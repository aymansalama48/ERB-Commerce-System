using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Shipping
{
    public class VmShippingHubDashboard
    {
        public int ActiveMethodsCount { get; set; }    // شركات الشحن المفعلة
        public int TotalZonesCount { get; set; }       // مناطق الشحن
        public string AvgDeliveryTime { get; set; }    // متوسط وقت التوصيل
        public List<VmShippingRateRow> RecentShippingRate { get; set; } // بيانات الجدول الصغير
    }
}
