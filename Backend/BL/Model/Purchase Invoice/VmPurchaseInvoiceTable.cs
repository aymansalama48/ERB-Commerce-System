using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Purchase_Invoice
{
    public class VmPurchaseInvoiceTable
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; }
        public string SupplierName { get; set; }
        public DateTime PurchaseDate { get; set; }
        public decimal TotalAmount { get; set; }
        public int ItemsCount { get; set; }
    }
}
