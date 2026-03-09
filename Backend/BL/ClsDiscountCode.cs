using BL.Data;
using BL.Model.DiscountCode;
using BL.Model.DiscountCode.Details;
using BL.Model.DiscountCode.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface IDiscountCode
    {
        Task<VmDiscountCode> GetByIdAsync(int id);

          Task<PagedResult<VmDiscountCodeTable>> GetAllAsync(
            string? search = null,
            bool? isActive = null,
            string? expiryStatus = null,   // فلتر الصلاحية: الكل، ساري، منتهي التاريخ
            string? usageCapacity = null,  // فلتر سعة الكود: الكل، متاح حالياً، نفدت الكمية
            bool? isSingleUse = null,
            decimal? minDisc = null,
            decimal? maxDisc = null,
            int pageNumber = 1,
            int pageSize = 10);
        Task<object> GetStatsAsync();
        Task<OperationResult<TbDiscountCode>> SaveAsync(VmDiscountCodeRequest model, string userId);
        Task<OperationResult<TbDiscountCode>> DeleteAsync(int id, string userId);
    }

    public class ClsDiscountCode : IDiscountCode
    {
        private readonly AppDbContext _Data;
        public ClsDiscountCode(AppDbContext data)
        {
            _Data = data;
        }

        public async Task<VmDiscountCode> GetByIdAsync(int id)
        {
            return await _Data.DiscountCodes
                .Where(d => d.ID == id)
                .Select(d => new VmDiscountCode
                {
                    Id = d.ID,
                    Code = d.Code,
                    DiscountPercentage = d.DiscountPercentage,
                    ExpiryDate = d.ExpiryDate,
                    UsageLimit = d.UsageLimit,
                    IsActive = d.IsActive,
                    UseOncePerCustomer = d.IsUsedOncePerUser,

                    // خرائط حقول الـ Audit
                    CreatedBy = d.CreatedByUser.FullName,
                    CreatedById = d.CreatedByUserId,
                    CreatedAt = d.CreatedAt,
                    LastModifiedBy = d.UpdatedByUser.FullName,
                    LastModifiedById = d.UpdatedByUserId,
                    LastModifiedAt = d.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }
        public async Task<PagedResult<VmDiscountCodeTable>> GetAllAsync(
            string? search = null,
            bool? isActive = null,
            string? expiryStatus = null,   // فلتر الصلاحية: الكل، ساري، منتهي التاريخ
            string? usageCapacity = null,  // فلتر سعة الكود: الكل، متاح حالياً، نفدت الكمية
            bool? isSingleUse = null,
            decimal? minDisc = null,
            decimal? maxDisc = null,
            int pageNumber = 1,
            int pageSize = 10)
        {
            var today = DateTimeHelper.NowInEgypt();

            // 1. الاستعلام الأساسي واستبعاد المحذوف
            var query = _Data.DiscountCodes
                .AsNoTracking()
                .Where(d => !d.IsDeleted)
                .AsQueryable();

            // 2. تطبيق الفلاتر

            // أ- البحث بالكود
            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(d => d.Code.Contains(search));

            // ب- الحالة اليدوية (نشط / متوقف)
            if (isActive.HasValue)
                query = query.Where(d => d.IsActive == isActive.Value);

            // ج- نوع الاستخدام (لمرة واحدة أم متعدد)
            if (isSingleUse.HasValue)
                query = query.Where(d => d.IsUsedOncePerUser == isSingleUse.Value);

            // د- فلتر مدى نسبة الخصم (10 - 100)
            if (minDisc.HasValue)
                query = query.Where(d => d.DiscountPercentage >= minDisc.Value);

            if (maxDisc.HasValue)
                query = query.Where(d => d.DiscountPercentage <= maxDisc.Value);

            // هـ- فلتر الصلاحية التاريخية (Expiry Status)
            if (expiryStatus == "active")
            {
                query = query.Where(d => d.ExpiryDate >= today);
            }
            else if (expiryStatus == "expired")
            {
                query = query.Where(d => d.ExpiryDate < today);
            }

            // و- فلتر سعة الكود (Usage Capacity)
            if (usageCapacity == "available")
            {
                query = query.Where(d => d.UsageLimit == null || d.CurrentUsageCount < d.UsageLimit);
            }
            else if (usageCapacity == "exhausted")
            {
                query = query.Where(d => d.UsageLimit != null && d.CurrentUsageCount >= d.UsageLimit);
            }
            // 3. حساب الإجمالي للمرشحات الحالية
            var totalCount = await query.CountAsync();

            // 4. جلب البيانات وتحويلها لـ ViewModel
            var data = await query
                .OrderByDescending(d => d.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(d => new VmDiscountCodeTable
                {
                    ID = d.ID,
                    Code = d.Code,
                    DiscountPercentage = d.DiscountPercentage,
                    ExpiryDate = d.ExpiryDate,
                    UsageLimit = d.UsageLimit,
                    CurrentUsageCount = d.CurrentUsageCount,
                    IsUsedOncePerUser = d.IsUsedOncePerUser,
                    IsActive = d.IsActive
                })
                .ToListAsync();

            // 5. إرجاع النتيجة
            return new PagedResult<VmDiscountCodeTable>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }
        public async Task<object> GetStatsAsync()
        {
            var query = _Data.DiscountCodes.AsNoTracking().AsQueryable();

            return new
            {
                total = await query.CountAsync(),
                active = await query.CountAsync(d => d.IsActive),
                expired = await query.CountAsync(d => d.ExpiryDate < DateTimeHelper.NowInEgypt())
            };
        }

        public async Task<OperationResult<TbDiscountCode>> SaveAsync(VmDiscountCodeRequest request, string userId)
        {
            try
            {
                TbDiscountCode model;
                string message;

                if (request.Id == 0)
                {
                    // --- 🆕 إضافة كود جديد ---
                    model = new TbDiscountCode
                    {
                        Code = request.Code,
                        DiscountPercentage = request.DiscountPercentage,
                        ExpiryDate = request.ExpiryDate,
                        UsageLimit = request.UsageLimit,
                        IsUsedOncePerUser = request.IsUsedOncePerUser,
                        IsActive = request.IsActive,
                        
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId,
                        IsDeleted = false
                    };

                    await _Data.DiscountCodes.AddAsync(model);
                    message = "تم إضافة كود الخصم بنجاح";
                }
                else
                {
                    // --- 🔄 تحديث كود موجود ---
                    model = await _Data.DiscountCodes.FirstOrDefaultAsync(d => d.ID == request.Id && !d.IsDeleted);

                    if (model == null)
                        return OperationResult<TbDiscountCode>.Fail("الكود غير موجود أو تم حذفه");

                    // تحديث البيانات من الـ Request
                    model.Code = request.Code;
                    model.DiscountPercentage = request.DiscountPercentage;
                    model.ExpiryDate = request.ExpiryDate;
                    model.UsageLimit = request.UsageLimit;
                    model.IsUsedOncePerUser = request.IsUsedOncePerUser;
                    model.IsActive = request.IsActive;

                    // Audit Fields (تعديل)
                    model.UpdatedAt = DateTimeHelper.NowInEgypt();
                    model.UpdatedByUserId = userId;

                    message = "تم تحديث بيانات الكود بنجاح";
                }

                await _Data.SaveChangesAsync();
                return OperationResult<TbDiscountCode>.Pass(model, message);
            }
            catch (Exception ex)
            {
                return OperationResult<TbDiscountCode>.Fail($"خطأ في الحفظ: {ex.Message}");
            }
        }
        public async Task<OperationResult<TbDiscountCode>> DeleteAsync(int id, string userId)
        {
            var data = await _Data.DiscountCodes.FindAsync(id);
            if (data == null)
            {
                return OperationResult<TbDiscountCode>.Fail("الكود غير موجود.");
            }

            // --- 🗑️ Soft Delete ---
            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId; // تسجيل من قام بالحذف

            await _Data.SaveChangesAsync();
            return OperationResult<TbDiscountCode>.Pass(data, "تم حذف الكود بنجاح.");
        }
    }
}
