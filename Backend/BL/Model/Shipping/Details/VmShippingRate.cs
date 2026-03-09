using BL.Model;

public class VmShippingRate: VmAuditInfo
{
    public int Id { get; set; }
    public int ShippingZoneId { get; set; }
    public string ZoneName { get; set; } = string.Empty;
    public int ShippingMethodId { get; set; }
    public string MethodName { get; set; } = string.Empty;
    public decimal RateCost { get; set; }
    public decimal? FreeThreshold { get; set; }


}