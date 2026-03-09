using BL.Data;
using BL.Model;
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
    public interface IShippingRate
    {
  //      Task<object> GetShippingLookupsAsync();
        Task<List<VmShippingRateTable>> GetAllAsync(string? search = null);
        Task<VmShippingRate> GetByIdAsync(int id); // تعديل من Tb إلى Vm
        Task<OperationResult<bool>> SaveAsync(VmShippingRateRequest model, string userId);
        Task<OperationResult<bool>> DeleteAsync(int id,string userId);
    }

    public class ClsShippingRate : IShippingRate
    {
        private readonly AppDbContext _data;
        public ClsShippingRate(AppDbContext data) => _data = data;

        public async Task<List<VmShippingRateTable>> GetAllAsync(string? search = null)
        {
            var query = _data.TbShippingRates.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();
                // البحث باسم المنطقة أو اسم وسيلة الشحن
                query = query.Where(r => r.ShippingZone.ZoneName.ToLower().Contains(search)
                                      || r.ShippingMethod.Name.ToLower().Contains(search));
            }

            return await query
                .OrderByDescending(r => r.ID)
                .Select(r => new VmShippingRateTable
                {
                    Id = r.ID,
                    ZoneName = r.ShippingZone.ZoneName,
                    MethodName = r.ShippingMethod.Name,
                    RateCost = r.RateCost,
                    BaseCost= r.ShippingMethod.BaseCost,
                    
                    FreeThreshold = r.FreeShippingThreshold,
                    ShippingZoneId = r.ShippingZoneId,
                    ShippingMethodId = r.ShippingMethodId
                }).ToListAsync();
        }
        public async Task<VmShippingRate> GetByIdAsync(int id)
        {
            return await _data.TbShippingRates
                .AsNoTracking()
                .Where(r => r.ID == id)
                .Select(r => new VmShippingRate
                {
                    Id = r.ID,
                    ShippingZoneId = r.ShippingZoneId,
                    ZoneName = r.ShippingZone.ZoneName,
                    ShippingMethodId = r.ShippingMethodId,
                    MethodName = r.ShippingMethod.Name,
                    RateCost = r.RateCost,
                    FreeThreshold = r.FreeShippingThreshold,

                    // Audit Fields باستخدام الـ Navigation Properties
                    CreatedAt = r.CreatedAt,
                    CreatedById = r.CreatedByUserId,
                    CreatedBy = r.CreatedByUser != null ? r.CreatedByUser.FullName : "System",
                    LastModifiedAt = r.UpdatedAt,
                    LastModifiedById = r.UpdatedByUserId,
                    LastModifiedBy = r.UpdatedByUser != null ? r.UpdatedByUser.FullName : null
                }).FirstOrDefaultAsync();
        }
        //public async Task<object> GetShippingLookupsAsync()
        //{
        //    var methods = await _data.TbShippingMethods
        //        .Where(x => x.IsActive)
        //        .Select(x => new VmLookup { Id = x.ID, Name = x.Name })
        //        .ToListAsync();

        //    var zones = await _data.TbShippingZones
        //        .Where(x => x.IsActive)
        //        .Select(x => new VmLookup { Id = x.ID, Name = x.ZoneName })
        //        .ToListAsync();

        //    return new { methods, zones };
        //}
        public async Task<OperationResult<bool>> SaveAsync(VmShippingRateRequest model, string userId)
        {
            // 1. من تكرار نفس الشركة في نفس المنطقة (Business Logic Validation)
            bool isDuplicate = await _data.TbShippingRates
                .AnyAsync(r => r.ShippingZoneId == model.ShippingZoneId
                            && r.ShippingMethodId == model.ShippingMethodId
                            && r.ID != model.Id);

            if (isDuplicate)
                return OperationResult<bool>.Fail("توجد تسعيرة مسجلة بالفعل لهذه الشركة في هذه المنطقة.");

            TbShippingRate? rate;

            if (model.Id == 0) // إضافة
            {
                rate = new TbShippingRate
                {
                    ShippingZoneId = model.ShippingZoneId,
                    ShippingMethodId = model.ShippingMethodId,
                    RateCost = model.RateCost,
                    FreeShippingThreshold = model.FreeThreshold,
                    CreatedAt = DateTimeHelper.NowInEgypt(),
                    CreatedByUserId = userId
                };
                await _data.TbShippingRates.AddAsync(rate);
            }
            else // تعديل
            {
                rate = await _data.TbShippingRates.FindAsync(model.Id);
                if (rate == null) return OperationResult<bool>.Fail("التسعيرة غير موجودة.");

                rate.ShippingZoneId = model.ShippingZoneId;
                rate.ShippingMethodId = model.ShippingMethodId;
                rate.RateCost = model.RateCost;
                rate.FreeShippingThreshold = model.FreeThreshold;
                rate.UpdatedAt = DateTimeHelper.NowInEgypt();
                rate.UpdatedByUserId = userId;

                _data.TbShippingRates.Update(rate);
            }

            await _data.SaveChangesAsync();
            return OperationResult<bool>.Pass(true, "تم حفظ بيانات التسعيرة بنجاح.");
        }


        public async Task<OperationResult<bool>> DeleteAsync(int id, string userId)
        {
            // البحث عن التسعيرة (الـ Global Filter هيمنع ظهور الممسوح مسبقاً)
            var rate = await _data.TbShippingRates.FindAsync(id);

            if (rate == null)
                return OperationResult<bool>.Fail("عذراً، هذه التسعيرة غير موجودة أو تم حذفها بالفعل.");

            // تنفيذ الـ Soft Delete
            rate.IsDeleted = true;
            rate.UpdatedAt = DateTimeHelper.NowInEgypt();
            rate.UpdatedByUserId = userId; // تسجيل من قام بالحذف للرقابة

            _data.TbShippingRates.Update(rate);
            await _data.SaveChangesAsync();

            return OperationResult<bool>.Pass(true, "تم نقل التسعيرة إلى سلة المحذوفات بنجاح.");
        }
    }
}
