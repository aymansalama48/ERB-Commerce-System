using BL;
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
    public interface IShippingZone
    {
        Task<List<VmShippingZoneTable>> GetAllAsync(string? search = null);
        Task<VmShippingZone> GetByIdAsync(int id); // تعديل من Tb إلى Vm
        Task<OperationResult<bool>> SaveAsync(VmShippingZoneRequest model, string userId);
        Task<OperationResult<bool>> DeleteAsync(int id, string userId);
    }
}

public class ClsShippingZone : IShippingZone
{
    private readonly AppDbContext _data;
    public ClsShippingZone(AppDbContext data) => _data = data;

    public async Task<List<VmShippingZoneTable>> GetAllAsync(string? search = null)
    {
        // 1. نبدأ بالـ Query (بدون فلتر يدوي لأن عندك Global Filter)
        var query = _data.TbShippingZones.AsNoTracking();

        // 2. فلتر البحث
        if (!string.IsNullOrWhiteSpace(search))
        {
            search = search.Trim().ToLower();
            query = query.Where(z => z.ZoneName.ToLower().Contains(search));
        }

        return await query
            .OrderByDescending(z => z.ID)
            .Select(z => new VmShippingZoneTable
            {
                Id = z.ID,
                ZoneName = z.ZoneName,
                Description = z.Description, // ضيفنا الوصف
                IsActive = z.IsActive,
                ConnectedAddresses = z.Addresses.Count(),
                ConnectedRatesCount = z.ShippingRates.Count()
            }).ToListAsync();
    }
    public async Task<VmShippingZone> GetByIdAsync(int id)
    {
        // الـ FindAsync أو الـ Where هنا هتتأثر بالـ Global Filter أوتوماتيك
        return await _data.TbShippingZones
            .AsNoTracking()
            .Where(z => z.ID == id)
            .Select(z => new VmShippingZone
            {
                Id = z.ID,
                ZoneName = z.ZoneName,
                Description = z.Description,
                IsActive = z.IsActive,
                ConnectedAddresses = z.Addresses.Count(),

                // Audit Fields
                CreatedAt = z.CreatedAt,
                CreatedById = z.CreatedByUserId,
                CreatedBy = z.CreatedByUser.FullName,
                LastModifiedAt = z.UpdatedAt,
                LastModifiedById = z.UpdatedByUserId,
                LastModifiedBy = z.UpdatedByUser != null ? z.UpdatedByUser.FullName : null
            }).FirstOrDefaultAsync();
    }
    public async Task<OperationResult<bool>> SaveAsync(VmShippingZoneRequest model, string userId)
    {
        TbShippingZone? zone;

        if (model.Id == 0) // إضافة جديد
        {
            zone = new TbShippingZone
            {
                ZoneName = model.ZoneName,
                Description = model.Description,
                IsActive = model.IsActive,
                CreatedAt = DateTimeHelper.NowInEgypt(),
                CreatedByUserId = userId
            };
            await _data.TbShippingZones.AddAsync(zone);
        }
        else // تعديل
        {
            zone = await _data.TbShippingZones.FindAsync(model.Id);
            if (zone == null) return OperationResult<bool>.Fail("المنطقة غير موجودة.");

            zone.ZoneName = model.ZoneName;
            zone.Description = model.Description;
            zone.IsActive = model.IsActive;
            zone.UpdatedAt = DateTimeHelper.NowInEgypt();
            zone.UpdatedByUserId = userId;

            _data.TbShippingZones.Update(zone);
        }

        await _data.SaveChangesAsync();
        return OperationResult<bool>.Pass(true, "تم حفظ المنطقة.");
    }
    public async Task<OperationResult<bool>> DeleteAsync(int id, string userId)
    {
        // استخدام Include هنا مهم جداً عشان نتأكد من العلاقات قبل الـ Soft Delete
        var zone = await _data.TbShippingZones.Include(z => z.Addresses).FirstOrDefaultAsync(z => z.ID == id);

        if (zone == null) return OperationResult<bool>.Fail("المنطقة غير موجودة.");

        // حماية: ممنوع تمسح منطقة لو مربوطة بعناوين فعلية
        if (zone.Addresses.Any())
            return OperationResult<bool>.Fail("لا يمكن حذف منطقة مرتبطة بعناوين عملاء.");

        zone.IsDeleted = true;
        zone.UpdatedAt = DateTimeHelper.NowInEgypt();
        zone.UpdatedByUserId = userId; // يفضل تمريره لو متاح

        _data.TbShippingZones.Update(zone);
        await _data.SaveChangesAsync();

        return OperationResult<bool>.Pass(true, "تم الحذف بنجاح.");
    }
}
