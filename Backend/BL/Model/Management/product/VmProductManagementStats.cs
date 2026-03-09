using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.product
{
    public class VmProductManagementStats
    {
        public int TotalProducts { get; set; }
        public int ActiveCount { get; set; }
        public int InactiveCount { get; set; }
        public int LowStockCount { get; set; }
        public int OutOfStockCount { get; set; }
        public List<VmTopProduct> TopSellingProducts { get; set; }
    }
}
