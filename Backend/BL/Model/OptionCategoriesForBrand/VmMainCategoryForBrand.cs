using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.OptionCategoriesForBrand
{
    public class VmMainCategoryForBrand
    {
        public string MainCategoryName { get; set; } = string.Empty;
        public string MainCategoryIcon { get; set; } = string.Empty;
        
        public List<VmSubCategoryOption> SubCategories { get; set; } = new();
    }
}
