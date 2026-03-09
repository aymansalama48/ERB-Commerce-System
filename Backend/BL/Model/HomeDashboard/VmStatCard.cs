using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.HomeDashboard
{
    public class VmStatCard
    {
        // مبيعات
        public decimal TotalSales { get; set; }
        public string SalesTrend { get; set; } // مثال: "+12.5%"

        // طلبات
        public int TotalOrders { get; set; }
        public string OrdersTrend { get; set; }

        // منتجات
        public int TotalProducts { get; set; }
        public string ProductsTrend { get; set; } // يمكن أن تكون "مستقر"

        // عملاء
        public int TotalCustomers { get; set; }
        public string CustomersTrend { get; set; }
    }
}
