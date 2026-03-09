using BL.Data;
using BL.Model.Management.User;
using BL.Model.Users_Model;
using BL.Services;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BL
{
    public interface IUser
    {

        Task<PagedResult<VmUsersTable>> GetAllUsersAsync(string? searchTerm, List<string>? roles, bool? isActive, bool? staffOnly, bool? isToday, int pageNumber, int pageSize);
        Task<OperationResult<VmUserDetails>> GetUserDetailsAsync(string id);
        Task<VmUsersManagementDashboard> GetUsersDashboardDataAsync();
    }

    public class ClsUser : IUser
    {
        private readonly AppDbContext _Data;

        public ClsUser(AppDbContext data)
        {
            _Data = data;
        }

        public async Task<PagedResult<VmUsersTable>> GetAllUsersAsync(string? searchTerm, List<string>? roles, bool? isActive, bool? staffOnly, bool? isToday, int pageNumber, int pageSize)
        {
            var query = _Data.Users.AsNoTracking();

            // 1. البحث النصي
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(u =>
                    EF.Functions.Like(u.FirstName, $"%{searchTerm}%") ||
                    EF.Functions.Like(u.LastName, $"%{searchTerm}%") ||
                    EF.Functions.Like(u.PhoneNumber, $"%{searchTerm}%") ||
                    EF.Functions.Like(u.Email, $"%{searchTerm}%"));
            }

            // 2. فلترة طاقم العمل أو الأدوار
            if (staffOnly == true)
            {
                query = query.Where(u => u.UserRoles.Any(r => r.Role.Name != "Customer"));
            }
            else if (roles != null && roles.Any())
            {
                query = query.Where(u => u.UserRoles.Any(r => roles.Contains(r.Role.Name)));
            }

            // 3. فلترة الحالة
            if (isActive.HasValue)
            {
                query = query.Where(u => u.IsActive == isActive.Value);
            }

            // 4. فلترة مضاف اليوم (الفلتر اللي كان ناقص) 🎯
            if (isToday == true)
            {
                query = query.Where(u => u.CreatedAt.Date == DateTime.Today);
            }

            var totalCount = await query.CountAsync();

            var usersData = await query
                .OrderByDescending(u => u.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new VmUsersTable
                {
                    Id = u.Id,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    FullName = u.FullName,
                    UserName = u.UserName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    ImageUser = u.ProfileImageUrl,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt.ToString("yyyy-MM-dd"),
                    Roles = u.UserRoles.Select(s => s.Role.Name).ToList()
                })
                .ToListAsync();

            return new PagedResult<VmUsersTable>
            {
                Data = usersData,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }
        public async Task<OperationResult<VmUserDetails>> GetUserDetailsAsync(string id)
        {
            var user = await _Data.Users.AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new VmUserDetails
                {
                    Id = u.Id,
                    FullName = u.FullName,
                    Email = u.Email,
                    PhoneNumber = u.PhoneNumber,
                    IsActive = u.IsActive,
                    ImageUser = u.ProfileImageUrl,
                    CreatedAt = u.CreatedAt.ToString("yyyy-MM-dd"),
                    Roles = u.UserRoles.Select(r => r.Role.Name).ToList(),
                    Addresses = u.Addresses.Select(a => new VmUserAddress { AddressLine = a.AddressLine, City = a.City, Region = a.Region, IsDefault = a.IsDefault }).ToList(),
                    LastOrders = u.Orders.Select(a => new VmUserOrderHistory { OrderId = a.ID, OrderNumber = a.InvoiceNumber, Status = a.Status, CreatedAt = a.CreatedAt, TotalAmount = a.TotalAmount }).ToList(),
                    OrderStats = new VmUserOrderStats { TotalOrders = u.Orders.Count(), TotalSpent = u.Orders.Sum(o => o.TotalAmount), CartItemsCount = u.Cart.Items.Count() }
                }).FirstOrDefaultAsync();

            return user == null ? OperationResult<VmUserDetails>.Fail("المستخدم غير موجود") : OperationResult<VmUserDetails>.Pass(user);
        }

        public async Task<VmUsersManagementDashboard> GetUsersDashboardDataAsync()
        {
            var dashboardData = await _Data.Users
                .AsNoTracking()
                .GroupBy(u => 1)
                .Select(g => new VmUsersManagementDashboard
                {
                    TotalUsers = g.Count(),
                    ActiveUsers = g.Count(u => u.IsActive),
                    BlockedUsers = g.Count(u => !u.IsActive),
                    AdminUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "Admin")),
                    WarehouseUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "Warehouse")),
                    DeliveryUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "Delivery")),
                    ProductManagerUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "ProductManager")),
                    OrderReviewUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "OrderVerifier")),
                    CustomerUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name == "Customer")),
                    StaffUsers = g.Count(u => u.UserRoles.Any(r => r.Role.Name != "Customer"))
                })
                .FirstOrDefaultAsync() ?? new VmUsersManagementDashboard();

            dashboardData.RecentUsers = await GetRecentUsers(10);
            return dashboardData;
        }

        private async Task<List<VmRecentUser>> GetRecentUsers(int count = 5)
        {
            return await _Data.Users
                .AsNoTracking()
                .Where(u => u.UserRoles.Any(r => r.Role.Name == "Customer"))
                .OrderByDescending(u => u.CreatedAt)
                .Take(count)
                .Select(u => new VmRecentUser
                {
                    Id = u.Id,
                    Name = u.FullName,
                    Email = u.Email,
                    ProfileImageUrl = u.ProfileImageUrl,
                    CreatedAt = u.CreatedAt,
                    Status = u.IsActive
                })
                .ToListAsync();
        }
    }
}