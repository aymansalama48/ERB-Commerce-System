using BL.Model.Product___Variant___Image.Image.Request;
using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Product.Edit_Model
{
    public class EditProductVariant
    {
        public int Id { get; set; }
        [Required(ErrorMessage = "كود المنتج (SKU) مطلوب")]
        public string Sku { get; set; }
        [Required(ErrorMessage = "اللون أو المسمى مطلوب")]
        public string Color { get; set; }
        public decimal Price { get; set; }
        public decimal? DiscountPercent { get; set; }
        // قائمة الخصائص
        public List<EditVariantProperty>? Properties { get; set; } = new List<EditVariantProperty>();
        // قائمة الصور الجديدة (باستخدام الكلاس الفرعي)
        public List<CreateProductImageRequest>? Images { get; set; }
    }
}

