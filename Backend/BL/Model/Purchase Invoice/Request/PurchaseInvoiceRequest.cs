namespace BL.Model.Purchase_Invoice.Request
{
    public class PurchaseInvoiceRequest
    {

        public int Id { get; set; }
        public int SupplierId { get; set; }
        public string InvoiceNumber { get; set; }
        public DateTime PurchaseDate { get; set; }
        public decimal TotalAmount { get; set; }

        // قائمة الأصناف داخل الفاتورة
        public List<PurchaseInvoiceItemRequest> PurchaseInvoiceItems { get; set; }
    }
}
