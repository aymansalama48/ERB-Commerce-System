using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.HomeDashboard
{
    public class VmRecentOrder
    {
        public int Id { get; set; }
        public string OrderNumber { get; set; }
        public string CustomerName { get; set; }
        public DateTime? CreatedAt { get; set; }
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; }
    }
}
