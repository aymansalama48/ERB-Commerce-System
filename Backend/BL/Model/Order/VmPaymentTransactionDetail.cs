using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Order
{
    public class VmPaymentTransactionDetail
    {
        public decimal Amount { get; set; }
        public PaymentStatus Status { get; set; }
        public DateTime? CreatedAt { get; set; }
        public string GatewayTransactionId { get; set; }
    }
}
