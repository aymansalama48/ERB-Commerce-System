using BL.Data;
using BL.Model.Supplier;
using BL.Model.Supplier.Details;
using BL.Model.Supplier.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BL
{
    public interface ISupplier
    {
        Task<VmSupplierDetails> GetByIdAsync(int id);
        Task<PagedResult<VmSupplierTable>> GetAllAsync(string? search = null, int pageNumber = 1, int pageSize = 10);
        Task<OperationResult<TbSupplier>> SaveAsync(VmSupplierRequest request, string userId);
        Task<OperationResult<TbSupplier>> DeleteAsync(int id, string userId);
    }

    public class ClsSupplier : ISupplier
    {
        private readonly AppDbContext _Data;
        public ClsSupplier(AppDbContext data) => _Data = data;

        // --- 1. جلب التفاصيل الكاملة ---
        public async Task<VmSupplierDetails> GetByIdAsync(int id)
        {
            return await _Data.Suppliers
                .Where(a => a.ID == id && !a.IsDeleted)
                .Select(s => new VmSupplierDetails
                {
                    ID = s.ID,
                    Name = s.Name,
                    Phone = s.Phone,
                    Email = s.Email,
                    Address = s.Address,
                    IsActive = s.IsActive,
                    // بيانات الـ Audit
                    CreatedAt = s.CreatedAt,
                    CreatedBy = s.CreatedByUser.FirstName,
                    CreatedById = s.CreatedByUserId,
                    LastModifiedAt = s.UpdatedAt,
                    LastModifiedBy = s.UpdatedByUser.FullName,
                    LastModifiedById = s.UpdatedByUserId
                }).FirstOrDefaultAsync();
        }

        // --- 2. جلب الجدول مع Pagination والبحث ---
        public async Task<PagedResult<VmSupplierTable>> GetAllAsync(string? search = null, int pageNumber = 1, int pageSize = 10)
        {
            var query = _Data.Suppliers.Where(s => !s.IsDeleted).AsNoTracking();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(s => s.Name.Contains(search) || s.Phone.Contains(search) || s.Email.Contains(search));
            }

            var totalCount = await query.CountAsync();

            var data = await query
                .OrderByDescending(s => s.ID)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(s => new VmSupplierTable
                {
                    ID = s.ID,
                    Name = s.Name,
                    Phone = s.Phone,
                    Address=s.Address,
                    Email = s.Email,
                    IsActive = s.IsActive,
                    
                }).ToListAsync();

            return new PagedResult<VmSupplierTable> { Data = data, TotalCount = totalCount, PageNumber = pageNumber, PageSize = pageSize };
        }

        // --- 3. الحفظ (Save) باستخدام الـ Request ViewModel ---
        public async Task<OperationResult<TbSupplier>> SaveAsync(VmSupplierRequest request, string userId)
        {
            try
            {
                TbSupplier model;
                string message;

                if (request.Id == 0)
                {
                    model = new TbSupplier
                    {
                        Name = request.Name,
                        Phone = request.Phone,
                        Email = request.Email,
                        Address = request.Address,
                        IsActive = request.IsActive,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId,
                        IsDeleted = false
                    };
                    await _Data.Suppliers.AddAsync(model);
                    message = "تمت إضافة المورد بنجاح.";
                }
                else
                {
                    model = await _Data.Suppliers.FirstOrDefaultAsync(a => a.ID == request.Id && !a.IsDeleted);
                    if (model == null) return OperationResult<TbSupplier>.Fail("المورد غير موجود.");

                    model.Name = request.Name;
                    model.Phone = request.Phone;
                    model.Email = request.Email;
                    model.Address = request.Address;
                    model.IsActive = request.IsActive;
                    model.UpdatedAt = DateTimeHelper.NowInEgypt();
                    model.UpdatedByUserId = userId;
                    message = "تم تحديث بيانات المورد بنجاح.";
                }

                await _Data.SaveChangesAsync();
                return OperationResult<TbSupplier>.Pass(model, message);
            }
            catch (Exception ex)
            {
                return OperationResult<TbSupplier>.Fail("حدث خطأ: " + ex.Message);
            }
        }

        // --- 4. الحذف المنطقي ---
        public async Task<OperationResult<TbSupplier>> DeleteAsync(int id, string userId)
        {
            var data = await _Data.Suppliers.FirstOrDefaultAsync(a => a.ID == id && !a.IsDeleted);
            if (data == null) return OperationResult<TbSupplier>.Fail("المورد غير موجود.");

            data.IsDeleted = true;
            data.UpdatedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId;

            await _Data.SaveChangesAsync();
            return OperationResult<TbSupplier>.Pass(data, "تم حذف المورد بنجاح.");
        }
    }
}