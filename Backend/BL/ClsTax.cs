using BL.Data;
using BL.Model.Tax;
using BL.Model.Tax.Details;
using BL.Model.Tax.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface ITax
    {
        // البحث بالاسم والحالة
        Task<List<VmTaxTable>> GetAllAsync(string searchName = null, bool? isActive = null);
        Task<VmTaxDetails> GetByIdAsync(int id);
        Task<OperationResult<Tax>> SaveAsync(VmTaxRequest request, string userId);
        Task<OperationResult<Tax>> DeleteAsync(int id, string userId);
        decimal CalculateTaxAmount(decimal price, decimal percentage);
    }
    public class ClsTax : ITax
    {
        private readonly AppDbContext _Data;
        public ClsTax(AppDbContext data) => _Data = data;

        // --- 1. جلب البيانات للجدول مع البحث ---
        public async Task<List<VmTaxTable>> GetAllAsync(string searchName = null, bool? isActive = null)
        {
            var query = _Data.Taxes
                .Where(a => !a.IsDeleted)
                .AsNoTracking();

            // فلترة بالاسم
            if (!string.IsNullOrEmpty(searchName))
                query = query.Where(a => a.Name.Contains(searchName));

            // فلترة بالحالة
            if (isActive.HasValue)
                query = query.Where(a => a.IsActive == isActive.Value);

            return await query
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => new VmTaxTable
                {
                    Id = a.ID,
                    Name = a.Name,
                    Percentage = a.Percentage,
                    IsActive = a.IsActive,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        // --- 2. جلب التفاصيل الكاملة (Details + Audit) ---
        public async Task<VmTaxDetails> GetByIdAsync(int id)
        {
            return await _Data.Taxes
                .Where(a => a.ID == id && !a.IsDeleted)
                .Select(a => new VmTaxDetails
                {
                    Id = a.ID,
                    Name = a.Name,
                    Percentage = a.Percentage,
                    IsActive = a.IsActive,
                    // بيانات الـ Audit من VmAuditInfo
                    CreatedBy = a.CreatedByUser.FullName,
                    CreatedById = a.CreatedByUserId,
                    CreatedAt = a.CreatedAt,
                    LastModifiedBy = a.UpdatedByUser.FullName,
                    LastModifiedById = a.UpdatedByUserId,
                    LastModifiedAt = a.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }

        // --- 3. حفظ الضريبة (إضافة أو تعديل باستخدام Request VM) ---
        public async Task<OperationResult<Tax>> SaveAsync(VmTaxRequest request, string userId)
        {
            try
            {
                Tax model;
                string message;

                if (request.Id == 0)
                {
                    // إضافة جديد
                    model = new Tax
                    {
                        Name = request.Name,
                        Percentage = request.Percentage,
                        IsActive = request.IsActive,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId,
                        IsDeleted = false
                    };
                    await _Data.Taxes.AddAsync(model);
                    message = "تمت إضافة الضريبة بنجاح.";
                }
                else
                {
                    // تعديل موجود
                    model = await _Data.Taxes.FirstOrDefaultAsync(x => x.ID == request.Id && !x.IsDeleted);
                    if (model == null) return OperationResult<Tax>.Fail("الضريبة غير موجودة.");

                    model.Name = request.Name;
                    model.Percentage = request.Percentage;
                    model.IsActive = request.IsActive;
                    model.UpdatedAt = DateTimeHelper.NowInEgypt();
                    model.UpdatedByUserId = userId;
                    message = "تم تحديث الضريبة بنجاح.";
                }

                await _Data.SaveChangesAsync();
                return OperationResult<Tax>.Pass(model, message);
            }
            catch (Exception ex)
            {
                return OperationResult<Tax>.Fail($"خطأ: {ex.Message}");
            }
        }

        // --- 4. الحذف (Soft Delete) ---
        public async Task<OperationResult<Tax>> DeleteAsync(int id, string userId)
        {
            var data = await _Data.Taxes.FirstOrDefaultAsync(x => x.ID == id && !x.IsDeleted);
            if (data == null) return OperationResult<Tax>.Fail("الضريبة غير موجودة.");

            data.IsDeleted = true;
            data.UpdatedAt = DateTimeHelper.NowInEgypt(); // نستخدم التحديث لتسجيل وقت المسح
            data.UpdatedByUserId = userId;

            await _Data.SaveChangesAsync();
            return OperationResult<Tax>.Pass(data, "تم حذف الضريبة بنجاح.");
        }

        // --- 5. حساب مبلغ الضريبة ---
        public decimal CalculateTaxAmount(decimal price, decimal percentage)
        {
            if (price <= 0 || percentage <= 0) return 0;
            return price * (percentage / 100);
        }
    }
}
