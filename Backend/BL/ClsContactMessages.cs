using BL.Data;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface IContactService
    {
        Task<OperationResult<bool>> SaveMessageAsync(TbContactMessage message);

        Task<PagedResult<TbContactMessage>> GetAllMessagesAsync(
            string? searchTerm,
            bool? isRead,
            DateTime? dateFrom,
            DateTime? dateTo,
            int pageNumber = 1,
            int pageSize = 10);
        Task<OperationResult<bool>> ReplyToMessageAsync(int messageId, string replyBody);
        Task<object> GetContactStatsAsync();
    }
    public class ClsContactMessages : IContactService
    {
        private readonly AppDbContext _Data;
        private readonly IEmailService _emailService;

        public ClsContactMessages(AppDbContext context, IEmailService emailService)
        {
            _Data = context;
            _emailService = emailService;
        }

        // 1️⃣ حفظ رسالة العميل (استقبال)
        public async Task<OperationResult<bool>> SaveMessageAsync(TbContactMessage message)
        {
            message.CreatedAt = DateTimeHelper.NowInEgypt();
            message.IsRead = false;

            await _Data.ContactMessages.AddAsync(message);
            var result = await _Data.SaveChangesAsync() > 0;

            if (result)
                return OperationResult<bool>.Pass(true, "تم استلام رسالتك بنجاح، فريقنا سيتواصل معك قريباً.");

            return OperationResult<bool>.Fail("عذراً، حدث خطأ أثناء محاولة حفظ الرسالة.");
        }

        // 2️⃣ جلب كل الرسائل (للأدمن)
        public async Task<PagedResult<TbContactMessage>> GetAllMessagesAsync(
            string? searchTerm,
            bool? isRead,
            DateTime? dateFrom,
            DateTime? dateTo,
            int pageNumber = 1,
            int pageSize = 10)
        {
            var query = _Data.ContactMessages.AsNoTracking().AsQueryable();

            // --- نفس الفلاتر اللي إنت عاملها ---
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(m => m.Name.Contains(searchTerm)
                                      || m.Email.Contains(searchTerm)
                                      || m.Subject.Contains(searchTerm));
            }

            if (isRead.HasValue)
            {
                query = query.Where(m => m.IsRead == isRead.Value);
            }

            if (dateFrom.HasValue)
            {
                query = query.Where(m => m.CreatedAt >= dateFrom.Value);
            }

            if (dateTo.HasValue)
            {
                var endDate = dateTo.Value.AddDays(1);
                query = query.Where(m => m.CreatedAt < endDate);
            }

            // --- الجزء الجديد الخاص بالـ Pagination ---

            // 1. حساب إجمالي العناصر المفلترة (قبل التقسيم لصفحات)
            var totalCount = await query.CountAsync();

            // 2. جلب بيانات الصفحة الحالية فقط
            var data = await query
                .OrderByDescending(m => m.CreatedAt)
                .Skip((pageNumber - 1) * pageSize) // تخطي الصفحات السابقة
                .Take(pageSize)                   // أخذ حجم الصفحة المطلوبة فقط
                .ToListAsync();

            // 3. تغليف النتيجة في كلاس PagedResult
            return new PagedResult<TbContactMessage>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }        // 3️⃣ الرد على الرسالة (إرسال إيميل بالقالب الجديد)
        public async Task<OperationResult<bool>> ReplyToMessageAsync(int messageId, string replyBody)
        {
            // جلب الرسالة من الداتابيز
            var message = await _Data.ContactMessages.FirstOrDefaultAsync(x => x.Id == messageId);

            if (message == null)
                return OperationResult<bool>.Fail("الرسالة المطلوبة غير موجودة في النظام.");

            // ✅ استخدام الميثود الجديدة اللي إنت عملتها في الـ EmailService
            // بتبعت (الإيميل، اسم المرسل، العنوان، نص الرد)
            await _emailService.SendGeneralNotificationAsync(
                message.Email,
                message.Name,
                $"الرد على استفسارك : {message.Subject}",
                replyBody
            );

            // تحديث حالة الرسالة في الداتابيز عشان الأدمن يعرف إنها "اترد عليها"
            message.IsRead = true;
            message.AdminNotes = replyBody;

            _Data.ContactMessages.Update(message);
            var result = await _Data.SaveChangesAsync() > 0;

            if (result)
                return OperationResult<bool>.Pass(true, "تم إرسال الرد للعميل وتحديث حالة الرسالة بنجاح.");

            return OperationResult<bool>.Fail("تم إرسال الإيميل، لكن فشل تحديث حالة الرسالة في قاعدة البيانات.");
        }
        public async Task<object> GetContactStatsAsync()
        {
            var stats = await _Data.ContactMessages
                .GroupBy(m => 1) // تجميع وهمي لحساب كل القيم في استعلام واحد (أسرع للـ Performance)
                .Select(g => new
                {
                    TotalMessages = g.Count(),
                    PendingMessages = g.Count(m => !m.IsRead),
                    RepliedMessages = g.Count(m => m.IsRead)
                })
                .FirstOrDefaultAsync();

            // في حالة كانت الداتابيز فاضية تماماً، بنرجع أصفار بدل Null
            return stats ?? new { TotalMessages = 0, PendingMessages = 0, RepliedMessages = 0 };
        }
    }
}
