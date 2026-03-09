using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.HomeDashboard
{
    public class VmTopCategory
    {
        public string Name { get; set; }
        public int Count { get; set; } // عدد القطع المباعة
        public decimal Sales { get; set; } // إجمالي المبالغ
        public string Trend { get; set; } // +15% أو -5%
        public string Color { get; set; } // لون مميز للفئة
        public string Icon { get; set; } // إيموجي أو أيقونة
    }
}
