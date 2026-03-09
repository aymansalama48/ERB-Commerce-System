using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Purchase_Invoice
{
    public class VmPurchaseInvoiceDetails: VmAuditInfo
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; }
        public DateTime PurchaseDate { get; set; }
        public decimal TotalAmount { get; set; }

       

        public string SupplierName { get; set; }
        public string SupplierPhone { get; set; }
        public string SupplierEmail { get; set; }

        public List<VmPurchaseInvoiceItem> Items { get; set; } = new();
    }
}
