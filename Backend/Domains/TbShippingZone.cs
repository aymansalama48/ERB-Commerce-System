using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domains
{
    public class TbShippingZone : BaseEntity
    {
        [Required]
        [StringLength(100)]
        public string ZoneName { get; set; } // Cairo, Delta, International

        public string? Description { get; set; }

        // علاقة مع الأسعار
        public virtual ICollection<TbShippingRate> ShippingRates { get; set; } = new HashSet<TbShippingRate>();

        // لو حبيت تربط العناوين بمناطق شحن معينة لاحقاً
        public virtual ICollection<TbAddress> Addresses { get; set; } = new HashSet<TbAddress>();
    }
}
