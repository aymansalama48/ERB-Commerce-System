using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbSubCategory : BaseEntity
    {
        [Required(ErrorMessage = "اسم الفئة الفرعية مطلوب."), StringLength(100)]
        public string Name { get; set; }
        [StringLength(10)]
        public string? Icon { get; set; }

        public int? MainCategoryID { get; set; }

        [ForeignKey(nameof(MainCategoryID))]
        public TbMainCategory? MainCategory { get; set; }

        // ✅ علاقة Many-to-Many مع الماركات
        public ICollection<TbBrand> Brands { get; set; } = new List<TbBrand>();
        public ICollection<TbProduct> Products { get; set; } = new List<TbProduct>();
    }

}