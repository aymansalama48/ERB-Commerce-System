using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Order
{
    public class VmOrderHistoryDetail
    {
        public OrderStatus Status { get; set; }
        public string ActionByUserName { get; set; }
        public DateTime ActionDate { get; set; }
        public string Note { get; set; }
    }
}
