using BL.Data;
using BL.Model;
using BL.Model.Brand;
using BL.Model.Brand.Details;
using BL.Model.Brand.Request;
using BL.Model.OptionCategoriesForBrand;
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
    public interface IBrand
    {
        Task<VmBrandDetails?> GetByIdAsync(int id);
        //Task<List<VmLookup>> GetAllAsync_By_Category_Id(int Sub_Category_Id);
        Task<PagedResult<VmBrandTable>> GetAllAsync(string? search, bool? isActive, int pageNumber, int pageSize);
        Task<List<VmMainCategoryForBrand>> GetSubCategoryOptionsAsync();

        Task<OperationResult<TbBrand>> SaveAsync(BrandFormRequest request, string userId);
        Task<OperationResult<TbBrand>> DeleteAsync(int id, string userId);
    }

    public class ClsBrand : IBrand
    {
        private readonly AppDbContext _Data;
        private readonly IImageService _imageService;

        public ClsBrand(AppDbContext data, IImageService imageService)
        {
            _Data = data;
            _imageService = imageService;
        }

        public async Task<VmBrandDetails?> GetByIdAsync(int id)
        {
            return await _Data.Brands
                .AsNoTracking() // أداء أسرع لأننا بنعرض فقط
                .Where(a => a.ID == id)
                .Select(brand => new VmBrandDetails
                {
                    Id = brand.ID,
                    Name = brand.Name,
                    Description = brand.Description,
                    LogoUrl = brand.LogoUrl, // الحقل اللي فيه مسار الصورة
                    IsActive = brand.IsActive,
                    CreatedBy = brand.CreatedByUser.FullName, // فرضاً إن اسم المستخدم في حقل FullName
                    CreatedById = brand.CreatedByUserId,
                    CreatedAt = brand.CreatedAt,

                    LastModifiedBy = brand.UpdatedByUser != null ? brand.UpdatedByUser.FullName : null,
                    LastModifiedById = brand.UpdatedByUserId,
                    LastModifiedAt = brand.UpdatedAt,

                    // تحويل الـ SubCategories لكائنات خفيفة (ID و Name فقط)
                    SubCategories = brand.SubCategories.Select(sub => new VmSubCategoryItem
                    {
                        Id = sub.ID,
                        Name = sub.Name
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }

        public async Task<PagedResult<VmBrandTable>> GetAllAsync(string? search, bool? isActive, int pageNumber, int pageSize)
        {
            var query = _Data.Brands.AsNoTracking().AsQueryable();

            // 1. الفلترة (كما فعلنا سابقاً)
            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(a => a.Name.Contains(search) || (a.Description != null && a.Description.Contains(search)));
            }

            if (isActive.HasValue)
            {
                query = query.Where(a => a.IsActive == isActive.Value);
            }

            // 2. حساب العدد الإجمالي قبل الـ Pagination
            int totalCount = await query.CountAsync();

            // 3. تطبيق الـ Pagination (Skip & Take)
            var data = await query
                .OrderByDescending(a => a.CreatedAt)
                .Skip((pageNumber - 1) * pageSize) // تخطي العناصر السابقة
                .Take(pageSize).Select(b => new VmBrandTable
                {
                    Id=b.ID,
                    Name=b.Name,
                    Description=b.Description,
                    LogoUrl=b.LogoUrl,
                    IsActive = b.IsActive,


                })                // جلب عناصر الصفحة الحالية فقط
                .ToListAsync();

            // 4. إرجاع النتيجة في كلاس PagedResult
            return new PagedResult<VmBrandTable>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }

        public async Task<OperationResult<TbBrand>> SaveAsync(BrandFormRequest request, string userId)
        {
            string logoUrl = null;
            if (request.Logo != null)
            {
                logoUrl = _imageService.UploadImage(request.Logo, "BrandImage");
            }
            var selectedSubCategories = await _Data.SubCategories
                .Where(s => request.SubCategoryIds.Contains(s.ID))
                .ToListAsync();

            TbBrand brand;
            if (request.Id == 0 || request.Id == null)
            {
                brand = new TbBrand
                {
                    Name = request.Name,
                    Description = request.Description,
                    IsActive = request.IsActive,
                    LogoUrl = logoUrl,
                    CreatedAt = DateTimeHelper.NowInEgypt(),
                    CreatedByUserId = userId,
                    SubCategories = selectedSubCategories
                };
                await _Data.Brands.AddAsync(brand);
            }
            else
            {
                brand = await _Data.Brands.Include(b => b.SubCategories)
                    .FirstOrDefaultAsync(b => b.ID == request.Id);

                if (brand == null) return OperationResult<TbBrand>.Fail("الماركة غير موجودة.");

                brand.Name = request.Name;
                brand.Description = request.Description;
                brand.IsActive = request.IsActive;
                brand.UpdatedAt = DateTimeHelper.NowInEgypt();
                brand.UpdatedByUserId = userId;

                // تحديث الصورة فقط إذا تم رفع صورة جديدة
                if (!string.IsNullOrEmpty(logoUrl))
                {
                    brand.LogoUrl = logoUrl;
                }

                // تحديث الفئات
                brand.SubCategories.Clear();
                foreach (var sub in selectedSubCategories) brand.SubCategories.Add(sub);
            }

            await _Data.SaveChangesAsync();
            return OperationResult<TbBrand>.Pass(brand, "تمت العملية بنجاح.");
        }
        public async Task<OperationResult<TbBrand>> DeleteAsync(int id, string userId)
        {
            var data = await _Data.Brands.FindAsync(id);
            if (data == null)
            {
                return OperationResult<TbBrand>.Fail("الماركة غير موجودة.");
            }

            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId;

            await _Data.SaveChangesAsync();
            return OperationResult<TbBrand>.Pass(data, "تم حذف الماركة بنجاح.");
        }

        //public async Task<List<VmLookup>> GetAllAsync_By_Category_Id(int Sub_Category_Id)
        //{
        //    return await _Data.Brands
        //        .AsNoTracking()
        //        .Where(a => a.SubCategories.Any(s => s.ID == Sub_Category_Id)).Select(a => new VmLookup
        //        {
        //            Id = a.ID,
        //            Name = a.Name

        //        })
        //        .ToListAsync();
        //}

        public async Task<List<VmMainCategoryForBrand>> GetSubCategoryOptionsAsync()
        {
            return await _Data.SubCategories.AsNoTracking().Select(s => new
            {
                SubId = s.ID,
                SubName = s.Name,
                SubIcon = s.Icon,
                MainName = s.MainCategory.Name,
                MainIcon = s.MainCategory.Icon
            }).GroupBy(x => new { x.MainName, x.MainIcon })
             .Select(g => new VmMainCategoryForBrand()
             {
                 MainCategoryName = g.Key.MainName,
                 MainCategoryIcon = g.Key.MainIcon,
                 SubCategories = g.Select(s => new VmSubCategoryOption()
                 {
                     Id = s.SubId,
                     Name = s.SubName,
                     Icon = s.SubIcon
                 }).ToList()
             }).ToListAsync();

        }

    }
}
