using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domains
{
    // =================================================================
    // 🏷️ الفئات الرئيسية والفرعية والمُصنعين (Catalog)
    // =================================================================
    public class TbMainCategory : BaseEntity
    {
        [Required(ErrorMessage = "اسم الفئة الرئيسية مطلوب."), StringLength(100)]
        public string Name { get; set; }
        [StringLength(10)]
        public string? Icon { get; set; }

        public ICollection<TbSubCategory> SubCategories { get; set; } = new List<TbSubCategory>();
    }
}
