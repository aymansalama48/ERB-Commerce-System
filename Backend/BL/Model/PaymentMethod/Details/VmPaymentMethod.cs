using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.PaymentMethod.Details
{
    public class VmPaymentMethod : VmAuditInfo
    {
        public int Id { get; set; }
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public string? IconPath { get; set; }
        public decimal AdditionalFees { get; set; }
        public string ProviderCode { get; set; }
        public bool IsActive { get; set; }
    }
}
