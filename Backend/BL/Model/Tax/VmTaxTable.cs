using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Tax
{
    public class VmTaxTable
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public decimal Percentage { get; set; }
        public bool IsActive { get; set; }
        public DateTime? CreatedAt { get; set; }
    }
}
