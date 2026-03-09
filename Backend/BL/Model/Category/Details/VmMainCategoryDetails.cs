using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Category.Details
{
    public class VmMainCategoryDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string? Icon { get; set; }
        public bool IsActive { get; set; }


        // قائمة الفئات الفرعية
        public List<VmSubCategoryDetails> SubCategories { get; set; } = new();
    }
}
