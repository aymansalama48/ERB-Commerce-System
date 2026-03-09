using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Product.Edit_Model
{
    public class EditProductCategory
    {
        [Required(ErrorMessage = "يجب اختيار الفئة الفرعية")]
        public int SubCategoryID { get; set; }
        [Required(ErrorMessage = "يجب اختيار العلامة التجارية")]
        public int BrandID { get; set; }
    }
}
