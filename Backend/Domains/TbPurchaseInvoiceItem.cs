using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // تفاصيل فواتير المشتريات (Purchase Invoice Item)
    public class TbPurchaseInvoiceItem : BaseEntity
    {
        [Required]
        public int PurchaseInvoiceId { get; set; }
        [ForeignKey(nameof(PurchaseInvoiceId))]
        public TbPurchaseInvoice PurchaseInvoice { get; set; }

        // ✅ العلاقة الصحيحة: يجب أن تكون مع ProductVariant لزيادة المخزون
        [Required]
        public int ProductVariantID { get; set; }
        [ForeignKey(nameof(ProductVariantID))]
        public TbProductVariant ProductVariant { get; set; }

        [Required(ErrorMessage = "الكمية مطلوبة.")]
        public int Quantity { get; set; }

        // سعر الشراء في هذه الفاتورة (Snapshot)
        [Required(ErrorMessage = "سعر الوحدة مطلوب."), Column(TypeName = "decimal(18,2)")]
        public decimal UnitPrice { get; set; }

        // إجمالي السعر للسطر الواحد
        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalPrice => Quantity * UnitPrice;
    }
}