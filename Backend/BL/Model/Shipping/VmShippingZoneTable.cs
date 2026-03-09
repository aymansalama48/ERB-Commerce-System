namespace BL.Model.Shipping
{
    public class VmShippingZoneTable
    {
        public int Id { get; set; }

        public string ZoneName { get; set; } = string.Empty;

        // إضافة الوصف هنا اختيارية، بس يفضل يكون موجود لو حابب تظهر "نبذة" في الجدول
        public string? Description { get; set; }

        public bool IsActive { get; set; }

        // عدد العناوين المربوطة بالمنطقة (مهم لليوزر عشان يعرف أهمية المنطقة دي)
        public int ConnectedAddresses { get; set; }

        // (إضافة من عندي) عدد خطط الأسعار المربوطة بالمنطقة
        public int ConnectedRatesCount { get; set; }
    }
}