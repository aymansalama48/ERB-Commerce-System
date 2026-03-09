using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Product___Variant___Image.Product.Details
{
    public class VmProductVariantDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string Sku { get; set; }
        public string Color { get; set; }
        public decimal PurchasePrice { get; set; }
        public decimal Price { get; set; }
        public decimal? DiscountPrice { get; set; }
        public decimal? DiscountPercent { get; set; }
        public decimal? FinalPrice { get; set; }
        public int Stock { get; set; }

      
        // الصور والخصائص
        public List<VmVariantImage> ProductVariantImages { get; set; } = new();
        public List<VmVariantProperty> ProductVariantProperties { get; set; } = new();
    }
}
