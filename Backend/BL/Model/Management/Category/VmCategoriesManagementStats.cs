using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Category
{
    public class VmCategoriesManagementStats
    {
        public int TotalCategoriesCount { get; set; }
        public int MainCategoriesCount { get; set; }
        public int SubCategoriesCount { get; set; }

        public List<VmTopCategoryTable> TopSellingCategories { get; set; } = new();
        public List<VmTopCategoryTable> TopSellingSubCategories { get; set; } = new();
    }
}
