using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.Shipping.Request
{
    public class VmShippingZoneRequest
    {
        public int Id { get; set; } // 0 في حالة الإضافة، وله قيمة في حالة التعديل

        [Required(ErrorMessage = "اسم منطقة الشحن مطلوب")]
        [StringLength(100, ErrorMessage = "اسم المنطقة لا يجب أن يتجاوز 100 حرف")]
        [Display(Name = "اسم المنطقة")]
        public string ZoneName { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "الوصف لا يجب أن يتجاوز 500 حرف")]
        [Display(Name = "وصف المنطقة")]
        public string? Description { get; set; }

        [Display(Name = "حالة التفعيل")]
        public bool IsActive { get; set; }
    }
}
