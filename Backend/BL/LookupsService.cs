using BL.Data;
using BL.Model;
using BL.Services;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface ILookupsService
    {
        // 1. جلب الضرائب فقط
        Task<List<VmLookup>> GetTaxesLookupAsync();

        // 2. جلب الفئات الرئيسية فقط
        Task<List<VmLookup>> GetMainCategoriesLookupAsync();

        // 3. جلب الفئات الفرعية بناءً على الرئيسية
        Task<List<VmLookup>> GetSubCategoriesByMainIdAsync(int mainId);

        // 4. جلب الماركات بناءً على الفئة الفرعية
        Task<List<VmLookup>> GetBrandsBySubCategoryIdAsync(int subId);

        Task<List<VmLookup>> GetSuppliersLookupAsync(string? searchTerm = null);
        Task<List<VmLookup>> GetShippingMethodsLookupAsync();
        Task<List<VmLookup>> GetShippingZonesLookupAsync();
    }

    public class LookupsService : ILookupsService
    {
        private readonly AppDbContext _Data;

        public LookupsService(AppDbContext data)
        {
            _Data = data;
        }

        // جلب الضرائب: نحتاج الاسم والنسبة والـ ID
        public async Task<List<VmLookup>> GetTaxesLookupAsync()
        {
            return await _Data.Taxes
                .AsNoTracking().Where(x => x.IsActive)
                .Select(x => new VmLookup { Id = x.ID, Name = $"{x.Name} ({x.Percentage.ToString("G0")}%)" })
                .ToListAsync();
        }

        // جلب الفئات الرئيسية النشطة فقط
        public async Task<List<VmLookup>> GetMainCategoriesLookupAsync()
        {
            return await _Data.MainCategories
                .AsNoTracking()
                .Where(x => x.IsActive)
                .Select(x => new VmLookup { Id = x.ID, Name = x.Name })
                .ToListAsync();
        }

        // جلب الفئات الفرعية المرتبطة بفئة رئيسية محددة
        public async Task<List<VmLookup>> GetSubCategoriesByMainIdAsync(int mainId)
        {
            return await _Data.SubCategories
                .AsNoTracking()
                .Where(x => x.MainCategoryID == mainId && !x.IsDeleted)
                .Select(x => new VmLookup { Id = x.ID, Name = x.Name })
                .ToListAsync();
        }

        // جلب الماركات المرتبطة بفئة فرعية محددة
        public async Task<List<VmLookup>> GetBrandsBySubCategoryIdAsync(int subId)
        {
            return await _Data.Brands
                .AsNoTracking()
                .Where(a => a.IsActive &&
                            a.SubCategories.Any(s => s.ID == subId))
                .Select(a => new VmLookup { Id = a.ID, Name = a.Name })
                .ToListAsync();
        }
        public async Task<List<VmLookup>> GetSuppliersLookupAsync(string? searchTerm = null)
        {
            var query = _Data.Suppliers.AsNoTracking().Where(s => s.IsActive);

            if (!string.IsNullOrWhiteSpace(searchTerm))
                query = query.Where(s => s.Name.Contains(searchTerm));

            return await query
                .OrderBy(s => s.Name)
                .Select(s => new VmLookup { Id = s.ID, Name = s.Name })
                .ToListAsync();
        }
        // نقلت من ClsShippingRate وقسمتها لوسائل الشحن
        public async Task<List<VmLookup>> GetShippingMethodsLookupAsync()
        {
            return await _Data.TbShippingMethods
                .AsNoTracking()
                .Where(x => x.IsActive)
                .Select(x => new VmLookup { Id = x.ID, Name = x.Name })
                .ToListAsync();
        }
        // نقلت من ClsShippingRate وقسمتها للمناطق
        public async Task<List<VmLookup>> GetShippingZonesLookupAsync()
        {
            return await _Data.TbShippingZones
                .AsNoTracking()
                .Where(x => x.IsActive)
                .Select(x => new VmLookup { Id = x.ID, Name = x.ZoneName })
                .ToListAsync();
        }
    }
}
