using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Product___Variant___Image.Product
{
    public class VmProductTableItem
    {
        public int Id { get; set; }
        public string NameAR { get; set; }
        public string NameEN { get; set; }
        public string MainImageUrl { get; set; }
        public string CategoryPath { get; set; } // "الكترونيات > هواتف"
        public string BrandName { get; set; }
        public decimal Price { get; set; }
        public int TotalStock { get; set; }
        public bool IsActive { get; set; }
    }
}
