using Domains;
using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BL.Model.Brand.Request
{
    public class BrandFormRequest
    {
        public int? Id { get; set; }

        [Required(ErrorMessage = "الاسم مطلوب")]
        public string Name { get; set; }

        public string? Description { get; set; }

        public bool IsActive { get; set; }

        // دمج الصورة هنا
        public IFormFile? Logo { get; set; }

        public List<int> SubCategoryIds { get; set; } = new List<int>();
    }
}
