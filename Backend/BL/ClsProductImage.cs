using BL.Data;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL
{
    public enum DeleteScope { Product, Variant }
    public interface IProductImage
    {
        Task<TbProductImage> GetImageByIdAsync(int ImageId);
        Task<List<TbProductImage>> GetAllImageBy_productId_Or_VariantID_Async(int id, DeleteScope Scope);
        Task<OperationResult<TbProductImage>> AddVariantImageAsync(int VariantId, string UrlImage, string userId);
        Task<OperationResult<TbProductImage>> SetMainVariantImageAsync(int VariantId, int imageId, string userId);
        Task<OperationResult<TbProductImage>> DeleteImageByIdAsync(int imageId, string userId);
        Task<OperationResult<List<TbProductImage>>> DeleteAllImageBy_productId_Or_VariantID_Async(int id, DeleteScope Scope, string userId);
    }
    public class ClsProductImage : IProductImage
    {
        private readonly AppDbContext _data;
        public ClsProductImage(AppDbContext data)
        {
            _data = data;
        }

        public async Task<OperationResult<TbProductImage>> AddVariantImageAsync(int VariantId, string UrlImage, string userId)
        {
            bool isFoundImage = await _data.ProductImages.AnyAsync(i => i.ProductVariantID == VariantId);

            var newImage = new TbProductImage()
            {
                ProductVariantID = VariantId,
                ImageUrl = UrlImage,
                IsMain = !isFoundImage,
                CreatedAt = DateTimeHelper.NowInEgypt(),
                CreatedByUserId = userId 
            };

            _data.ProductImages.Add(newImage);
            await _data.SaveChangesAsync();
            return OperationResult<TbProductImage>.Pass(newImage, "تم اضافة الصوره بنجاح.");
        }

        public async Task<OperationResult<List<TbProductImage>>> DeleteAllImageBy_productId_Or_VariantID_Async(int id, DeleteScope Scope, string userId)
        {
            var ListImagesToDelete = await GetAllImageBy_productId_Or_VariantID_Async(id, Scope);

            if (ListImagesToDelete.Count == 0)
            {
                return OperationResult<List<TbProductImage>>.Fail("هذه البيانات غير موجودة للحذف.");
            }

            _data.RemoveRange(ListImagesToDelete);
            await _data.SaveChangesAsync();
            return OperationResult<List<TbProductImage>>.Pass(ListImagesToDelete, "تم الحذف بنجاح.");
        }

        public async Task<OperationResult<TbProductImage>> DeleteImageByIdAsync(int imageId, string userId)
        {
            var image = await this.GetImageByIdAsync(imageId);
            if (image == null)
            {
                return OperationResult<TbProductImage>.Fail("هذه البيانات غير موجودة للحذف.");
            }

            _data.ProductImages.Remove(image);
            await _data.SaveChangesAsync();
            return OperationResult<TbProductImage>.Pass(image, "تم حذف الصوره بنجاح.");
        }

        public async Task<List<TbProductImage>> GetAllImageBy_productId_Or_VariantID_Async(int id, DeleteScope Scope)
        {
            var data = _data.ProductImages.AsQueryable();
            if (Scope == DeleteScope.Product)
            {
                data = data.Where(i => i.ProductVariant.ProductID == id);
            }
            else
            {
                data = data.Where(i => i.ProductVariantID == id);
            }
            return await data.ToListAsync();
        }

        public async Task<TbProductImage> GetImageByIdAsync(int ImageId)
        {
            return await _data.ProductImages.FirstOrDefaultAsync(i => i.ID == ImageId);
        }

        public async Task<OperationResult<TbProductImage>> SetMainVariantImageAsync(int VariantId, int imageId, string userId)
        {
            var images = await _data.ProductImages.Where(i => i.ProductVariantID == VariantId).ToListAsync();
            if (!images.Any())
            {
                return OperationResult<TbProductImage>.Fail("هذه البيانات غير موجودة للتعديل.");
            }

            foreach (var img in images)
            {
                img.IsMain = (img.ID == imageId);
                img.UpdatedAt = DateTimeHelper.NowInEgypt();
                img.UpdatedByUserId = userId; 
            }

            await _data.SaveChangesAsync();
            return OperationResult<TbProductImage>.Pass(null, "تم تعين الصورة افتراضية بنجاح.");
        }
    }
}
