using Domains.Enum;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbPaymentTransaction : BaseEntity
    {
        public int OrderID { get; set; }
        [ForeignKey(nameof(OrderID))]
        public TbOrder Order { get; set; }

        // ربط المعاملة بالوسيلة التي تم اختيارها من الإعدادات
        public int PaymentMethodId { get; set; }
        [ForeignKey(nameof(PaymentMethodId))]
        public TbPaymentMethod PaymentMethod { get; set; }

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

        public string Currency { get; set; } = "EGP";

        [Required]
        public PaymentStatus Status { get; set; } // Success, Failed, Pending

        [StringLength(200)]
        public string? GatewayTransactionId { get; set; }

        public string? ErrorMessage { get; set; }

        public string? RawResponse { get; set; }
    }
}