using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbProductVariantProperty : BaseEntity
    {
        [Required, StringLength(100)]
        public string Title { get; set; }   // العنوان

        [StringLength(200)]
        public string? Value { get; set; }  // الوصف / القيمة

        // FK للفاريانت اللي هيخصه
        [Required]
        public int ProductVariantID { get; set; }
        [ForeignKey(nameof(ProductVariantID))]
        public TbProductVariant ProductVariant { get; set; }
    }
}
