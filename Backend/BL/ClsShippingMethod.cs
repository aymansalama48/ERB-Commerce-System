using BL.Data;
using BL.Model.Shipping;
using BL.Model.Shipping.Details;
using BL.Model.Shipping.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface IShippingMethod
    {
        Task<List<VmShippingMethodTable>> GetAllAsync(string? search = null);
        Task<VmShippingMethod> GetByIdAsync(int id); // تعديل من Tb إلى Vm
        Task<string?> GetImageUrlAsync(int id);
        Task<OperationResult<bool>> SaveAsync(VmShippingMethodRequest model, string userId);
        Task<OperationResult<bool>> DeleteAsync(int id, string userId);
    }

    public class ClsShippingMethod : IShippingMethod
    {
        private readonly AppDbContext _data;
        public ClsShippingMethod(AppDbContext data) => _data = data;

        public async Task<List<VmShippingMethodTable>> GetAllAsync(string? search = null)
        {
            var query = _data.TbShippingMethods.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();
                query = query.Where(m => m.Name.ToLower().Contains(search));
            }

            // الترتيب مهم جداً عشان الجدول ميبقاش "ملخبط" كل ما تعمل ريفريش
            return await query
                .OrderByDescending(m => m.ID) // الأحدث يظهر فوق
                .Select(m => new VmShippingMethodTable
                {
                    Id = m.ID,
                    Name = m.Name,
                    LogoUrl = m.LogoUrl,
                    DeliveryTime = m.EstimatedDeliveryTime,
                    BaseCost = m.BaseCost,
                    IsActive = m.IsActive
                }).ToListAsync();
        }
        public async Task<VmShippingMethod> GetByIdAsync(int id)
        {
            return await _data.TbShippingMethods
                .AsNoTracking()
                .Where(m => m.ID == id)
                .Select(m => new VmShippingMethod
                {
                    Id = m.ID,
                    Name = m.Name,
                    LogoUrl = m.LogoUrl,
                    DeliveryTime = m.EstimatedDeliveryTime,
                    BaseCost = m.BaseCost,
                    IsActive = m.IsActive,
                    // Audit Fields
                    CreatedAt = m.CreatedAt,
                    CreatedById = m.CreatedByUserId,
                    CreatedBy = m.CreatedByUser.FullName,
                    LastModifiedAt = m.UpdatedAt,
                    LastModifiedById = m.UpdatedByUserId,
                    LastModifiedBy = m.UpdatedByUser != null ? m.UpdatedByUser.FullName : null,
                }).FirstOrDefaultAsync();
        }
        public async Task<string?> GetImageUrlAsync(int id)
        {
            return await _data.TbShippingMethods
                .AsNoTracking()
                .Where(x => x.ID == id)
                .Select(x => x.LogoUrl)
                .FirstOrDefaultAsync();
        }
        public async Task<OperationResult<bool>> SaveAsync(VmShippingMethodRequest model, string userId)
        {
            TbShippingMethod? entity;

            if (model.Id == 0) // إضافة جديد
            {
                entity = new TbShippingMethod
                {
                    Name = model.Name,
                    LogoUrl = model.LogoUrl,
                    EstimatedDeliveryTime = model.DeliveryTime,
                    BaseCost = model.BaseCost,
                    IsActive = model.IsActive,
                    CreatedAt = DateTimeHelper.NowInEgypt(),
                    CreatedByUserId = userId
                };
                await _data.TbShippingMethods.AddAsync(entity);
            }
            else // تعديل موجود
            {
                entity = await _data.TbShippingMethods.FindAsync(model.Id);

                if (entity == null)
                    return OperationResult<bool>.Fail("وسيلة الشحن هذه غير موجودة.");

                entity.Name = model.Name;
                entity.LogoUrl = model.LogoUrl;
                entity.EstimatedDeliveryTime = model.DeliveryTime;
                entity.BaseCost = model.BaseCost;
                entity.IsActive = model.IsActive;

                entity.UpdatedAt = DateTimeHelper.NowInEgypt();
                entity.UpdatedByUserId = userId;

                _data.TbShippingMethods.Update(entity);
            }

            await _data.SaveChangesAsync();
            return OperationResult<bool>.Pass(true, "تمت العملية بنجاح.");
        }
        public async Task<OperationResult<bool>> DeleteAsync(int id, string userId)
        {
            var item = await _data.TbShippingMethods.FindAsync(id);

            if (item == null || item.IsDeleted) // تأكد إنه مش ممسوح قبل كدة
                return OperationResult<bool>.Fail("شركة الشحن غير موجودة أو تم حذفها مسبقاً.");

            // Soft Delete: تغيير الحالة فقط وليس الحذف من الهارد ديسك
            item.IsDeleted = true;
            item.UpdatedAt = DateTimeHelper.NowInEgypt();
            item.UpdatedByUserId = userId; // لو حابب تمرر الـ User Id للميثود

            _data.TbShippingMethods.Update(item);
            await _data.SaveChangesAsync();

            return OperationResult<bool>.Pass(true, "تم نقل شركة الشحن إلى سلة المحذوفات بنجاح.");
        }
    }
}
