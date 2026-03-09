using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Order
{
    public class StatusCounters
    {
        public int AllOrders { get; set; }            // جميع الطلبات
        public int TodayOrders { get; set; }          // طلبات اليوم
        public int Pending { get; set; }              // بانتظار التأكيد
        public int Confirmed { get; set; }            // تم التأكيد
        public int Preparing { get; set; }            // جاري التجهيز
        public int ReadyForShipping { get; set; }     // جاهز للشحن
        public int Shipped { get; set; }              // تم الشحن
        public int OutForDelivery { get; set; }       // خرج للتوصيل
        public int Delivered { get; set; }            // تم التسليم
        public int DeliveryFailed { get; set; }       // فشل التوصيل
        public int CancelledByCustomer { get; set; }  // ملغي (عميل)
        public int CancelledByAdmin { get; set; }     // ملغي (إدارة)
    }
}
