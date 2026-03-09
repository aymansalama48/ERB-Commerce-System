using BL.Data;
using BL.Model.Management.Order;
using BL.Services;
using Domains;
using Domains.Enum;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public interface IOrdersHub
    {
        Task<VmOrdersHubDashboard> GetOrderManagementStatsAsync(string userId, IEnumerable<string> roles);
    }
    public class ClsOrdersHub : IOrdersHub
    {
        private readonly AppDbContext _Data;

        public ClsOrdersHub(AppDbContext Data)
        {
            _Data = Data;
        }

        private async Task<List<VmRecentOrderTable>> GetRecentOrdersAsync(IQueryable<TbOrder> query)
        {
            return await query
                .OrderByDescending(o => o.CreatedAt)
                .Take(12) 
                .Select(o => new VmRecentOrderTable
                {
                    Id = o.ID,
                    InvoiceNumber = o.InvoiceNumber,
                    CustomerName = o.OrderUserFullName,
                    Status = o.Status,
                    CreatedAt = o.CreatedAt,
                    TotalAmount= o.TotalAmount

                }).ToListAsync();
        }

        private async Task<StatusCounters> GetStatusCountersAsync(IQueryable<TbOrder> query)
        {
            var today = DateTimeHelper.NowInEgypt().Date;

            var countsMap = await query
                .GroupBy(o => o.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.Status, x => x.Count);



            return new StatusCounters
            {
                AllOrders = await query.CountAsync(),
                TodayOrders = await query.CountAsync(o => o.CreatedAt == today),

                Pending = countsMap.GetValueOrDefault(OrderStatus.Pending, 0),
                Confirmed = countsMap.GetValueOrDefault(OrderStatus.Confirmed, 0),
                Preparing = countsMap.GetValueOrDefault(OrderStatus.Preparing, 0),
                ReadyForShipping = countsMap.GetValueOrDefault(OrderStatus.ReadyForShipping, 0),
                Shipped = countsMap.GetValueOrDefault(OrderStatus.Shipped, 0),
                OutForDelivery = countsMap.GetValueOrDefault(OrderStatus.OutForDelivery, 0),
                Delivered = countsMap.GetValueOrDefault(OrderStatus.Delivered, 0),
                DeliveryFailed = countsMap.GetValueOrDefault(OrderStatus.DeliveryFailed, 0),
                CancelledByCustomer = countsMap.GetValueOrDefault(OrderStatus.CancelledByCustomer, 0),
                CancelledByAdmin = countsMap.GetValueOrDefault(OrderStatus.CancelledByAdmin, 0)
            };
        }


        public async Task<VmOrdersHubDashboard> GetOrderManagementStatsAsync(string userId, IEnumerable<string> roles)
        {
            // 1. نبدأ بالاستعلام الأساسي
            var query = _Data.Orders.AsNoTracking().AsQueryable();

            // 2. تطبيق فلتر "الملكية أو الإتاحة" (نفس اللي عملناه في الـ OrderService)
            if (!roles.Contains("Admin"))
            {
                query = query.Where(o =>
                    (roles.Contains("OrderVerifier") && (
                        (o.Status == OrderStatus.Pending && o.OrderVerifierId == null) ||
                        (o.OrderVerifierId == userId)
                    )) ||
                    (roles.Contains("Warehouse") && (
                        (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) ||
                        (o.WarehouseHandlerId == userId)
                    )) ||
                    (roles.Contains("Delivery") && (
                        (o.Status == OrderStatus.ReadyForShipping && o.DeliveryManID == null) ||
                        (o.DeliveryManID == userId)
                    ))
                );
            }

            // 3. الآن كل الحسابات اللي تحت هتتم بناءً على الـ Query المفلتر ده
            var stats = new VmOrdersHubDashboard
            {
                // إجمالي مبيعات "الموظف ده" فقط من الطلبات اللي سلمها
                TotalSales = await query.Where(o => o.Status == OrderStatus.Delivered).SumAsync(o => o.TotalAmount),

                // الكروت هتتحسب بناءً على الطلبات اللي تخصه بس
                StatusCounts = await GetStatusCountersAsync(query),

                // الجدول هيعرض آخر 12 طلب يخصوه هو
                RecentOrders = await GetRecentOrdersAsync(query)
            };

            return stats;
        }
    }
}
