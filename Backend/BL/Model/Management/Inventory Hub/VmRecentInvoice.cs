using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Inventory_Hub
{
    public class VmRecentInvoice
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; }
        public string SupplierName { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
