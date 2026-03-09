using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.Tax.Request
{
    public class VmTaxRequest
    {
        public int Id { get; set; } // 0 للإضافة
        [Required(ErrorMessage = "اسم الضريبة مطلوب")]
        public string Name { get; set; }
        [Range(0, 100, ErrorMessage = "النسبة يجب أن تكون بين 0 و 100")]
        public decimal Percentage { get; set; }
        public bool IsActive { get; set; }
    }
}
