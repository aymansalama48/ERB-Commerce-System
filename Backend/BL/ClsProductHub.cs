using BL.Data;
using BL.Model.Management;
using Domains;
using Domains.Enum;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Net.Quic;
using System.Text;

namespace BL
{
    public interface IProductHub
    {
        Task<VmProductsHubStats> GetProductsHubStatsAsync();
        IQueryable<TbOrderItem> GetDeliveredOrderItems();

    }
    public class ClsProductHub : IProductHub
    {
        private readonly AppDbContext _Data;

        public ClsProductHub(AppDbContext Data)
        {
            _Data = Data;
        }

        public IQueryable<TbOrderItem> GetDeliveredOrderItems()
        {
            return _Data.OrderItems.AsNoTracking()
                .Where(oi => oi.Order.Status == OrderStatus.Delivered);
        }

        private async Task<VmTopHubStats> GetTopProductAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(x => new
            {
                x.ProductVariant.ProductID,
                x.ProductVariant.Product.NameAR,
                x.ProductVariant.Product.MainImageUrl

            }).Select(g => new VmTopHubStats()
            {
                Name = g.Key.NameAR,
                Image = g.Key.MainImageUrl,
                Sales = g.Sum(x => x.Quantity)
            }).OrderByDescending(x => x.Sales).FirstOrDefaultAsync();
        }
        private async Task<VmTopHubStats> GetTopCategoryAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(c => new
            {
                c.ProductVariant.Product.SubCategory.MainCategory.ID,
                c.ProductVariant.Product.SubCategory.MainCategory.Name,
                c.ProductVariant.Product.SubCategory.MainCategory.Icon

            }).Select(g => new VmTopHubStats()
            {
                Name = g.Key.Name,
                Image = g.Key.Icon,

                Sales = g.Sum(x => (x.Quantity * x.UnitPrice))
            }).OrderByDescending(x => x.Sales).FirstOrDefaultAsync();
        }
        private async Task<VmTopHubStats> GetTopBrandAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(b => new
            {
                b.ProductVariant.Product.BrandID,
                b.ProductVariant.Product.Brand.Name,
                b.ProductVariant.Product.Brand.LogoUrl
            }).Select(g => new VmTopHubStats()
            {
                Name = g.Key.Name,
                Image = g.Key.LogoUrl,
                Sales = g.Sum(x => (x.Quantity * x.UnitPrice))
            }).OrderByDescending(x => x.Sales).FirstOrDefaultAsync();
        }

        public async Task<VmProductsHubStats> GetProductsHubStatsAsync()
        {
            var stats = new VmProductsHubStats
            {
                TotalProducts = await _Data.Products.CountAsync(),
                TotalCategories = await _Data.MainCategories.CountAsync(),
                TotalBrands = await _Data.Brands.CountAsync()
            };

            var query = GetDeliveredOrderItems();

            stats.TopProduct = await GetTopProductAsync(query);
            stats.TopCategory = await GetTopCategoryAsync(query);
            stats.TopBrand = await GetTopBrandAsync(query);

            return stats;
        }

        private async Task<VmProductsHubStats> GetProductsHubStatsAsync1()
        {
            var totalProducts = _Data.Products.CountAsync();
            var totalCategories = _Data.MainCategories.CountAsync();
            var totalBrands = _Data.Brands.CountAsync();

            var query = GetDeliveredOrderItems();

            var topProduct = GetTopProductAsync(query);
            var topCategory = GetTopCategoryAsync(query);
            var topBrand = GetTopBrandAsync(query);

            await Task.WhenAll(
                totalProducts, totalCategories, totalBrands,
                topProduct, topCategory, topBrand
            );

            return new VmProductsHubStats
            {
                TotalProducts = await totalProducts,
                TotalCategories = await totalCategories,
                TotalBrands = await totalBrands,
                TopProduct = await topProduct,
                TopCategory = await topCategory,
                TopBrand = await topBrand
            };
        }

    }
}
