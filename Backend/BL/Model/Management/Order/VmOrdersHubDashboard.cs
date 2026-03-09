using BL.Model.Order;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Order
{
    public class VmOrdersHubDashboard
    {
        public decimal TotalSales { get; set; }
        public StatusCounters StatusCounts { get; set; } = new();
        public List<VmRecentOrderTable> RecentOrders { get; set; } = new();
    }
}
