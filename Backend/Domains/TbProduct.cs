using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // =================================================================
    // 🛍️ المنتجات وخصائصها (Product & Variant)
    // =================================================================
    [Index(nameof(CreatedAt))] // عشان الترتيب بالأحدث (OrderByDescending) يكون طيارة
    [Index(nameof(SubCategoryID))] // عشان الفلترة بالتصنيفات
    [Index(nameof(MinPrice))]   // 🚀 مهم جداً للترتيب من الأرخص للأغلى
    [Index(nameof(TotalStock))] // 🚀 مهم لفلترة "متوفر / غير متوفر"

    public class TbProduct : BaseEntity
    {
        [Required(ErrorMessage = "الاسم العربي مطلوب."), StringLength(200)]
        public string NameAR { get; set; }

        [Required(ErrorMessage = "الاسم الإنجليزي مطلوب."), StringLength(200)]
        public string NameEN { get; set; }

        [StringLength(1000)]
        public string? Description { get; set; }

        [Required(ErrorMessage = "الفئة الفرعية مطلوبة.")]
        public int SubCategoryID { get; set; }
        [ForeignKey(nameof(SubCategoryID))]
        public TbSubCategory SubCategory { get; set; }

        public int? BrandID { get; set; }
        [ForeignKey(nameof(BrandID))]
        public TbBrand? Brand { get; set; }

        // ✅ صورة المنتج الأساسية
        public string MainImageUrl { get; set; }

        // 🔗 الربط بجدول الضرائب
        public int? TaxID { get; set; } // جعلناه nullable لأن ممكن منتج ميكونش عليه ضريبة

        [ForeignKey(nameof(TaxID))]
        public Tax? Tax { get; set; }

        // الحقول المحسوبة (Calculated Fields)
        public decimal MinPrice { get; set; } = 0;
        public decimal MaxPrice { get; set; } = 0;
        public int TotalStock { get; set; } = 0;

        public ICollection<TbProductVariant> Variants { get; set; } = new List<TbProductVariant>();
        public ICollection<TbReview> Reviews { get; set; } = new List<TbReview>();
    }

}