using BL.Model.HomeDashboard;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Brand
{
    public class VmBrandManagementStats
    {
        public int TotalBrandsCount { get; set; }

        public int ActiveBrandsCount { get; set; }

        public string? TopBrandName { get; set; }

        public string? TopBrandLogo { get; set; }

        public List<VmTopBrandTable> TopBrands { get; set; } = new List<VmTopBrandTable>();
    }
}
