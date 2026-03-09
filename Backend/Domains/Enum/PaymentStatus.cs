using System;
using System.Collections.Generic;
using System.Text;

namespace Domains.Enum
{
    // =================================================================
    // 💰 حالات الدفع (Enum)
    // =================================================================
    public enum PaymentStatus
    {
        Unpaid,         // غير مدفوع
        Paid,           // مدفوع
        Failed,         // فشل الدفع
        Refunded        // تم استرداد المبلغ
    }
}
