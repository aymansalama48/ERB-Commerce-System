using BL.Data;
using BL.Model.Management;
using BL.Model.Management.product;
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
    public interface IProductManagement
    {
        Task<VmProductManagementStats> GetProductManagementStatsAsync();

    }
    public class ClsProductManagement : IProductManagement
    {
        private readonly AppDbContext _Data;
        private readonly IInventoryHub _InventoryHub; 

        public ClsProductManagement(AppDbContext Data, IInventoryHub InventoryHub)
        {
            _Data = Data;
            _InventoryHub = InventoryHub;
        }

        public async Task<VmProductManagementStats> GetProductManagementStatsAsync()
        {
            var stockStats = await _InventoryHub.GetStockStatsAsync();
            var allProductsData = await _Data.Products
                .Select(p => new { p.TotalStock, p.IsActive })
                .ToListAsync();

            var topProducts = await _Data.OrderItems
                .Where(a => a.Order.Status == OrderStatus.Delivered)
                .GroupBy(oi => new
                {
                    Id = oi.ProductVariant.Product.ID,
                    Name = oi.ProductVariant.Product.NameAR,
                    Image = oi.ProductVariant.Product.MainImageUrl,
                    BasePrice = oi.ProductVariant.DiscountPrice,
                    Tax = oi.ProductVariant.Product.Tax.Percentage,

                }).Select(g => new VmTopProduct
                {
                    Id = g.Key.Id,
                    Name = g.Key.Name,
                    Image = g.Key.Image,
                    Sales = g.Sum(oi => oi.Quantity),
                    Price = g.Key.BasePrice + (g.Key.BasePrice * (g.Key.Tax / 100))
                }).OrderByDescending(p => p.Sales).Take(5).ToListAsync();

            return new VmProductManagementStats
            {
                TotalProducts = allProductsData.Count,
                ActiveCount = allProductsData.Count(p => p.IsActive),
                InactiveCount = allProductsData.Count(p => !p.IsActive),
                LowStockCount = stockStats.LowStock,
                OutOfStockCount = stockStats.OutOfStock,
                TopSellingProducts = topProducts
            };
        }

    }
}
