using System.ComponentModel.DataAnnotations;

namespace BL.Model.Product___Variant___Image.Product.Edit_Model
{
    public class EditBasicInfoProduct
    {
        [Required(ErrorMessage = "اسم المنتج بالعربية مطلوب")]
        [StringLength(150, MinimumLength = 3)]
        public string NameAR { get; set; }

        [Required(ErrorMessage = "اسم المنتج بالإنجليزية مطلوب")]
        [StringLength(150, MinimumLength = 3)]
        public string NameEN { get; set; }

        [StringLength(1000)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;

        // الحقل الجديد لاستقبال معرف الضريبة عند تعديل البيانات الأساسية
        [Range(0, int.MaxValue)]
        public int? TaxID { get; set; }
    }
}