using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Category.Request
{
    public class VmSubCategoryRequest
    {
        public int ID { get; set; }
        public string Name { get; set; }
        public string Icon { get; set; }
        public bool IsActive { get; set; }
    }
}
