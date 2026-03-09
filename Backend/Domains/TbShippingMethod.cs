using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domains
{
    public class TbShippingMethod : BaseEntity
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } // Aramex, DHL, etc.

        public string? LogoUrl { get; set; }

        [StringLength(50)]
        public string? EstimatedDeliveryTime { get; set; } // e.g., "2-3 Days"

        public decimal BaseCost { get; set; }

        // علاقة مع الأسعار التفصيلية للمناطق
        public virtual ICollection<TbShippingRate> ShippingRates { get; set; } = new HashSet<TbShippingRate>();
    }
}
