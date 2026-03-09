using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.Shipping
{
    public class VmShippingRateRow
    {
        public int Id { get; set; }
        public string MethodName { get; set; } // اسم الشركة
        public string ZoneName { get; set; }   // المنطقة الجغرافية
        public decimal Rate { get; set; }      // التكلفة
    }
}
