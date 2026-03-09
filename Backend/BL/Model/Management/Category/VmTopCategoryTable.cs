using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Category
{
    public class VmTopCategoryTable
    {
        public int? Id { get; set; }
        public string Name { get; set; }
        public int ProductsCount { get; set; }
        public decimal TotalSales { get; set; }
        public string Icon { get; set; }
    }

}
