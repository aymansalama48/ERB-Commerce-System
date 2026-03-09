using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Brand
{
    public class VmTopBrandTable
    {
        public string Name { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        public int ProductsCount { get; set; }

        public decimal Sales { get; set; }
    }
}
