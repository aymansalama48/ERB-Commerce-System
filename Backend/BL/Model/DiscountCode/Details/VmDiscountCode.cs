using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.DiscountCode.Details
{
    public class VmDiscountCode: VmAuditInfo
    {
        public int Id { get; set; }
        public string Code { get; set; }
        public decimal DiscountPercentage { get; set; }
        public DateTime ExpiryDate { get; set; }
        public int? UsageLimit { get; set; }
        public bool IsActive { get; set; }
        public bool UseOncePerCustomer { get; set; }

      
    }
}
