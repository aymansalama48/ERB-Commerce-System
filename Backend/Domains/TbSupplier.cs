using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domains
{
    // جدول الموردين (Supplier)
    public class TbSupplier : BaseEntity
    {
        [Required(ErrorMessage = "اسم المورد مطلوب"), StringLength(100)]
        public string Name { get; set; }

        [StringLength(15)]
        public string? Phone { get; set; }

        [StringLength(150), EmailAddress(ErrorMessage = "صيغة البريد الإلكتروني غير صحيحة.")]
        public string? Email { get; set; }

        [StringLength(200)]
        public string? Address { get; set; }

        public ICollection<TbPurchaseInvoice> PurchaseInvoices { get; set; } = new List<TbPurchaseInvoice>();
    }


}
