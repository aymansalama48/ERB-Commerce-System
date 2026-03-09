using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.HomeDashboard
{
    public class VmTopBrand
    {
        public string Name { get; set; } // اسم البراند (Nike, Apple, ...)
        public int Products { get; set; } // عدد المنتجات المختلفة للبراند ده (أو عدد القطع المباعة)
        public decimal Sales { get; set; } // إجمالي مبيعات البراند
        public string Color { get; set; } // لون الخط (Text Color)
        public string Logo { get; set; } 
    }
}
