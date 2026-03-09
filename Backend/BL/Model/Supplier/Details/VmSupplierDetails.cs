using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Supplier.Details
{
    public class VmSupplierDetails : VmAuditInfo
    {
        public int ID { get; set; }
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public bool IsActive { get; set; }
    }
}
