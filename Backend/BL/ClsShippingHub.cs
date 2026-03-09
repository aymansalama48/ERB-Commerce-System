using BL.Data;
using BL.Model.Management.Shipping;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BL
{
    public interface IShippingHub
    {
        Task<VmShippingHubDashboard> GetShippingHubDataAsync();
    }

    public class ClsShippingHub : IShippingHub
    {
        private readonly AppDbContext _data;
        public ClsShippingHub(AppDbContext data) => _data = data;

        public async Task<VmShippingHubDashboard> GetShippingHubDataAsync()
        {
            return new VmShippingHubDashboard
            {
                ActiveMethodsCount = await GetActiveMethodsCountAsync(),
                TotalZonesCount = await GetTotalZonesCountAsync(),
                AvgDeliveryTime = await GetRandomDeliveryTimeAsync(),
                RecentShippingRate = await GetRecentShippingRatesAsync(5)
            };
        }

        #region Helper Methods (Private)

        // 1. حساب عدد شركات الشحن المفعلة
        private async Task<int> GetActiveMethodsCountAsync()
        {
            return await _data.TbShippingMethods
                .CountAsync(x => x.IsActive );
        }

        // 2. حساب إجمالي مناطق الشحن
        private async Task<int> GetTotalZonesCountAsync()
        {
            return await _data.TbShippingZones
                .CountAsync();
        }

        // 3. جلب وقت توصيل (نصي) من أول شركة نشطة تقابلنا
        private async Task<string> GetRandomDeliveryTimeAsync()
        {
            var timeDisplay = await _data.TbShippingMethods
                .Where(x => x.IsActive && !string.IsNullOrEmpty(x.EstimatedDeliveryTime))
                .Select(x => x.EstimatedDeliveryTime)
                .OrderBy(x => Guid.NewGuid())
                .FirstOrDefaultAsync();

            return timeDisplay ?? "غير معروف"; // قيمة افتراضية لو الجدول فاضي
        }

        // 4. جلب بيانات الجدول (الشركة - المنطقة - التكلفة)
        private async Task<List<VmShippingRateRow>> GetRecentShippingRatesAsync(int count)
        {
            return await _data.TbShippingRates
                .OrderByDescending(x => x.CreatedAt)
                .Take(count)
                .Select(x => new VmShippingRateRow
                {
                    Id = x.ID,
                    MethodName = x.ShippingMethod.Name, // EF هيعمل Join هنا أوتوماتيك
                    ZoneName = x.ShippingZone.ZoneName, // وهيعمل Join هنا كمان
                    Rate = x.RateCost + x.ShippingMethod.BaseCost
                })
                .ToListAsync();
        }
        #endregion
    }
}