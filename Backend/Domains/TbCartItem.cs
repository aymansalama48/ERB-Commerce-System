using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbCartItem : BaseEntity
    {
        [Required, StringLength(450)]
        public string CartID { get; set; }
        [ForeignKey(nameof(CartID))]
        public TbCart Cart { get; set; }

        // ✅ الربط بـ ProductVariant
        [Required]
        public int ProductVariantID { get; set; }
        [ForeignKey(nameof(ProductVariantID))]
        public TbProductVariant ProductVariant { get; set; }

        [Required(ErrorMessage = "الكمية مطلوبة."), Range(1, 1000, ErrorMessage = "يجب أن تكون الكمية بين 1 و 1000.")]
        public int Quantity { get; set; }
    }
}