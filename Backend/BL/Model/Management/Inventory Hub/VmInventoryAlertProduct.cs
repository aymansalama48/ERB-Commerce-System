using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Inventory_Hub
{
    public class VmInventoryAlertProduct
    {
        public int Id { get; set; }
        public string NameAR { get; set; }
        public string NameEN { get; set; }
        public string Sku { get; set; } // SKU الأساسي للمنتج
        public string MainImageUrl { get; set; }
        public string CategoryPath { get; set; }
        public string BrandName { get; set; }
        public decimal Price { get; set; }
        public int TotalStock { get; set; }
        public bool IsActive { get; set; }

        // قائمة الأصناف التي بها نقص أو نفدت
        public List<VmInventoryAlertVariant> AlertVariants { get; set; } = new List<VmInventoryAlertVariant>();
    }
}
