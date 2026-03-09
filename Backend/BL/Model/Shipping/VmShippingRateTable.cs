namespace BL.Model.Shipping
{
    public class VmShippingRateTable
    {
        public int Id { get; set; }
        public string ZoneName { get; set; } = string.Empty;
        public string MethodName { get; set; } = string.Empty;
        public decimal? FreeThreshold { get; set; }

        public decimal BaseCost { get; set; }    // التكلفة الأساسية للشركة
        public decimal RateCost { get; set; }    // تكلفة المنطقة (الإضافية)
        public decimal TotalCost => BaseCost + RateCost;  // المجموع (Base + Rate)
        // إضافات مفيدة للفرونت إند
        public int ShippingZoneId { get; set; }
        public int ShippingMethodId { get; set; }
    }
}