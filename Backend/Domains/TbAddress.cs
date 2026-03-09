using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Domains
{
    // =================================================================
    // 🏠 العناوين (Address)
    // =================================================================
    public class TbAddress : BaseEntity
    {
        [Required]
        public string UserID { get; set; }
        [ForeignKey(nameof(UserID))]
        public AppUser User { get; set; }

        [Required(ErrorMessage = "العنوان التفصيلي مطلوب."), StringLength(300)]
        public string AddressLine { get; set; }

        [StringLength(100)]
        public string? City { get; set; }

        [StringLength(100)]
        public string? Region { get; set; }

        [StringLength(20)]
        public string? PostalCode { get; set; }

        public bool IsDefault { get; set; } = false;
        // 👇 العلاقة الجديدة
        public int? ShippingZoneId { get; set; }

        [ForeignKey(nameof(ShippingZoneId))]
        public TbShippingZone ShippingZone { get; set; }
    }
}
