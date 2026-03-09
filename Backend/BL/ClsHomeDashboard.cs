using BL.Data;
using BL.Model.HomeDashboard;
using BL.Model.Management;
using BL.Services;
using Domains;
using Domains.Enum;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BL
{
    public interface IHomeDashboard
    {
        // تم تحديث الـ Interface لاستقبال المعايير المطلوبة للفلترة
        Task<VmDashboardData> GetDashboardDataAsync(string userId, IEnumerable<string> roles);
    }

    public class ClsHomeDashboard : IHomeDashboard
    {
        private readonly AppDbContext _Data;
        private readonly UserManager<AppUser> _userManager;

        public ClsHomeDashboard(AppDbContext Data, UserManager<AppUser> userManager)
        {
            _Data = Data;
            _userManager = userManager;
        }

        public async Task<VmDashboardData> GetDashboardDataAsync(string userId, IEnumerable<string> roles)
        {
            var range = DateTimeHelper.GetMonthRange();
            bool isAdmin = roles.Contains("Admin");

            // 1. إنشاء الاستعلام الأساسي للطلبات وتطبيق الفلترة حسب الصلاحية
            var orderQuery = _Data.Orders.AsNoTracking().AsQueryable();
            var orderItemsQuery = _Data.OrderItems.AsNoTracking().AsQueryable();

            if (!isAdmin)
            {
                // إذا لم يكن أدمن، يرى فقط الطلبات التي قام بإنشائها أو التعامل معها
                orderQuery = orderQuery.Where(o => o.CreatedByUserId == userId);
                orderItemsQuery = orderItemsQuery.Where(oi => oi.Order.CreatedByUserId == userId);
            }

            // 2. تمرير الاستعلامات المفلترة للميثودات الفرعية
            return new VmDashboardData()
            {
                Stats = await GetStatCardsAsync(orderQuery, range),
                RecentOrders = await GetrecentOrdersAsync(orderQuery),
                TopCategories = await GetTopCategoriesAsync(orderItemsQuery, range),
                TopBrands = await GetTopBrandsAsync(orderItemsQuery)
            };
        }

        private async Task<VmStatCard> GetStatCardsAsync(IQueryable<TbOrder> orderQuery, (DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            // الحسابات تعتمد على الـ Query المفلتر الممرر
            var salesInfo = await GetSalesInfo(orderQuery, range);
            var ordersInfo = await GetOrdersInfo(orderQuery, range);

            // المنتجات والعملاء تظل إحصائيات عامة للشركة لضبط المخزن
            var productsInfo = await GetProductsInfo(range);
            var customersInfo = await GetCustomersInfo(range);

            return new VmStatCard()
            {
                TotalSales = salesInfo.TotalSales,
                SalesTrend = salesInfo.SalesTrend,
                TotalOrders = ordersInfo.TotalOrders,
                OrdersTrend = ordersInfo.OrdersTrend,
                TotalProducts = productsInfo.TotalProducts,
                ProductsTrend = productsInfo.ProductsTrend,
                TotalCustomers = customersInfo.TotalCustomers,
                CustomersTrend = customersInfo.CustomersTrend
            };
        }

        private async Task<List<VmRecentOrder>> GetrecentOrdersAsync(IQueryable<TbOrder> orderQuery)
        {
            return await orderQuery
                .OrderByDescending(o => o.CreatedAt)
                .Take(5)
                .Select(o => new VmRecentOrder()
                {
                    Id = o.ID,
                    CustomerName = o.OrderUserFullName,
                    CreatedAt = o.CreatedAt,
                    OrderNumber = o.InvoiceNumber,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status
                }).ToListAsync();
        }

        private async Task<List<VmTopCategory>> GetTopCategoriesAsync(IQueryable<TbOrderItem> orderItemsQuery, (DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            var categoriesData = await orderItemsQuery
                .Where(oi => oi.Order.Status == OrderStatus.Delivered)
                .GroupBy(oi => new
                {
                    Id = oi.ProductVariant.Product.SubCategory.MainCategory.ID,
                    Name = oi.ProductVariant.Product.SubCategory.MainCategory.Name,
                    Icon = oi.ProductVariant.Product.SubCategory.MainCategory.Icon,
                }).Select(s => new
                {
                    s.Key.Name,
                    s.Key.Icon,
                    TotalSales = s.Sum(i => i.UnitPrice * i.Quantity),
                    TotalCount = s.Sum(i => i.Quantity),
                    CurrentSales = s.Where(i => i.Order.CreatedAt >= range.currentMonthStart).Sum(i => i.UnitPrice * i.Quantity),
                    LastSales = s.Where(i => i.Order.CreatedAt >= range.lastMonthStart && i.Order.CreatedAt <= range.lastMonthEnd).Sum(i => i.UnitPrice * i.Quantity),
                }).OrderByDescending(o => o.TotalSales).Take(6).ToListAsync();

            return categoriesData.Select(c => new VmTopCategory()
            {
                Name = c.Name,
                Count = c.TotalCount,
                Sales = c.TotalSales,
                Trend = CalculateTrend((double)c.CurrentSales, (double)c.LastSales),
                Icon = c.Icon,
                Color = "#3b82f6"
            }).ToList();
        }

        private async Task<List<VmTopBrand>> GetTopBrandsAsync(IQueryable<TbOrderItem> orderItemsQuery)
        {
            var brandsData = await orderItemsQuery
                .Where(oi => oi.Order.Status == OrderStatus.Delivered)
                .GroupBy(oi => new
                {
                    Name = oi.ProductVariant.Product.Brand.Name,
                    Logo = oi.ProductVariant.Product.Brand.LogoUrl,
                }).Select(s => new
                {
                    s.Key.Name,
                    s.Key.Logo,
                    TotalCount = s.Sum(p => p.Quantity),
                    TotalSales = s.Sum(p => p.UnitPrice * p.Quantity)
                }).OrderByDescending(o => o.TotalSales).Take(6).ToListAsync();

            return brandsData.Select(b => new VmTopBrand()
            {
                Name = b.Name,
                Logo = b.Logo,
                Products = b.TotalCount,
                Sales = b.TotalSales,
                Color = "#1e40af",
            }).ToList();
        }

        private async Task<(decimal TotalSales, string SalesTrend)> GetSalesInfo(IQueryable<TbOrder> orderQuery, (DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            var deliveredQuery = orderQuery.Where(o => o.Status == OrderStatus.Delivered);

            var totalSales = await deliveredQuery.SumAsync(o => o.TotalAmount);
            var currentMonthSales = await deliveredQuery.Where(o => o.CreatedAt >= range.currentMonthStart).SumAsync(o => o.TotalAmount);
            var lastMonthSales = await deliveredQuery.Where(o => o.CreatedAt >= range.lastMonthStart && o.CreatedAt <= range.lastMonthEnd).SumAsync(o => o.TotalAmount);

            return (totalSales, CalculateTrend((double)currentMonthSales, (double)lastMonthSales));
        }

        private async Task<(int TotalOrders, string OrdersTrend)> GetOrdersInfo(IQueryable<TbOrder> orderQuery, (DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            var totalOrders = await orderQuery.CountAsync();
            var currentMonthOrders = await orderQuery.Where(o => o.CreatedAt >= range.currentMonthStart).CountAsync();
            var lastMonthOrders = await orderQuery.Where(o => o.CreatedAt >= range.lastMonthStart && o.CreatedAt <= range.lastMonthEnd).CountAsync();

            return (totalOrders, CalculateTrend(currentMonthOrders, lastMonthOrders));
        }

        private async Task<(int TotalProducts, string ProductsTrend)> GetProductsInfo((DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            var productQuery = _Data.Products.Where(p => !p.IsDeleted);

            var totalProducts = await productQuery.CountAsync();
            var currentMonthProducts = await productQuery.Where(p => p.CreatedAt >= range.currentMonthStart).CountAsync();
            var lastMonthProducts = await productQuery.Where(p => p.CreatedAt >= range.lastMonthStart && p.CreatedAt <= range.lastMonthEnd).CountAsync();

            return (totalProducts, CalculateTrend(currentMonthProducts, lastMonthProducts));
        }

        private async Task<(int TotalCustomers, string CustomersTrend)> GetCustomersInfo((DateTime currentMonthStart, DateTime lastMonthStart, DateTime lastMonthEnd) range)
        {
            var customerQuery = _Data.Users
                .AsNoTracking()
                .Where(u => u.UserRoles.Any(ur => ur.Role.Name == "Customer"));

            // 2. سحب الأرقام المطلوبة فقط في استعلام واحد (Single Round-trip to DB)
            var stats = await customerQuery
                .Select(u => new { u.CreatedAt }) // بنحدد الحقل ده بس عشان نوفر في الداتا
                .GroupBy(x=>1)
                .Select(g => new
                {
                    Total = g.Count(),
                    CurrentMonth = g.Count(u => u.CreatedAt >= range.currentMonthStart),
                    LastMonth = g.Count(u => u.CreatedAt >= range.lastMonthStart && u.CreatedAt <= range.lastMonthEnd)
                })
                .FirstOrDefaultAsync();

            // 3. التحقق من وجود بيانات
            if (stats == null)
                return (0, "مستقر");

            return (stats.Total, CalculateTrend(stats.CurrentMonth, stats.LastMonth));
        }

        private string CalculateTrend(double current, double previous)
        {
            if (previous == 0) return "مستقر";
            var percentage = ((current - previous) / previous) * 100;
            if (percentage > 0) return $"+{percentage:0.1}%";
            if (percentage < 0) return $"{percentage:0.1}%";
            return "مستقر";
        }
    }
}