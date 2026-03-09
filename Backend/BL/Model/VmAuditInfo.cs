using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model
{
    public class VmAuditInfo
    {
        public string CreatedBy { get; set; }
        public string CreatedById { get; set; }
        public DateTime? CreatedAt { get; set; }

        public string? LastModifiedBy { get; set; }
        public string? LastModifiedById { get; set; }
        public DateTime? LastModifiedAt { get; set; }
    }
}
