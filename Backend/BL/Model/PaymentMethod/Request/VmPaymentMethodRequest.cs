using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.PaymentMethod.Request
{
    public class VmPaymentMethodRequest
    {
        public int? Id { get; set; }

        [Required(ErrorMessage = "الاسم العربي مطلوب"), StringLength(100)]
        public string NameAr { get; set; }

        [Required(ErrorMessage = "English Name is required"), StringLength(100)]
        public string NameEn { get; set; }

        // لاستقبال ملف الصورة من الفرونت إند
        public IFormFile? ImageFile { get; set; }

        public decimal AdditionalFees { get; set; }

        [Required(ErrorMessage = "كود المزود مطلوب"), StringLength(50)]
        public string ProviderCode { get; set; }
    }
}
