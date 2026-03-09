using System.ComponentModel.DataAnnotations;

namespace Domains
{
    public class TbBrand : BaseEntity
    {
        [Required(ErrorMessage = "اسم الماركة مطلوب."), StringLength(100)]
        public string Name { get; set; }

        [StringLength(300)]
        public string? Description { get; set; }

        [StringLength(250)]
        public string? LogoUrl { get; set; }

        // ✅ علاقة Many-to-Many مع الفئات الفرعية
        public ICollection<TbSubCategory> SubCategories { get; set; } = new List<TbSubCategory>();
        public ICollection<TbProduct> Products { get; set; } = new List<TbProduct>();
    }

}