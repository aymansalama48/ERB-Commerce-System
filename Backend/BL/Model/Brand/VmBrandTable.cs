using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Brand
{
    public class VmBrandTable
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public string? Description { get; set; }

        public string? LogoUrl { get; set; }

        public bool IsActive { get; set; }

    }
}
