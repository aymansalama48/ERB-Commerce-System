using BL.Data;
using BL.Model.Product___Variant___Image.Product;
using BL.Model.Product___Variant___Image.Product.Details;
using BL.Model.Product___Variant___Image.Product.Edit_Model;
using BL.Model.Product___Variant___Image.Product.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static System.Net.Mime.MediaTypeNames;

namespace BL
{
    public interface IProduct
    {
        Task<VmProductDetails> GetByIdAsync(int id);
        Task<PagedResult<VmProductTableItem>> GetFilteredAsync(ProductFilterRequest filter);
        Task<List<object>> SearchProductsWithVariantsAsync(string searchTerm);
        Task<OperationResult<TbProduct>> SaveAsync(CreateProductRequest request, string userId);
        //Task<OperationResult<TbProduct>> SaveAsync(TbProduct model, string userId);
        Task<OperationResult<TbProduct>> EditMainAsync(EditBasicInfoProduct model, int ProductId, string userId);
        Task<OperationResult<TbProduct>> UpdateCategoryAndBrandAsync(int ProductId, int SupCategoryId, int BrandId, string userId);
        Task<OperationResult<TbProduct>> UpdateMainImageAsync(int ProductId, string MainImageUrl, string userId);
        Task<OperationResult<TbProduct>> DeleteAsync(int id, string userId);
        Task RefreshProductMetrics(int productId, bool saveChanges = false);
        Task UpdateProductTaxLogicInternal(int? taxId, List<TbProductVariant> variants);
        void RecalculateVariantPrices(TbProductVariant variant, decimal taxPercentage);

        Task<string?> GetProductMainImageUrlAsync(int id);
    }
    public class ClsProduct : IProduct
    {
        private readonly AppDbContext _data;
        private readonly IImageService _imageService;

        public ClsProduct(AppDbContext data, IImageService imageService)
        {
            _data = data;
            _imageService = imageService;
        }
        public async Task<List<object>> SearchProductsWithVariantsAsync(string searchTerm)
        {
            // 1. الاستعلام الأساسي مع فلترة المحذوف
            var query = _data.Products.Where(p => !p.IsDeleted);

            // 2. تطبيق البحث لو موجود أو جلب آخر 5 منتجات
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(p => p.NameAR.Contains(searchTerm) || p.NameEN.Contains(searchTerm))
                             .Take(10);
            }
            else
            {
                query = query.OrderByDescending(p => p.ID).Take(5);
            }

            // 3. الـ Projection: اختيار الحقول المطلوبة فقط (الأداء)
            return await query
                .Select(p => new
                {
                    p.ID,
                    p.NameAR,
                    p.MainImageUrl, // لينك الصورة
                    Variants = p.Variants.Select(v => new
                    {
                        v.ID,
                        v.Color,    // اسم الفارينت (لون/مقاس) للبحث الثاني
                        v.PurchasePrice // السعر عشان يظهر تلقائياً للفرونت
                    }).ToList()
                })
                .AsNoTracking()
                .Cast<object>() // عشان يتوافق مع نوع إرجاع List<object>
                .ToListAsync();
        }
        public async Task<PagedResult<VmProductTableItem>> GetFilteredAsync(ProductFilterRequest filter)
        {
            // 1. استعلام رشيق جداً
            var query = _data.Products.AsNoTracking().AsQueryable();

            // 2. الفلترة بالاسم والـ SKU
            if (!string.IsNullOrEmpty(filter.Name))
                query = query.Where(p => p.NameAR.Contains(filter.Name) || p.NameEN.Contains(filter.Name));

            if (!string.IsNullOrEmpty(filter.SKU))
                query = query.Where(p => p.Variants.Any(v => v.SKU.Contains(filter.SKU)));

            // 3. الفلترة بالتصنيفات والبراند
            if (filter.MainCategoryId.HasValue)
                query = query.Where(p => p.SubCategory.MainCategoryID == filter.MainCategoryId);

            if (filter.SubCategoryId.HasValue)
                query = query.Where(p => p.SubCategoryID == filter.SubCategoryId);

            if (filter.BrandId.HasValue)
                query = query.Where(p => p.BrandID == filter.BrandId);

            // 4. الفلترة بالحالة
            if (filter.IsActive.HasValue)
                query = query.Where(p => p.IsActive == filter.IsActive);

            // 5. فلترة التاريخ
            if (filter.StartDate.HasValue)
                query = query.Where(p => p.CreatedAt >= filter.StartDate);

            if (filter.EndDate.HasValue)
            {
                var endOfDay = filter.EndDate.Value.Date.AddDays(1).AddTicks(-1);
                query = query.Where(p => p.CreatedAt <= endOfDay);
            }

            // 6. الفلترة بالسعر
            if (filter.MinPrice.HasValue)
                query = query.Where(p => p.MinPrice >= filter.MinPrice);

            if (filter.MaxPrice.HasValue)
                query = query.Where(p => p.MaxPrice <= filter.MaxPrice);

            // 7. فلترة المخزون
            if (!string.IsNullOrEmpty(filter.StockStatus) && filter.StockStatus != "all")
            {
                query = filter.StockStatus switch
                {
                    "available" => query.Where(p => p.TotalStock > 0),
                    "low" => query.Where(p => p.TotalStock > 0 && p.TotalStock < 5),
                    "out" => query.Where(p => p.TotalStock <= 0),
                    _ => query
                };
            }

            // 8. الترتيب
            query = filter.SortBy switch
            {
                "priceHigh" => query.OrderByDescending(p => p.MaxPrice),
                "priceLow" => query.OrderBy(p => p.MinPrice),
                "oldest" => query.OrderBy(p => p.CreatedAt),
                _ => query.OrderByDescending(p => p.CreatedAt),
            };

            // 9. حساب الإجمالي (قبل الـ Skip والـ Take)
            var totalCount = await query.CountAsync();

            // 10. تنفيذ الـ Pagination و الـ Select النهائي
            var data = await query
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(p => new VmProductTableItem
                {
                    Id = p.ID,
                    NameAR = p.NameAR,
                    NameEN = p.NameEN,
                    MainImageUrl = p.MainImageUrl,
                    CategoryPath = p.SubCategory.MainCategory.Name + " > " + p.SubCategory.Name,
                    BrandName = p.Brand.Name,
                    Price = p.MinPrice,
                    TotalStock = p.TotalStock,
                    IsActive = p.IsActive
                })
                .ToListAsync();

            // 11. إرجاع الكلاس الموحد PagedResult
            return new PagedResult<VmProductTableItem>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = filter.PageNumber,
                PageSize = filter.PageSize
            };
        }



        public async Task<VmProductDetails> GetByIdAsync(int id)
        {
            return await _data.Products
                .AsNoTracking()
                .Where(p => p.ID == id) // الـ IsDeleted مفلتر جلوبال عندك
                .Select(p => new VmProductDetails
                {
                    Id = p.ID,
                    NameAR = p.NameAR,
                    NameEN = p.NameEN,
                    Description = p.Description,
                    IsActive = p.IsActive,
                    TaxID = p.TaxID,
                    MainImageUrl = p.MainImageUrl,

                    // الرقابة
                    CreatedBy = p.CreatedByUser.FullName,
                    CreatedById = p.CreatedByUserId,
                    CreatedAt = p.CreatedAt,
                    LastModifiedBy = p.UpdatedByUser != null ? p.UpdatedByUser.FullName : null,
                    LastModifiedById = p.UpdatedByUserId,
                    LastModifiedAt = p.UpdatedAt,

                    // التصنيفات
                    SubCategory = new VmProductCategoryInfo
                    {
                        Id = p.SubCategory.ID,
                        NameAR = p.SubCategory.Name,
                        MainCategory = new VmProductMainCategoryInfo
                        {
                            Id = p.SubCategory.MainCategory.ID,
                            NameAR = p.SubCategory.MainCategory.Name
                        }
                    },
                    Brand = new VmProductBrandInfo
                    {
                        Id = p.Brand.ID,
                        NameAR = p.Brand.Name
                    },

                    // المتغيرات
                    ProductVariants = p.Variants.Select(v => new VmProductVariantDetails
                    {
                        Id = v.ID,
                        Sku = v.SKU,
                        Color = v.Color,
                        PurchasePrice = v.PurchasePrice,
                        Price = v.Price,
                        DiscountPrice = v.DiscountPrice,
                        DiscountPercent = v.DiscountPercent,
                        Stock = v.Stock,
                        CreatedBy = v.CreatedByUser.FullName,
                        CreatedById = v.CreatedByUserId,      // إضافة الـ ID
                        CreatedAt = v.CreatedAt,

                        FinalPrice = v.FinalPrice,
                        LastModifiedBy = v.UpdatedByUser != null ? v.UpdatedByUser.FullName : null,
                        LastModifiedById = v.UpdatedByUserId, // إضافة الـ ID
                        LastModifiedAt = v.UpdatedAt,

                        ProductVariantImages = v.Images.Select(img => new VmVariantImage
                        {
                            Id = img.ID,
                            ImageUrl = img.ImageUrl,
                            IsMain = img.IsMain
                        }).ToList(),
                        ProductVariantProperties = v.Properties.Select(prop => new VmVariantProperty
                        {
                            Id = prop.ID,
                            Title = prop.Title,
                            Value = prop.Value
                        }).ToList()
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }


        public async Task<OperationResult<TbProduct>> SaveAsync(CreateProductRequest request, string userId)
        {
            // 1. جلب بيانات الضريبة من القاعدة للتأكد من النسبة الصحيحة
            var tax = await _data.Taxes.FirstOrDefaultAsync(t => t.ID == request.TaxID && !t.IsDeleted);
            decimal taxPercentage = tax?.Percentage ?? 0; // إذا لم توجد ضريبة، النسبة 0

            var product = new TbProduct
            {
                NameAR = request.NameAR,
                NameEN = request.NameEN,
                Description = request.Description,
                SubCategoryID = request.SubCategoryID,
                BrandID = request.BrandID,
                TaxID = request.TaxID,
                IsActive = request.IsActive,
                IsDeleted = false,
                CreatedAt = DateTimeHelper.NowInEgypt(),
                CreatedByUserId = userId,
                MainImageUrl = _imageService.UploadImage(request.MainImage, "ProductImage"),

                Variants = request.Variants.Select(v =>
                {

                    // --- حسابات السيرفر (Logic) مع معالجة الـ Null ---
                    decimal originalPrice = v.Price;
                    decimal discountPercent = v.DiscountPercent.GetValueOrDefault(0); // لو null اعتبره 0

                    // حساب الخصم
                    decimal discountAmount = originalPrice * (discountPercent / 100);
                    decimal priceAfterDiscount = originalPrice - discountAmount;

                    // حساب الضريبة (اختياري لو محتاج تخزنها)
                    decimal taxAmount = priceAfterDiscount * (taxPercentage / 100);
                    decimal finalPriceWithTax = priceAfterDiscount + taxAmount;
                    // ------------------------------

                    return new TbProductVariant
                    {
                        SKU = v.SKU,
                        Color = v.Color,
                        Price = originalPrice, // السعر الأساسي
                        DiscountPercent = discountPercent,
                        DiscountPrice = priceAfterDiscount, // السعر المحسوب بعد الخصم

                        // لو عندك حقول في الـ Entity لقيمة الضريبة أو السعر النهائي:
                        TaxAmount = taxAmount,
                        FinalPrice = finalPriceWithTax,

                        IsActive = true,
                        IsDeleted = false,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        CreatedByUserId = userId,

                        Properties = v.Properties.Select(p => new TbProductVariantProperty
                        {
                            Title = p.Title,
                            Value = p.Value,
                            IsActive = true,
                            IsDeleted = false,
                            CreatedAt = DateTimeHelper.NowInEgypt()
                        }).ToList(),

                        Images = v.Images.Select(img => new TbProductImage
                        {
                            ImageUrl = _imageService.UploadImage(img.File, "VariantImage"),
                            IsMain = img.IsMain,
                            IsActive = true,
                            IsDeleted = false,
                        }).ToList()
                    };
                }).ToList()
            };

            await _data.Products.AddAsync(product);

            // حساب المتركس في الميموري قبل الحفظ
            product.TotalStock = product.Variants.Sum(v => v.Stock);
            product.MinPrice = product.Variants.Min(v => v.FinalPrice).GetValueOrDefault(0);
            product.MaxPrice = product.Variants.Max(v => v.FinalPrice).GetValueOrDefault(0);

            await _data.SaveChangesAsync();


            return OperationResult<TbProduct>.Pass(product, "تمت إضافة المنتج بنجاح.");
        }

        public async Task<OperationResult<TbProduct>> DeleteAsync(int id, string userId)
        {
            var data = await _data.Products.FirstOrDefaultAsync(p => p.ID == id);

            if (data == null)
            {
                return OperationResult<TbProduct>.Fail("هذا المنتج غير موجود بالفعل.");
            }

            data.IsDeleted = true;
            data.DeletedAt = DateTimeHelper.NowInEgypt();
            data.UpdatedByUserId = userId;

            await _data.SaveChangesAsync();

            return OperationResult<TbProduct>.Pass(data, "تم حذف المنتج بنجاح.");
        }

        public async Task<OperationResult<TbProduct>> EditMainAsync(EditBasicInfoProduct model, int ProductId, string userId)
        {
            // 1. جلب المنتج مع الـ Variants 
            var data = await _data.Products
                .Include(p => p.Variants)
                .FirstOrDefaultAsync(p => p.ID == ProductId);

            if (data == null) return OperationResult<TbProduct>.Fail("المنتج غير موجود.");

            // 2. هل الضريبة اتغيرت؟
            bool taxChanged = data.TaxID != model.TaxID;

            // 3. تحديث البيانات
            data.NameAR = model.NameAR;
            data.NameEN = model.NameEN;
            data.Description = model.Description;
            data.IsActive = model.IsActive;
            data.TaxID = model.TaxID;
            data.UpdatedByUserId = userId;
            data.UpdatedAt = DateTimeHelper.NowInEgypt();

            // 4. لو الضريبة اتغيرت.. نحدث الـ Variants اللي معانا في الميموري
            if (taxChanged)
            {
                await UpdateProductTaxLogicInternal(data.TaxID, data.Variants.ToList());
            }
            await _data.SaveChangesAsync();
            await RefreshProductMetrics(ProductId, true);
            return OperationResult<TbProduct>.Pass(data, "تم التعديل بنجاح.");
        }
        public async Task<OperationResult<TbProduct>> UpdateCategoryAndBrandAsync(int ProductId, int SupCategoryId, int BrandId, string userId)
        {
            var data = await _data.Products.FirstOrDefaultAsync(p => p.ID == ProductId && !p.IsDeleted);
            if (data == null)
            {
                return OperationResult<TbProduct>.Fail("المنتج غير موجود.");
            }

            data.SubCategoryID = SupCategoryId;
            data.BrandID = BrandId;
            data.UpdatedByUserId = userId;
            data.UpdatedAt = DateTimeHelper.NowInEgypt();

            await _data.SaveChangesAsync();
            return OperationResult<TbProduct>.Pass(data, "تم تحديث الفئه والبراند للمنتج بنجاح.");
        }

        public async Task<OperationResult<TbProduct>> UpdateMainImageAsync(int ProductId, string MainImageUrl, string userId)
        {
            var data = await _data.Products.FirstOrDefaultAsync(p => p.ID == ProductId && !p.IsDeleted);
            if (data == null)
            {
                return OperationResult<TbProduct>.Fail("المنتج غير موجود.");
            }

            data.MainImageUrl = MainImageUrl;
            data.UpdatedByUserId = userId;
            data.UpdatedAt = DateTimeHelper.NowInEgypt();

            await _data.SaveChangesAsync();
            return OperationResult<TbProduct>.Pass(data, "تم تحديث الصورة لرئيسية للمنتج بنجاح.");
        }
        public async Task RefreshProductMetrics(int productId, bool saveChanges = false)
        {
            // حساب الإحصائيات من الـ Variants النشطة فقط
            var metrics = await _data.ProductVariants
                .Where(v => v.ProductID == productId)
                .GroupBy(v => v.ProductID)
                .Select(g => new
                {
                    MinPrice = g.Min(v => v.FinalPrice),
                    MaxPrice = g.Max(v => v.FinalPrice),
                    TotalStock = g.Sum(v => v.Stock)
                })
                .FirstOrDefaultAsync();

            var product = await _data.Products.FindAsync(productId);
            if (product != null)
            {
                // تحديث المنتج الرئيسي بالقيم الجديدة أو أصفار إذا لم يوجد Variants
                product.MinPrice = metrics?.MinPrice ?? 0;
                product.MaxPrice = metrics?.MaxPrice ?? 0;
                product.TotalStock = metrics?.TotalStock ?? 0;

            }

            if (saveChanges)
            {
                await _data.SaveChangesAsync();
            }
        }
        public async Task UpdateProductTaxLogicInternal(int? taxId, List<TbProductVariant> variants)
        {
            var tax = await _data.Taxes.AsNoTracking().FirstOrDefaultAsync(t => t.ID == taxId);
            decimal taxPercentage = tax?.Percentage ?? 0;

            foreach (var variant in variants)
            {
                RecalculateVariantPrices(variant, taxPercentage);
            }
            // ملاحظة: شيلنا الـ SaveChanges من هنا عشان الـ Caller هو اللي يتحكم في الـ Transaction
        }
        public void RecalculateVariantPrices(TbProductVariant variant, decimal taxPercentage)
        {
            // 1. تأمين القيم الأساسية
            decimal originalPrice = variant.Price;
            decimal discountPercent = variant.DiscountPercent.GetValueOrDefault(0);

            // 2. حساب الخصم
            decimal discountAmount = originalPrice * (discountPercent / 100);
            decimal priceAfterDiscount = originalPrice - discountAmount;

            // 3. حساب الضريبة بناءً على السعر بعد الخصم
            decimal taxAmount = priceAfterDiscount * (taxPercentage / 100);
            decimal finalPrice = priceAfterDiscount + taxAmount;

            // 4. تحديث الحقول في الكيان (Entity)
            variant.DiscountPrice = priceAfterDiscount;
            variant.TaxAmount = taxAmount;
            variant.FinalPrice = finalPrice;
        }
        public async Task<string?> GetProductMainImageUrlAsync(int id)
        {
            return await _data.Products
                .AsNoTracking()
                .Where(p => p.ID == id)
                .Select(p => p.MainImageUrl) // هنا EF بيطلب عمود واحد فقط من الداتابيز
                .FirstOrDefaultAsync();
        }
    }
}