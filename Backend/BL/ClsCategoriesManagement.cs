using BL.Data;
using BL.Model.Management.Category;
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
    public interface ICategoriesManagement
    {
        Task<VmCategoriesManagementStats> GetCategoryManagementStatsAsync();
    }
    public class ClsCategoriesManagement : ICategoriesManagement
    {
        private readonly AppDbContext _Data;
        private readonly IProductHub _IProductHub;
        public ClsCategoriesManagement(AppDbContext Data, IProductHub ProductHub)
        {
            _Data = Data;
            _IProductHub = ProductHub;
        }


        private async Task<List<VmTopCategoryTable>> GetTopMainCategoryAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(c => new
            {
                c.ProductVariant.Product.SubCategory.MainCategoryID,
                c.ProductVariant.Product.SubCategory.MainCategory.Name,
                c.ProductVariant.Product.SubCategory.MainCategory.Icon,

            }).Select(g => new VmTopCategoryTable()
            {
                Id = g.Key.MainCategoryID,
                Name = g.Key.Name,
                Icon = g.Key.Icon,
                ProductsCount = g.Select(p => p.ProductVariant.ProductID).Distinct().Count(),
                TotalSales = g.Sum(p => p.Quantity * p.UnitPrice)

            }).OrderByDescending(x => x.TotalSales).Take(5).ToListAsync();
        }
        private async Task<List<VmTopCategoryTable>> GetTopSubCategoryAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(c => new
            {
                c.ProductVariant.Product.SubCategory.ID,
                c.ProductVariant.Product.SubCategory.Name,
                c.ProductVariant.Product.SubCategory.Icon,

            }).Select(g => new VmTopCategoryTable()
            {
                Id = g.Key.ID,
                Name = g.Key.Name,
                Icon = g.Key.Icon,
                ProductsCount = g.Select(p => p.ProductVariant.ProductID).Distinct().Count(),
                TotalSales = g.Sum(p => p.Quantity * p.UnitPrice)

            }).OrderByDescending(x => x.TotalSales).Take(5).ToListAsync();
        }




        public async Task<VmCategoriesManagementStats> GetCategoryManagementStatsAsync()
        {

            var stats = new VmCategoriesManagementStats
            {
                MainCategoriesCount = await _Data.MainCategories.CountAsync(),
                SubCategoriesCount = await _Data.SubCategories.CountAsync()
            };

            stats.TotalCategoriesCount = stats.MainCategoriesCount + stats.SubCategoriesCount;

            var query = _IProductHub.GetDeliveredOrderItems();

            stats.TopSellingCategories = await GetTopMainCategoryAsync(query);

            stats.TopSellingSubCategories = await GetTopSubCategoryAsync(query);

            return stats;

        }
    }
}
