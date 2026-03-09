namespace BL.Model.Shipping.Details
{
    public class VmShippingZone: VmAuditInfo
    {
        public int Id { get; set; }
        public string ZoneName { get; set; } = string.Empty;
        public string? Description { get; set; } // ضفنا الوصف هنا عشان يظهر في التفاصيل
        public bool IsActive { get; set; }
        public int ConnectedAddresses { get; set; }
        public int ConnectedRates { get; set; } // معلومة إضافية مفيدة: كام سعر مربوط بالمنطقة دي؟

       
    }
}