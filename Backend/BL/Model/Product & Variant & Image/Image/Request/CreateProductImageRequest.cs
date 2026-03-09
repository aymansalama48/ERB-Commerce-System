using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Image.Request
{
    public class CreateProductImageRequest
    {
        [Required(ErrorMessage = "ملف الصورة مطلوب")]
        public IFormFile File { get; set; }

        public bool IsMain { get; set; } = false;
    }
}
