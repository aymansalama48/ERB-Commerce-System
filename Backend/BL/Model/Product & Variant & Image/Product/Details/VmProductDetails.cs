using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Product___Variant___Image.Product.Details
{
    public class VmProductDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string NameAR { get; set; }      // مطابق لـ nameAR في السكيما
        public string NameEN { get; set; }      // مطابق لـ nameEN في السكيما
        public string Description { get; set; }
        public bool IsActive { get; set; }
        public int? TaxID { get; set; }         // مطابق لـ taxID
        public string MainImageUrl { get; set; }

        // بيانات التصنيف (لعرضها في وضع القراءة)
        public VmProductCategoryInfo SubCategory { get; set; }
        public VmProductBrandInfo Brand { get; set; }

       

        // قائمة المتغيرات (Variants)
        public List<VmProductVariantDetails> ProductVariants { get; set; } = new();
    }
}
