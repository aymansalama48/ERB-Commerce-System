using BL.Model.Management.Inventory_Hub;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management
{
    public class VmInventoryHub
    {
        // الإحصائيات (Stats)
        public int SuppliersCount { get; set; }
        public int InvoicesCount { get; set; }
        public decimal TotalPurchases { get; set; }
        public int LowStockCount { get; set; }
        public int OutOfStockCount { get; set; }

        // القوائم المعروضة في الصفحة
        public List<VmRecentInvoice> RecentInvoices { get; set; } = new();
    }
}
