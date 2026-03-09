using BL.Data;
using BL.Model.Management.Payment;
using Domains.Enum;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface IPaymentHub
    {
        Task<VmPaymentHubStats> GetPaymentStatsAsync();
    }
public class ClsPaymentHub : IPaymentHub
    {
        private readonly AppDbContext _context; // استبدله باسم الـ Context عندك

        public ClsPaymentHub(AppDbContext context)
        {
            _context = context;
        }

        public async Task<VmPaymentHubStats> GetPaymentStatsAsync()
        {
            // استعلام واحد يجمع كل الحالات في خطوة واحدة على مستوى السيرفر
            var stats = await _context.Orders
                .AsNoTracking()
                .GroupBy(o => 1) // تجميع الكل في مجموعة واحدة لإجراء الحسابات
                .Select(g => new VmPaymentHubStats
                {
                    // 1. إجمالي ما تم تحصيله (كاش وأونلاين Paid)
                    TotalCollected = g.Where(o => o.PaymentStatus == PaymentStatus.Paid)
                                      .Sum(o => o.TotalAmount),

                    // 2. أونلاين تم تحصيله (ليس كاش و Paid)
                    OnlinePaid = g.Where(o => o.PaymentMethod.ProviderCode != "CASH" && o.PaymentStatus == PaymentStatus.Paid)
                                  .Sum(o => o.TotalAmount),

                    // 3. كاش تم تحصيله (كاش و Paid)
                    CashPaid = g.Where(o => o.PaymentMethod.ProviderCode == "CASH" && o.PaymentStatus == PaymentStatus.Paid)
                                .Sum(o => o.TotalAmount),

                    // 4. أونلاين معلق (ليس كاش و Unpaid)
                    OnlinePending = g.Where(o => o.PaymentMethod.ProviderCode != "CASH" && o.PaymentStatus == PaymentStatus.Unpaid)
                                     .Sum(o => o.TotalAmount),

                    // 5. كاش معلق (كاش و Unpaid)
                    CashPending = g.Where(o => o.PaymentMethod.ProviderCode == "CASH" && o.PaymentStatus == PaymentStatus.Unpaid)
                                   .Sum(o => o.TotalAmount)
                })
                .FirstOrDefaultAsync(); // هنا بنرجع كائن واحد فقط

            return stats ?? new VmPaymentHubStats(); // حماية في حالة عدم وجود طلبات
        }
    }
}
