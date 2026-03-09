using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Shipping
{
    // لجدول طرق الشحن
    public class VmShippingMethodTable
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string? LogoUrl { get; set; }
        public string? DeliveryTime { get; set; } // مقابلة لـ EstimatedDeliveryTime
        public decimal BaseCost { get; set; }
        public bool IsActive { get; set; }
    }
}
