using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Brand.Details
{
    public class VmBrandDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? LogoUrl { get; set; } // هيروح للـ currentLogoUrl في الـ React
        public bool IsActive { get; set; }
        // قائمة الكائنات الفرعية عشان الـ React يفكها ويطلع منها الـ IDs
        public List<VmSubCategoryItem> SubCategories { get; set; } = new();
    }
}
