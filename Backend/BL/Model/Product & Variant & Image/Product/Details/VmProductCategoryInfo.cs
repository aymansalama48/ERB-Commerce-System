using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Product___Variant___Image.Product.Details
{
    public class VmProductCategoryInfo
    {
        public int Id { get; set; }
        public string NameAR { get; set; }
        public VmProductMainCategoryInfo MainCategory { get; set; }
    }
}
