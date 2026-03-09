using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Domains
{
    [Index(nameof(SKU), IsUnique = true)]
    [Index(nameof(Price))]
    [Index(nameof(Stock))]
    [Index(nameof(IsActive))]
    public class TbProductVariant : BaseEntity
    {
        [Required]
        public int ProductID { get; set; }

        [ForeignKey(nameof(ProductID))]
        public TbProduct Product { get; set; }

        [Required(ErrorMessage = "SKU مطلوب."), StringLength(100)]
        public string SKU { get; set; }

        [StringLength(100)]
        public string? Color { get; set; }

        // ✅ قائمة الخصائص الديناميكية
        public ICollection<TbProductVariantProperty> Properties { get; set; } = new List<TbProductVariantProperty>();

        // 💰 سعر الشراء (التكلفة)
        [Required(ErrorMessage = "سعر الشراء (التكلفة) مطلوب."), Column(TypeName = "decimal(18,2)"), Range(0.0, 1000000.0)]
        public decimal PurchasePrice { get; set; }

        // سعر البيع
        [Required(ErrorMessage = "سعر البيع مطلوب."), Column(TypeName = "decimal(18,2)"), Range(0.0, 1000000.0)]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "المخزون مطلوب."), Range(0, int.MaxValue)]
        public int Stock { get; set; }

        // السعر بعد الخصم (محسوب)
        [Column(TypeName = "decimal(18,2)")]
        public decimal? DiscountPrice { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        // نسبة الخصم %
        [Range(0, 100)]
        public decimal? DiscountPercent { get; set; }

        // قيمة الضريبة المحسوبة بالعملة (مثلاً: 14 جنيه)
        [Column(TypeName = "decimal(18,2)")]
        public decimal? TaxAmount { get; set; }

        // السعر النهائي الصافي اللي العميل هيدفعه (بعد الخصم + الضريبة)
        [Column(TypeName = "decimal(18,2)")]
        public decimal? FinalPrice { get; set; }

        // 🖼️ كل Variant له الصور الخاصة به
        public ICollection<TbProductImage> Images { get; set; } = new List<TbProductImage>();
    }
}
