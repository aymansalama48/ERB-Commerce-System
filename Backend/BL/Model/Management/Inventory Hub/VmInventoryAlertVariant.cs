using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Inventory_Hub
{
    public class VmInventoryAlertVariant
    {
        public int Id { get; set; }
        public string Sku { get; set; } // SKU الخاص بهذا اللون/المقاس
        public string Color { get; set; }
        public int Stock { get; set; }
        public decimal PurchasePrice { get; set; }
        public string ImageUrl { get; set; }
    }
}
