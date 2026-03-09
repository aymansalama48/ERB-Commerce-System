using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.PaymentTransaction
{
    public class VmPaymentTransaction
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; } // رقم الفاتورة من جدول الـ Order
        public string CustomerName { get; set; }
        public decimal Amount { get; set; }
        public string ProviderCode { get; set; }
        public string Currency { get; set; } 

        public string PaymentMethod { get; set; } // كاش، فيزا، إلخ
        public string GatewayTransactionId { get; set; } // رقم العملية من بوابة الدفع
        public PaymentStatus Status { get; set; } // Paid, Unpaid, Failed
        public DateTime? CreatedAt { get; set; }
    }
}
