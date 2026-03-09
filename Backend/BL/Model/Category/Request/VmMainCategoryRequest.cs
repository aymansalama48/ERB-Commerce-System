using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Category.Request
{
    public class VmMainCategoryRequest
    {
        public int ID { get; set; }
        public string Name { get; set; }
        public string Icon { get; set; }
        public bool IsActive { get; set; }

        // قائمة الفئات الفرعية المرسلة من الواجهة (كما في الصورة)
        public List<VmSubCategoryRequest> SubCategories { get; set; } = new List<VmSubCategoryRequest>();
    }
}
