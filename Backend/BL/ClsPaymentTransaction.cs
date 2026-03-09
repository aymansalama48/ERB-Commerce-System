using BL.Data;
using BL.Model.PaymentTransaction;
using BL.Services;
using Domains;
using Domains.Enum;
using Microsoft.EntityFrameworkCore;

namespace BL
{
    public interface IPaymentTransaction
    {
        Task<PagedResult<VmPaymentTransaction>> GetAllAsync(string? search = null, PaymentStatus? status = null, bool? isCash = null, int pageNumber = 1, int pageSize = 10);
        Task<VmPaymentTransaction?> GetByIdAsync(int id);
        Task<OperationResult<bool>> RecordTransactionAsync(TbPaymentTransaction transaction, bool saveChanges = true);
        Task<List<TbPaymentTransaction>> GetOrderTransactionsAsync(int orderId);
    }

    public class ClsPaymentTransaction : IPaymentTransaction
    {
        private readonly AppDbContext _Data;
        public ClsPaymentTransaction(AppDbContext context) => _Data = context;
        public async Task<PagedResult<VmPaymentTransaction>> GetAllAsync(string? search = null, PaymentStatus? status = null, bool? isCash = null, int pageNumber = 1, int pageSize = 10)
        {
            var query = _Data.PaymentTransactions
                .AsNoTracking()
                .Select(t => new VmPaymentTransaction
                {
                    Id = t.ID,
                    InvoiceNumber = t.Order.InvoiceNumber,
                    CustomerName = t.Order.OrderUserFullName,
                    Amount = t.Amount,
                    PaymentMethod = t.Order.PaymentMethod.NameAr,
                    Currency = t.Currency,
                    GatewayTransactionId = t.GatewayTransactionId,
                    ProviderCode = t.Order.PaymentMethod.ProviderCode,
                    Status = t.Status,
                    CreatedAt = t.CreatedAt
                });

            // 1. فلترة الحالة
            if (status.HasValue)
                query = query.Where(t => t.Status == status.Value);

            // 2. فلترة النوع (كاش أو أونلاين)
            if (isCash.HasValue)
            {
                if (isCash.Value)
                    query = query.Where(t => t.ProviderCode == "CASH");
                else
                    query = query.Where(t => t.ProviderCode != "CASH");
            }

            // 3. البحث العام
            if (!string.IsNullOrEmpty(search))
            {
                search = search.Trim().ToLower();
                query = query.Where(t =>
                    t.InvoiceNumber.Contains(search) ||
                    t.CustomerName.ToLower().Contains(search)
                );
            }

            var totalCount = await query.CountAsync();
            var data = await query
                .OrderByDescending(t => t.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<VmPaymentTransaction> { Data = data, TotalCount = totalCount, PageNumber = pageNumber, PageSize = pageSize };
        }
        public async Task<VmPaymentTransaction?> GetByIdAsync(int id)
        {
            return await _Data.PaymentTransactions
                .AsNoTracking()
                .Where(t => t.ID == id)
                .Select(t => new VmPaymentTransaction
                {
                    Id = t.ID,
                    InvoiceNumber = t.Order.InvoiceNumber,
                    CustomerName = t.Order.OrderUserFullName,
                    Amount = t.Amount,
                    PaymentMethod = t.Order.PaymentMethod.NameAr,
                    Currency = t.Currency,
                    GatewayTransactionId = t.GatewayTransactionId,
                    ProviderCode = t.Order.PaymentMethod.ProviderCode,
                    Status = t.Status,
                    CreatedAt = t.CreatedAt,
                    // يمكنك إضافة حقول إضافية هنا تحتاجها في صفحة التفاصيل فقط
                    // مثل ملاحظات الطلب أو رقم الهاتف
                })
                .FirstOrDefaultAsync();
        }
        public async Task<OperationResult<bool>> RecordTransactionAsync(TbPaymentTransaction transaction, bool saveChanges = false)
        {
            // 1. إضافة السجل
            _Data.PaymentTransactions.Add(transaction);

            // 2. تحديث الطلب
            var order = await _Data.Orders.FirstOrDefaultAsync(o => o.ID == transaction.OrderID);
            if (order != null)
            {
                if (order.PaymentStatus == PaymentStatus.Paid)
                    return OperationResult<bool>.Fail("تم دفع هذا الطلب مسبقاً.");

                order.PaymentStatus = transaction.Status;
                if (transaction.Status == PaymentStatus.Paid)
                    order.TransactionId = transaction.GatewayTransactionId;
            }

            if (saveChanges)
            {
                await _Data.SaveChangesAsync();
            }

            return OperationResult<bool>.Pass(true, "تم تجهيز العملية بنجاح.");
        }

        public async Task<List<TbPaymentTransaction>> GetOrderTransactionsAsync(int orderId)
            => await _Data.PaymentTransactions
                          .Where(t => t.OrderID == orderId)
                          .OrderByDescending(t => t.CreatedAt)
                          .ToListAsync();
    }
}