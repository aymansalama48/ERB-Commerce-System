using System;
using System.Collections.Generic;
using System.Text;

namespace Domains.Enum
{
    // =================================================================
    // 🧭 حالات الطلب (Enum)
    // =================================================================
    public enum OrderStatus
    {
        Pending = 1,                  // الطلب تم إنشاؤه ولم يتم مراجعته أو تأكيده بعد
        Confirmed = 2,                // تم تأكيد الطلب (الدفع ناجح أو موافقة الإدارة)
        Preparing = 3,                // الطلب قيد التجهيز داخل المخزن
        ReadyForShipping = 4,         // الطلب جاهز للشحن وتم تغليفه
        Shipped = 5,                  // تم تسليم الطلب لشركة الشحن
        OutForDelivery = 6,           // الطلب خرج مع المندوب للتسليم
        Delivered = 7,                // تم تسليم الطلب للعميل بنجاح
        CancelledByCustomer = 8,      // تم إلغاء الطلب بواسطة العميل
        CancelledByAdmin = 9,         // تم إلغاء الطلب بواسطة 
        DeliveryFailed = 10           // فشل تسليم الطلب (العميل غير متاح أو رفض الاستلام)
    }

}
