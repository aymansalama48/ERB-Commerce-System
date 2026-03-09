using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Shipping.Details
{
    public class VmShippingMethod: VmAuditInfo
    {
        public int Id { get; set; }
        public string Name { get; set; } = ""; // Aramex, DHL
        public string? LogoUrl { get; set; }
        public string? DeliveryTime { get; set; } // EstimatedDeliveryTime
        public decimal BaseCost { get; set; }
        public bool IsActive { get; set; }


    }
}
