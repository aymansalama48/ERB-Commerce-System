using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Purchase_Invoice
{
    public class VmPurchaseInvoiceItem
    {
        public string ProductName { get; set; }
        public string SKU { get; set; }
        public string Color { get; set; }
        public string ProductImage { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice => Quantity * UnitPrice;
    }
}
