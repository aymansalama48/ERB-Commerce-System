using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Domains
{
    public class TbShippingRate : BaseEntity
    {
        public int ShippingZoneId { get; set; }
        [ForeignKey(nameof(ShippingZoneId))]
        public virtual TbShippingZone ShippingZone { get; set; }

        public int ShippingMethodId { get; set; }
        [ForeignKey(nameof(ShippingMethodId))]
        public virtual TbShippingMethod ShippingMethod { get; set; }

        public decimal RateCost { get; set; } // السعر الفعلي للمنطقة دي


        public decimal FreeShippingThreshold { get; set; } // حد الشحن المجاني (مثلاً لو اشترى بـ 2000 ج)
    }
}
