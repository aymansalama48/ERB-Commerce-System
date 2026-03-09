using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // جدول فواتير المشتريات (Purchase Invoice)
    public class TbPurchaseInvoice : BaseEntity
    {
        [Required(ErrorMessage = "المورد مطلوب.")]
        public int SupplierId { get; set; }
        [ForeignKey(nameof(SupplierId))]
        public TbSupplier Supplier { get; set; }

        [Required(ErrorMessage = "رقم الفاتورة مطلوب."), StringLength(50)]
        public string InvoiceNumber { get; set; }

        [Required(ErrorMessage = "تاريخ الشراء مطلوب.")]
        public DateTime PurchaseDate { get; set; }

        [Required, Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        public ICollection<TbPurchaseInvoiceItem> PurchaseInvoiceItems { get; set; } = new List<TbPurchaseInvoiceItem>();
    }
}
