using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace Domains
{
    public class TbProductImage : BaseEntity
    {
        // الصورة مرتبطة بالـ Variant وليس بالمنتج الأساسي
        [Required]
        public int ProductVariantID { get; set; }
        [ForeignKey(nameof(ProductVariantID))]
        public TbProductVariant ProductVariant { get; set; }

        [Required(ErrorMessage = "رابط الصورة مطلوب."), StringLength(500)]
        public string ImageUrl { get; set; }

        // هل هذه الصورة الرئيسية للفاريانت
        public bool IsMain { get; set; } = false;
    }
}
