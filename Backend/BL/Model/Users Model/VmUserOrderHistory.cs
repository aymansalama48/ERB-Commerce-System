using Domains.Enum;

namespace BL.Model.Users_Model
{
    public class VmUserOrderHistory
    {
        public int OrderId { get; set; }
        public string OrderNumber { get; set; }
        public DateTime? CreatedAt { get; set; }
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; }
    }
}
