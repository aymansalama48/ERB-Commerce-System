using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Payment
{
    public class VmPaymentHubStats
    {
        public decimal TotalCollected { get; set; }     // إجمالي الكاش والأونلاين المدفوع فعلاً
        public decimal OnlinePaid { get; set; }          // أونلاين تم تحصيله
        public decimal CashPaid { get; set; }            // كاش تم توريده (مدفوع)
        public decimal OnlinePending { get; set; }       // أونلاين لسه Unpaid
        public decimal CashPending { get; set; }         // كاش لسه Unpaid (عند المناديب)
    }
}
