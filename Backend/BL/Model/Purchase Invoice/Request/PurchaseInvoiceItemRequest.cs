namespace BL.Model.Purchase_Invoice.Request
{
    public class PurchaseInvoiceItemRequest
    {
        public int ProductVariantID { get; set; } // الربط بيكون مع الـ Variant مش المنتج الأساسي
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
    }
}
