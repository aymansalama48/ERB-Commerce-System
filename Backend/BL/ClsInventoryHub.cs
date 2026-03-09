using BL.Data;
using BL.Model.Management;
using BL.Model.Management.Inventory_Hub;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BL
{
    public interface IInventoryHub
    {
        Task<VmInventoryHub> GetInventoryHubDataAsync(string userId, IEnumerable<string> roles);
        Task<List<VmInventoryAlertProduct>> GetInventoryAlertsAsync(string type, string search);
        Task<(int LowStock, int OutOfStock)> GetStockStatsAsync();
    }

    public class ClsInventoryHub : IInventoryHub
    {
        private readonly AppDbContext _Data;

        public ClsInventoryHub(AppDbContext Data)
        {
            _Data = Data;
        }

        #region Private Helpers

        // ميثود لجلب أحدث الفواتير بناءً على الاستعلام المفلتر بالصلاحية
        private async Task<List<VmRecentInvoice>> GetRecentInvoicesAsync(IQueryable<TbPurchaseInvoice> query)
        {
            return await query
                .OrderByDescending(i => i.PurchaseDate)
                .Take(5)
                .Select(i => new VmRecentInvoice
                {
                    Id = i.ID,
                    InvoiceNumber = i.InvoiceNumber,
                    SupplierName = i.Supplier.Name,
                    TotalAmount = i.TotalAmount,
                    CreatedAt = i.PurchaseDate
                }).ToListAsync();
        }

        #endregion

        #region Public Methods

        // إحصائيات المخزون (عامة لكل الناس - Global)
        public async Task<(int LowStock, int OutOfStock)> GetStockStatsAsync()
        {
            var stockData = await _Data.ProductVariants
                .AsNoTracking()
                .Where(pv => pv.Product.IsActive)
                .Select(pv => new { pv.Stock })
                .ToListAsync();

            return (
                LowStock: stockData.Count(pv => pv.Stock > 0 && pv.Stock < 5),
                OutOfStock: stockData.Count(pv => pv.Stock <= 0)
            );
        }

        // جلب بيانات لوحة التحكم (الماليات خاصة والمخزن عام)
        public async Task<VmInventoryHub> GetInventoryHubDataAsync(string userId, IEnumerable<string> roles)
        {
            // 1. بناء الاستعلامات المفلترة (الماليات والموردين)
            var invoiceQuery = _Data.PurchaseInvoices.AsNoTracking().AsQueryable();
            var supplierQuery = _Data.Suppliers.AsNoTracking().AsQueryable();

            if (!roles.Contains("Admin"))
            {
                invoiceQuery = invoiceQuery.Where(i => i.CreatedByUserId == userId);
                supplierQuery = supplierQuery.Where(s => s.CreatedByUserId == userId);
            }

            // 2. جلب إحصائيات المخزون العامة
            var stockStats = await GetStockStatsAsync();

            // 3. تجميع النتيجة
            return new VmInventoryHub
            {
                SuppliersCount = await supplierQuery.CountAsync(),
                InvoicesCount = await invoiceQuery.CountAsync(),
                TotalPurchases = await invoiceQuery.SumAsync(i => i.TotalAmount),

                LowStockCount = stockStats.LowStock,
                OutOfStockCount = stockStats.OutOfStock,

                RecentInvoices = await GetRecentInvoicesAsync(invoiceQuery)
            };
        }

        // تنبيهات المنتجات (عامة لكل الناس)
        public async Task<List<VmInventoryAlertProduct>> GetInventoryAlertsAsync(string type, string search)
        {
            var query = _Data.Products
                .AsNoTracking()
                .Where(p => p.IsActive)
                .AsQueryable();

            // 1. فلترة البحث
            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(p => p.NameAR.Contains(search) ||
                                         p.NameEN.Contains(search) ||
                                         p.Variants.Any(v => v.SKU.Contains(search)) ||
                                         p.Variants.Any(v => v.Color.Contains(search)));
            }

            // 2. فلترة الحالة (low / out)
            if (type == "low")
                query = query.Where(p => p.Variants.Any(v => v.Stock > 0 && v.Stock < 5));
            else if (type == "out")
                query = query.Where(p => p.Variants.Any(v => v.Stock <= 0));

            // 3. الـ Projection
            return await query.Select(p => new VmInventoryAlertProduct
            {
                Id = p.ID,
                NameAR = p.NameAR,
                NameEN = p.NameEN,
                MainImageUrl = p.MainImageUrl,
                BrandName = p.Brand.Name,
                CategoryPath = p.SubCategory.MainCategory.Name + " > " + p.SubCategory.Name,
                TotalStock = p.TotalStock,
                IsActive = p.IsActive,

                AlertVariants = p.Variants
                    .Where(v => type == "low" ? (v.Stock > 0 && v.Stock < 5) : (v.Stock <= 0))
                    .Select(v => new VmInventoryAlertVariant
                    {
                        Id = v.ID,
                        Sku = v.SKU,
                        Color = v.Color,
                        Stock = v.Stock,
                        PurchasePrice = v.PurchasePrice,
                        ImageUrl = v.Images.Where(i => i.IsMain).Select(i => i.ImageUrl).FirstOrDefault() ?? p.MainImageUrl
                    }).ToList()
            }).ToListAsync();
        }

        #endregion
    }
}