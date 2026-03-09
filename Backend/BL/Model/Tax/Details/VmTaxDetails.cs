using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Tax.Details
{
    public class VmTaxDetails:VmAuditInfo
    {

        public int Id { get; set; }
        public string Name { get; set; }
        public decimal Percentage { get; set; }
        public bool IsActive { get; set; }
    }
}
