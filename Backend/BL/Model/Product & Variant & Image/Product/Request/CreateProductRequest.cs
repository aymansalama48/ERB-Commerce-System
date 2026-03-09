using BL.Model.Product___Variant___Image.Variant.Request;
using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Product.Request
{
    public class CreateProductRequest
    {
        
        [Required(ErrorMessage = "اسم المنتج بالعربية مطلوب")]
        [StringLength(150, MinimumLength = 3)]
        public string NameAR { get; set; }

        [Required(ErrorMessage = "اسم المنتج بالإنجليزية مطلوب")]
        [StringLength(150, MinimumLength = 3)]
        public string NameEN { get; set; }

        [StringLength(1000)]
        public string? Description { get; set; }

        [Required(ErrorMessage = "الفئة الفرعية مطلوبة")]
        [Range(1, int.MaxValue)]
        public int SubCategoryID { get; set; }

        [Range(1, int.MaxValue)]
        public int? BrandID { get; set; }

        // الحقل الجديد لاستقبال معرف الضريبة
        [Range(0, int.MaxValue)]
        public int? TaxID { get; set; }

        [Required(ErrorMessage = "الصورة الرئيسية مطلوبة")]
        public IFormFile MainImage { get; set; }

        public bool IsActive { get; set; } = true;

        [Required(ErrorMessage = "يجب إضافة متغير واحد على الأقل")]
        [MinLength(1, ErrorMessage = "يجب إضافة متغير واحد على الأقل")]
        public List<CreateProductVariantRequest> Variants { get; set; } = new();
    }
}