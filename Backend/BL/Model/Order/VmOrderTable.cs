using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Order
{
    public class VmOrderTable
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; } // رقم الفاتورة
        public string CustomerName { get; set; }
        public string CustomerPhone { get; set; }
        public DateTime? CreatedAt { get; set; }
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; } // الحالة (جديد، تم التسليم، إلخ)
                                                             // ممكن نضيف طريقة الدفع لو حابب تظهرها في الجدول
        public PaymentStatus PaymentStatus { get; set; }
        
    }
}
