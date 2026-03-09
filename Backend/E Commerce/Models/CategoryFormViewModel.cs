using Domains;

namespace E_Commerce.Models
{
    public class CategoryFormViewModel
    {
        public TbMainCategory MainCategory { get; set; }
        // القائمة ضرورية لكي تعمل حقول الفئات الفرعية
        public TbSubCategory SubCategories { get; set; } = new TbSubCategory();
    }
}
