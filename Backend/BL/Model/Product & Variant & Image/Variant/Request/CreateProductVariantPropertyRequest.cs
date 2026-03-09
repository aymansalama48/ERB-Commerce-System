using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Variant.Request
{
    public class CreateProductVariantPropertyRequest
    {
        [Required(ErrorMessage = "اسم الخاصية مطلوب")]
        [StringLength(100)]
        public string Title { get; set; }

        [Required(ErrorMessage = "القيمة مطلوبة")]
        [StringLength(200)]
        public string Value { get; set; }
    }
}
