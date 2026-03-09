using Domains.Enum;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbOrder : BaseEntity
    {
        // ==========================================================
        // 👤 بيانات العميل
        // ==========================================================
        [Required]
        public string UserID { get; set; }

        [ForeignKey(nameof(UserID))]
        public AppUser User { get; set; }

        [Required(ErrorMessage = "رقم الفاتورة مطلوب."), StringLength(50)]
        public string InvoiceNumber { get; set; }

        // ==========================================================
        // 📍 الشحن والعنوان
        // ==========================================================
        [Required]
        public int AddressID { get; set; }

        [ForeignKey(nameof(AddressID))]
        public TbAddress Address { get; set; }

        [Required, StringLength(200)]
        public string OrderUserFullName { get; set; }

        [Required, StringLength(255), EmailAddress]
        public string OrderUserEmail { get; set; }

        [StringLength(50)]
        public string? OrderUserPhone { get; set; }

        // ==========================================================
        // 💰 البيانات المالية والحالات
        // ==========================================================
        [Required, Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        [Required]
        public OrderStatus Status { get; set; } = OrderStatus.Pending;

        [Required]
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Unpaid;

        // ✅ التعديل الأهم: الربط بجدول إعدادات طرق الدفع (ID بدلاً من Enum)
        [Required]
        public int? PaymentMethodId { get; set; }

        [ForeignKey(nameof(PaymentMethodId))]
        public TbPaymentMethod? PaymentMethod { get; set; }

        // رقم العملية الناجحة (للسرعة في العرض)
        public string? TransactionId { get; set; }

        // ==========================================================
        // 🏷️ الخصومات
        // ==========================================================
        public int? DiscountCodeID { get; set; }

        [ForeignKey(nameof(DiscountCodeID))]
        public TbDiscountCode? DiscountCode { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal DiscountAmount { get; set; } = 0;

        public DateTime? DeliveredAt { get; set; }

        // ==========================================================
        // 🚚 الموظفين المسؤولين
        // ==========================================================

        // مندوب التوصيل
        public string? DeliveryManID { get; set; }
        [ForeignKey(nameof(DeliveryManID))]
        public AppUser? DeliveryMan { get; set; }

        // موظف المخزن (تجهيز الطلب)
        public string? WarehouseHandlerId { get; set; }
        [ForeignKey(nameof(WarehouseHandlerId))]
        public AppUser? WarehouseHandler { get; set; }

        // موظف الإدارة (تأكيد أو إلغاء الطلب)
        public string? OrderVerifierId { get; set; }
        [ForeignKey(nameof(OrderVerifierId))]
        public AppUser? OrderVerifier { get; set; }

        // ==========================================================
        // 🔗 العلاقات (Collections)
        // ==========================================================

        // سجل كافة محاولات الدفع لهذا الطلب
        public ICollection<TbPaymentTransaction> PaymentTransactions { get; set; } = new List<TbPaymentTransaction>();

        // المنتجات داخل الطلب
        public ICollection<TbOrderItem> Items { get; set; } = new List<TbOrderItem>();

        // سجل تتبع حالة الطلب
        public ICollection<TbOrderHistoryLog> HistoryLogs { get; set; } = new List<TbOrderHistoryLog>();
    }
}