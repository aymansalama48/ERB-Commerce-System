using System.ComponentModel.DataAnnotations;

namespace BL.Model.Shipping.Request
{
    public class VmShippingRateRequest
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "يجب اختيار منطقة الشحن")]
        public int ShippingZoneId { get; set; }

        [Required(ErrorMessage = "يجب اختيار وسيلة الشحن")]
        public int ShippingMethodId { get; set; }

        [Range(0, 10000, ErrorMessage = "سعر الشحن يجب أن يكون قيمة موجبة")]
        public decimal RateCost { get; set; }

        public decimal FreeThreshold { get; set; }
    }
}