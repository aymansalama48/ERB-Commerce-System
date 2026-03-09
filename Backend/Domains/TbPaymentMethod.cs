using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbPaymentMethod : BaseEntity
    {
        [Required, StringLength(100)]
        public string NameAr { get; set; } // بطاقة مدى

        [Required, StringLength(100)]
        public string NameEn { get; set; } // Mada Card

        public string? IconPath { get; set; } // لوجو الوسيلة

        // رسوم إضافية (مثلاً رسوم ثابتة لو اختار كاش)
        [Column(TypeName = "decimal(18,2)")]
        public decimal AdditionalFees { get; set; } = 0;

        // كود برمجي ثابت (Cash, Stripe, MyFatoorah) للربط بالكود
        [Required, StringLength(50)]
        public string ProviderCode { get; set; }
    }
}