using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Order
{
    public class VmOrderItemDetail
    {
        public string ProductName { get; set; }
        public string VariantColor { get; set; }
        public string ImageUrl { get; set; }
        public int Quantity { get; set; }

        // السعر الأصلي (للعرض فقط)
        public decimal UnitPrice { get; set; }

        // السعر النهائي للقطعة الواحدة (الجاية من FinalPrice في الداتابيز)
        public decimal FinalPricePerUnit { get; set; }

        // إجمالي السطر = السعر النهائي الجاهز * الكمية
        public decimal ItemSubTotal => FinalPricePerUnit * Quantity;

        // اختياري: لو حابب الفرونت يعرض "قيمة" الخصم والضريبة اللي حصلت للمنتج
        public decimal ProductDiscountAmount { get; set; }
        public decimal TaxAmount { get; set; }
    }
}
