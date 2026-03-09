using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.Shipping.Request
{
    public class VmShippingMethodRequest
    {
        public int Id { get; set; } // بيكون 0 في حالة الإضافة، وله قيمة في حالة التعديل

        [Required(ErrorMessage = "اسم الشركة مطلوب")]
        [StringLength(100, ErrorMessage = "الاسم طويل جداً")]
        public string Name { get; set; } = string.Empty;

        public string? LogoUrl { get; set; }

        [Required(ErrorMessage = "وقت التوصيل مطلوب")]
        public string DeliveryTime { get; set; } = string.Empty;

        [Range(0, 10000, ErrorMessage = "التكلفة يجب أن تكون قيمة موجبة")]
        public decimal BaseCost { get; set; }

        public bool IsActive { get; set; }
    }
}
