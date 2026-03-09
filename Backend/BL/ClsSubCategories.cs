using BL.Data;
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
    public interface ISubCategories
    {
        Task<List<TbSubCategory>> GetAllAsync();
        Task<List<TbSubCategory>> GetSubAsync_By_MainCat_Id(int MainCat_Id);
        Task<TbSubCategory?> GetByIdAsync(int id);
        Task<OperationResult<TbSubCategory>> SaveAsync(TbSubCategory model, string userId);
        Task<OperationResult<TbSubCategory>> DeleteAsync(int id, string userId);
    }

    public class ClsSubCategories : ISubCategories
    {
        private readonly AppDbContext _data;

        public ClsSubCategories(AppDbContext data)
        {
            _data = data;
        }

        public async Task<List<TbSubCategory>> GetAllAsync()
        {
            return await _data.SubCategories
                .AsNoTracking()
                .Where(x => !x.IsDeleted)
                .ToListAsync();
        }

        public async Task<TbSubCategory?> GetByIdAsync(int id)
        {
            return await _data.SubCategories
                .FirstOrDefaultAsync(x => x.ID == id && !x.IsDeleted);
        }

        public async Task<OperationResult<TbSubCategory>> SaveAsync(TbSubCategory model, string userId)
        {
            string message = "";

            if (model.ID == 0)
            {
                model.IsDeleted = false;
                model.CreatedAt = DateTimeHelper.NowInEgypt();
                model.CreatedByUserId = userId; 

                await _data.SubCategories.AddAsync(model);
                message = "تمت إضافة الفئة الفرعية بنجاح.";
            }
            else
            {
                var data = await _data.SubCategories
                    .FirstOrDefaultAsync(x => x.ID == model.ID && !x.IsDeleted);

                if (data == null)
                {
                    return OperationResult<TbSubCategory>.Fail("الكائن غير موجود للتحديث.");
                }

                data.Name = model.Name;
                data.Icon = model.Icon;
                data.MainCategoryID = model.MainCategoryID;
                data.IsActive = model.IsActive;

                data.UpdatedAt = DateTimeHelper.NowInEgypt();
                data.UpdatedByUserId = userId; 

                message = "تم تحديث الفئة الفرعية بنجاح.";
                model = data; 
            }

            await _data.SaveChangesAsync();
            return OperationResult<TbSubCategory>.Pass(model, message);
        }

        public async Task<OperationResult<TbSubCategory>> DeleteAsync(int id, string userId)
        {
            var data = await _data.SubCategories
                .FirstOrDefaultAsync(x => x.ID == id && !x.IsDeleted);

            if (data == null)
            {
                return OperationResult<TbSubCategory>.Fail("الفئة الفرعية غير موجودة.");
            }

            
            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId; 

            await _data.SaveChangesAsync();

            return OperationResult<TbSubCategory>.Pass(data, "تم الحذف بنجاح");
        }

        public async Task<List<TbSubCategory>> GetSubAsync_By_MainCat_Id(int MainCat_Id)
        {
            return await _data.SubCategories
                .AsNoTracking()
                .Where(x => x.MainCategoryID == MainCat_Id && !x.IsDeleted)
                .ToListAsync();
        }
    }
}