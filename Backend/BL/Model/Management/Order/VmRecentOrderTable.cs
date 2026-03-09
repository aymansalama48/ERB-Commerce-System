using Domains.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Order
{
    public class VmRecentOrderTable
    {
        public int Id { get; set; }

        public string InvoiceNumber { get; set; } = string.Empty;

        public string CustomerName { get; set; } = string.Empty;

        public OrderStatus Status { get; set; }

        public DateTime? CreatedAt { get; set; }

        public decimal TotalAmount { get; set; }

    }
}
