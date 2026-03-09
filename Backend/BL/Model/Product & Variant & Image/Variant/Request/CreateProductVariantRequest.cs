using BL.Model.Product___Variant___Image.Image.Request;
using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Variant.Request
{
    public class CreateProductVariantRequest
    {
        [Required(ErrorMessage = "SKU مطلوب")]
        [StringLength(50)]
        public string SKU { get; set; }

        [StringLength(50)]
        public string? Color { get; set; }

        [Required]
        [Range(0, double.MaxValue, ErrorMessage = "سعر الشراء يجب أن يكون رقم موجب")]
        public decimal PurchasePrice { get; set; }

        [Required]
        [Range(0, double.MaxValue, ErrorMessage = "سعر البيع يجب أن يكون رقم موجب")]
        public decimal Price { get; set; }

        [Range(0, double.MaxValue)]
        public decimal? DiscountPrice { get; set; }

        [Range(0, 100, ErrorMessage = "نسبة الخصم يجب أن تكون بين 0 و 100")]
        public decimal? DiscountPercent { get; set; }

        [Required]
        [Range(0, int.MaxValue, ErrorMessage = "الكمية يجب أن تكون 0 أو أكثر")]
        public int Stock { get; set; }

        public List<CreateProductVariantPropertyRequest> Properties { get; set; } = new();

        [Required(ErrorMessage = "يجب إضافة صورة واحدة على الأقل للمتغير")]
        [MinLength(1, ErrorMessage = "يجب إضافة صورة واحدة على الأقل للمتغير")]
        public List<CreateProductImageRequest> Images { get; set; } = new();
    }
}
