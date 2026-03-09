using Domains;
using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Order
{
    public class VmOrderDetail
    {
        public int OrderId { get; set; }

        public string InvoiceNumber { get; set; }

        public DateTime? CreatedAt { get; set; }

        public OrderStatus Status { get; set; }
        // قيمة "كود الخصم" (Coupon) المطبق على السلة ككل
        public decimal OrderCouponDiscount { get; set; }
        public decimal TotalAmount { get; set; }

        public string PaymentMethodName { get; set; } // لإظهار الاسم "Cash" أو "Visa"
        public PaymentStatus PaymentStatus { get; set; } // حالة الدفع
        public string? TransactionId { get; set; }




        // بيانات العميل

        public string CustomerName { get; set; }

        public string CustomerEmail { get; set; }

        public string CustomerPhone { get; set; }

        public string AddressLine { get; set; }
        public string AddressCity { get; set; }
        public string AddressRegion { get; set; }


        //  بيانات المندوب 

        public string? DeliveryManName { get; set; }
        public string? DeliveryManPhone { get; set; }
        // قائمة المنتجات اللي اشتراها

        public List<VmOrderItemDetail> Items { get; set; }= new();
        public List<VmOrderHistoryDetail> OrderHistoryLog { get; set; }=new();
        // إضافة قائمة حركات الدفع
        public List<VmPaymentTransactionDetail> PaymentHistory { get; set; } = new();
    }
}
