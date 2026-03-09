using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management
{
    public class VmProductsHubStats
    {
        public int TotalProducts { get; set; }
        public int TotalCategories { get; set; }
        public int TotalBrands { get; set; }

        public VmTopHubStats TopProduct { get; set; }
        public VmTopHubStats TopCategory { get; set; }
        public VmTopHubStats TopBrand { get; set; }
    }
    public class VmTopHubStats
    {
        public string Name { get; set; }
        public string Image { get; set; }
        public decimal Sales { get; set; }
    }
}
