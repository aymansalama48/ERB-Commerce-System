using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Domains
{
    public class TbOrderItem : BaseEntity
    {
        [Required]
        public int OrderID { get; set; }
        [ForeignKey(nameof(OrderID))]
        public TbOrder Order { get; set; }

        // ✅ الربط بـ ProductVariant
        [Required]
        public int ProductVariantID { get; set; }
        [ForeignKey(nameof(ProductVariantID))]
        public TbProductVariant ProductVariant { get; set; }

        [Required(ErrorMessage = "الكمية مطلوبة."), Range(1, 10000)]
        public int Quantity { get; set; }

        // السعر الذي تم بيع الوحدة به (Snapshot)
        [Required, Column(TypeName = "decimal(18,2)")]
        public decimal UnitPrice { get; set; }


        // ⬇️ حقول الضريبة كـ Snapshot (بيانات ثابتة)
        public decimal TaxPercentageSnapshot { get; set; } // النسبة (مثلاً 14.00)
        public decimal TaxValueSnapshot { get; set; }      // قيمة الضريبة المحسوبة (مثلاً 20.50)
        public string TaxNameSnapshot { get; set; } = string.Empty; // اسم الضريبة وقتها
    }
}
