using BL.Data;
using BL.Model.Product___Variant___Image.Product.Edit_Model;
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
    public interface IProductVariant
    {
        Task<TbProductVariant> GetVariantByIdAsync(int id);
        Task<OperationResult<TbProductVariant>> SaveVariantAsync(EditProductVariant model,int ProductId,  string userId);
        Task<OperationResult<TbProductVariant>> DeleteVariantAsync(int id, string userId);
    }

    public class ClsProductVariant : IProductVariant
    {
        private readonly AppDbContext _data;
        private readonly IProduct _productService; 
        private readonly IImageService _imageService;

        public ClsProductVariant(AppDbContext data, IProduct productService, IImageService imageService)
        {
            _data = data;
            _productService = productService;
            _imageService = imageService;
        }
        public async Task<TbProductVariant> GetVariantByIdAsync(int id)
        {
            return await _data.ProductVariants
                .Include(p => p.Properties)
                .Include(i => i.Images)
                .FirstOrDefaultAsync(a => a.ID == id && !a.IsDeleted);
        }

        public async Task<OperationResult<TbProductVariant>> SaveVariantAsync(EditProductVariant model, int productId, string userId)
        {
            string message = "";

            // 1. جلب بيانات المنتج والضريبة
            var productData = await _data.Products.FirstOrDefaultAsync(p => p.ID == productId);
            if (productData == null) return OperationResult<TbProductVariant>.Fail("المنتج الأساسي غير موجود.");

            var tax = await _data.Taxes.AsNoTracking().FirstOrDefaultAsync(t => t.ID == productData.TaxID);
            decimal taxPercentage = tax?.Percentage ?? 0;

            TbProductVariant variant;

            if (model.Id == 0) // حالة الإضافة
            {
                variant = new TbProductVariant
                {
                    ProductID = productId,
                    SKU = model.Sku,
                    Color = model.Color,
                    Price = model.Price,
                    DiscountPercent = model.DiscountPercent,
                    IsActive = true,
                    CreatedAt = DateTimeHelper.NowInEgypt(),
                    CreatedByUserId = userId,

                    Properties = model.Properties.Select(p => new TbProductVariantProperty
                    {
                        Title = p.Title,
                        Value = p.Value,
                        CreatedAt = DateTimeHelper.NowInEgypt()
                    }).ToList(),

                    Images = model.Images?.Select(i => new TbProductImage
                    {
                        ImageUrl = _imageService.UploadImage(i.File, "VariantImage"),
                        IsMain = i.IsMain,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId
                    }).ToList() ?? new List<TbProductImage>()
                };

                await _data.ProductVariants.AddAsync(variant);
                message = "تمت إضافة تفاصيل المنتج بنجاح.";
            }
            else // حالة التعديل
            {
                variant = await _data.ProductVariants
                    .Include(v => v.Properties)
                    .Include(v => v.Images) // تأكد من عمل Include للصور إذا أردت تعديلها
                    .FirstOrDefaultAsync(v => v.ID == model.Id);

                if (variant == null) return OperationResult<TbProductVariant>.Fail("البيانات غير موجودة.");

                variant.SKU = model.Sku;
                variant.Color = model.Color;
                variant.Price = model.Price;
                variant.DiscountPercent = model.DiscountPercent;
                variant.UpdatedAt = DateTimeHelper.NowInEgypt();
                variant.UpdatedByUserId = userId;

                // تحديث الخصائص
                _data.ProductVariantProperties.RemoveRange(variant.Properties);
                variant.Properties = model.Properties.Select(p => new TbProductVariantProperty
                {
                    Title = p.Title,
                    Value = p.Value,
                    CreatedAt = DateTimeHelper.NowInEgypt()
                }).ToList();

                // (اختياري) تحديث الصور إذا تم إرسال صور جديدة
                if (model.Images != null && model.Images.Any())
                {
                    // منطق مسح الصور القديمة أو إضافة الجديد حسب سياسة السيستم عندك
                }

                message = "تم تحديث تفاصيل المنتج بنجاح.";
            }

            // 2. تطبيق الحسابات المالية باستخدام الميثود الموحدة
            _productService.RecalculateVariantPrices(variant, taxPercentage);

            // 3. الحفظ أولاً لضمان وجود البيانات في الداتابيز قبل حساب المتركس
            await _data.SaveChangesAsync();

            // 4. تحديث إحصائيات المنتج الأب
            await _productService.RefreshProductMetrics(productId);

            // 5. حفظ نهائي لقيم المتركس في جدول المنتجات
            await _data.SaveChangesAsync();

            return OperationResult<TbProductVariant>.Pass(variant, message);
        }        //public async Task<OperationResult<TbProductVariant>> SaveVariantAsync1(EditProductVariant model, int ProductId, string userId)
                 //{
                 //    string message = "";

        //    if (model.ID == 0)
        //    {


        //        var variant = new TbProductVariant()
        //        {
        //            ID = model.Id,
        //            SKU = model.Sku,
        //            Color = model.Color,
        //            Price = model.Price,
        //            DiscountPercent = model.DiscountPercent,
        //            DiscountPrice = model.DiscountPrice,
        //            UpdatedAt = DateTimeHelper.NowInEgypt(),
        //            UpdatedByUserId = User.GetId(),

        //            Properties = model.Properties.Select(p => new TbProductVariantProperty()
        //            {
        //                CreatedAt = DateTimeHelper.NowInEgypt(),
        //                IsActive = true,
        //                IsDeleted = false,
        //                Title = p.Title,
        //                Value = p.Value,
        //            }).ToList()
        //        };

        //        if (model.Images != null)
        //        {
        //            variant.Images = model.Images.Select(i => new TbProductImage()
        //            {
        //                IsActive = true,
        //                IsDeleted = false,
        //                ImageUrl = _imageService.UploadImage(i.File, "VariantImage"),
        //                IsMain = i.IsMain,
        //                CreatedAt = DateTimeHelper.NowInEgypt(),
        //                CreatedByUserId = User.GetId()
        //            }).ToList();
        //        }


        //        model.ProductID = ProductId;
        //        model.CreatedAt = DateTimeHelper.NowInEgypt();
        //        model.CreatedByUserId = userId;
        //        model.IsDeleted = false;

        //        await _data.ProductVariants.AddAsync(model);
        //        message = "تمت إضافة تفاصيل المنتج بنجاح.";
        //    }
        //    else
        //    {
        //        var data = await _data.ProductVariants
        //            .Include(p => p.Properties)
        //            .FirstOrDefaultAsync(v => v.ID == model.ID && !v.IsDeleted);

        //        if (data == null)
        //        {
        //            return OperationResult<TbProductVariant>.Fail("هذه البيانات غير موجودة للتعديل.");
        //        }

        //        data.SKU = model.Sku;
        //        data.Color = model.Color;
        //        data.Price = model.Price;
        //        data.DiscountPercent = model.DiscountPercent;
        //        data.DiscountPrice = model.DiscountPrice;
        //        data.IsActive = model.IsActive;

        //        data.UpdatedAt = DateTimeHelper.NowInEgypt();
        //        data.UpdatedByUserId = userId; 

        //        _data.ProductVariantProperties.RemoveRange(data.Properties);
        //        data.Properties = model.Properties;

        //        message = "تم تحديث تفاصيل المنتج بنجاح.";
        //        model = data; 
        //    }

        //    await _data.SaveChangesAsync();
        //    await _productService.RefreshProductMetrics(ProductId);
        //    return OperationResult<TbProductVariant>.Pass(model, message);
        //}

        public async Task<OperationResult<TbProductVariant>> DeleteVariantAsync(int id, string userId)
        {
            await using var transaction = await _data.Database.BeginTransactionAsync();

            var data = await _data.ProductVariants
                .FirstOrDefaultAsync(v => v.ID == id);

            if (data == null)
                return OperationResult<TbProductVariant>.Fail("البيانات غير موجودة.");

            int productId = data.ProductID;

            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId;

            await _data.SaveChangesAsync();          // 1️⃣ حذف الـ Variant

            await _productService.RefreshProductMetrics(productId);

            await _data.SaveChangesAsync();          // 2️⃣ حفظ تحديث المنتج

            await transaction.CommitAsync();         // 🔥 لازم يتنادى لو كله تمام

            return OperationResult<TbProductVariant>.Pass(data, "تم الحذف بنجاح.");
        }
    }
}