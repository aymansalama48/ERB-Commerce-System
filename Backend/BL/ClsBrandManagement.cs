using BL.Data;
using BL.Model.Management.Brand;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.AccessControl;
using System.Text;
using System.Threading.Tasks;

namespace BL
{
    public interface IBrandManagement
    {
        Task<VmBrandManagementStats> GetBrandsManagementStatsAsync();
    }

    public class ClsBrandManagement : IBrandManagement
    {
        private readonly AppDbContext _Data;
        private readonly IProductHub _ProductHub;

        public ClsBrandManagement(AppDbContext data, IProductHub productHub)
        {
            _Data = data;
            _ProductHub = productHub;
        }

        private async Task<List<VmTopBrandTable>> GetTopBrandsAsync(IQueryable<TbOrderItem> query)
        {
            return await query.GroupBy(a => new
            {
                a.ProductVariant.Product.BrandID,
                a.ProductVariant.Product.Brand.Name,
                a.ProductVariant.Product.Brand.LogoUrl,
            }).Select(g => new VmTopBrandTable()
            {
                Name = g.Key.Name,
                ImageUrl = g.Key.LogoUrl,
                ProductsCount = g.Select(a => a.ProductVariant.ProductID).Distinct().Count(),
                Sales = g.Sum(a => a.Quantity * a.UnitPrice)
            }).OrderByDescending(x => x.Sales).Take(5).ToListAsync();
        }

        public async Task<VmBrandManagementStats> GetBrandsManagementStatsAsync()
        {
            var Brands = _Data.Brands.AsNoTracking().AsQueryable();

            var query = _ProductHub.GetDeliveredOrderItems();

            var TopBrands = await GetTopBrandsAsync(query);



            return new VmBrandManagementStats()
            {
                TotalBrandsCount = await Brands.CountAsync(),
                ActiveBrandsCount = await Brands.CountAsync(B => B.IsActive),
                TopBrandName = TopBrands.FirstOrDefault().Name,
                TopBrandLogo = TopBrands.FirstOrDefault().ImageUrl,
                TopBrands = TopBrands
            };
        }
    }
}