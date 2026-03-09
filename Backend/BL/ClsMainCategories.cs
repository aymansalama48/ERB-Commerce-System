using BL.Data;
using BL.Model.Category;
using BL.Model.Category.Details;
using BL.Model.Category.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BL
{
    public interface IMainCategories
    {
        // تعديل الميثود لاستقبال بارامترات الفلترة
        Task<PagedResult<VmMainCategory>> GetAllAsync(string? search = null, bool? isActive = null, int pageNumber = 1, int pageSize = 5);
        Task<VmMainCategoryDetails?> GetCategoryDetailsAsync(int id);
        Task<OperationResult<TbMainCategory>> SaveAsync(VmMainCategoryRequest model, string userId);
        Task<OperationResult<TbMainCategory>> DeleteAsync(int id, string userId);
    }

    public class ClsMainCategories : IMainCategories
    {
        private readonly AppDbContext _Data;

        public ClsMainCategories(AppDbContext data)
        {
            _Data = data;
        }

        public async Task<PagedResult<VmMainCategory>> GetAllAsync(string? search = null, bool? isActive = null, int pageNumber = 1, int pageSize = 5)
        {
            var query = _Data.MainCategories.AsNoTracking().AsQueryable();

            // 1. الفلترة بالحالة (isActive)
            // إذا كانت القيمة null، فهذا يعني "الكل" (all)
            if (isActive.HasValue)
            {
                query = query.Where(a => a.IsActive == isActive.Value);
            }

            // 2. الفلترة بالبحث
            if (!string.IsNullOrEmpty(search))
            {
                search = search.Trim().ToLower();
                query = query.Where(a =>
                    a.Name.ToLower().Contains(search) ||
                    a.SubCategories.Any(s => s.Name.ToLower().Contains(search))
                );
            }

            // 3. حساب إجمالي العدد
            var totalCount = await query.CountAsync();

            // 4. الترتيب والتقسيم والتحويل لـ ViewModel
            var data = await query
                .OrderByDescending(a => a.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(a => new VmMainCategory
                {
                    Id = a.ID,
                    Name = a.Name,
                    Icon = a.Icon,
                    IsActive = a.IsActive,
                    SubCategories = a.SubCategories.Select(s => new VmSubCategory
                    {
                        Name = s.Name,
                        Icon = s.Icon,
                    }).ToList()
                })
                .ToListAsync();

            return new PagedResult<VmMainCategory>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }
        public async Task<VmMainCategoryDetails?> GetCategoryDetailsAsync(int id)
        {
            return await _Data.MainCategories
                .AsNoTracking()
                .Where(a => a.ID == id)
                .Select(a => new VmMainCategoryDetails
                {
                    Id = a.ID,
                    Name = a.Name,
                    Icon = a.Icon,
                    IsActive = a.IsActive,
                    // تتبع الفئة الرئيسية
                    CreatedBy = a.CreatedByUser.FullName,
                    CreatedById = a.CreatedByUserId,
                    CreatedAt = a.CreatedAt,
                    LastModifiedBy = a.UpdatedByUser != null ? a.UpdatedByUser.FullName : null,
                    LastModifiedById = a.UpdatedByUserId,
                    LastModifiedAt = a.UpdatedAt,
                    SubCategories = a.SubCategories.Select(s => new VmSubCategoryDetails
                    {
                        Id = s.ID,
                        Name = s.Name,
                        Icon = s.Icon,
                        IsActive = s.IsActive,
                        CreatedBy = s.CreatedByUser.FullName,
                        CreatedById = s.CreatedByUserId,
                        CreatedAt = s.CreatedAt,
                        LastModifiedBy = s.UpdatedByUser != null ? s.UpdatedByUser.FullName : null,
                        LastModifiedById = s.UpdatedByUserId,
                        LastModifiedAt = s.UpdatedAt
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }

        public async Task<OperationResult<TbMainCategory>> SaveAsync(VmMainCategoryRequest model, string userId)
        {
            using var transaction = await _Data.Database.BeginTransactionAsync();
            try
            {
                TbMainCategory mainCategory;
                string message;

                if (model.ID == 0)
                {
                    // 1. إضافة الفئة الرئيسية
                    mainCategory = new TbMainCategory
                    {
                        Name = model.Name,
                        Icon = model.Icon,
                        IsActive = model.IsActive,
                        IsDeleted = false,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId
                    };
                    await _Data.MainCategories.AddAsync(mainCategory);
                    await _Data.SaveChangesAsync(); // نحتاج الـ ID للفئات الفرعية
                    message = "تمت إضافة الفئة الرئيسية وفئاتها الفرعية بنجاح.";
                }
                else
                {
                    // 2. تعديل الفئة الرئيسية
                    mainCategory = await _Data.MainCategories
                        .FirstOrDefaultAsync(x => x.ID == model.ID && !x.IsDeleted);

                    if (mainCategory == null) return OperationResult<TbMainCategory>.Fail("الفئة غير موجودة.");

                    mainCategory.Name = model.Name;
                    mainCategory.Icon = model.Icon;
                    mainCategory.IsActive = model.IsActive;
                    mainCategory.UpdatedAt = DateTimeHelper.NowInEgypt();
                    mainCategory.UpdatedByUserId = userId;
                    message = "تم تحديث البيانات بنجاح.";
                }

                // 3. معالجة الفئات الفرعية (Logic لصور الواجهة)
                foreach (var subVm in model.SubCategories)
                {
                    if (subVm.ID == 0)
                    {
                        // إضافة فئة فرعية جديدة
                        await _Data.SubCategories.AddAsync(new TbSubCategory
                        {
                            MainCategoryID = mainCategory.ID,
                            Name = subVm.Name,
                            Icon = subVm.Icon,
                            IsActive = subVm.IsActive,
                            CreatedAt = DateTimeHelper.NowInEgypt(),
                            CreatedByUserId = userId
                        });
                    }
                    else
                    {
                        // تعديل فئة فرعية موجودة
                        var subData = await _Data.SubCategories.FindAsync(subVm.ID);
                        if (subData != null)
                        {
                            subData.Name = subVm.Name;
                            subData.Icon = subVm.Icon;
                            subData.IsActive = subVm.IsActive;
                        }
                    }
                }

                await _Data.SaveChangesAsync();
                await transaction.CommitAsync();

                return OperationResult<TbMainCategory>.Pass(mainCategory, message);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return OperationResult<TbMainCategory>.Fail($"خطأ: {ex.Message}");
            }
        }
        public async Task<OperationResult<TbMainCategory>> DeleteAsync(int id, string userId)
        {
            var data = await _Data.MainCategories.FirstOrDefaultAsync(x => x.ID == id && !x.IsDeleted);

            if (data == null)
            {
                return OperationResult<TbMainCategory>.Fail("الفئة الرئيسية غير موجودة.");
            }

            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId;

            await _Data.SaveChangesAsync();
            return OperationResult<TbMainCategory>.Pass(data, "تم حذف الفئة الرئيسية بنجاح.");
        }
    }
}