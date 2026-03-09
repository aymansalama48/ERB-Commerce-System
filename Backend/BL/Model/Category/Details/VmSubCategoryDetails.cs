using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Category.Details
{
    public class VmSubCategoryDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string? Icon { get; set; }
        public bool IsActive { get; set; }

      
    }
}
