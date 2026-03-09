using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.HomeDashboard
{
    public class VmDashboardData
    {
        public VmStatCard Stats { get; set; }
        public List<VmRecentOrder> RecentOrders { get; set; } = new List<VmRecentOrder>();
        public List<VmTopCategory> TopCategories { get; set; } = new List<VmTopCategory>();
        public List<VmTopBrand> TopBrands { get; set; } = new List<VmTopBrand>();
    }
}
