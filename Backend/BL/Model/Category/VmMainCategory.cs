using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Category
{
    // الـ ViewModel الرئيسي للفئة الكبيرة
    public class VmMainCategory
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string? Icon { get; set; }
        public bool IsActive { get; set; }

        // قائمة الفئات الفرعية التابعة لها
        public List<VmSubCategory> SubCategories { get; set; } = new();
    }


}
