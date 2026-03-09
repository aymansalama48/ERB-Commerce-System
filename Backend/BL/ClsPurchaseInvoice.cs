using BL.Data;
using BL.Model;
using BL.Model.Purchase_Invoice;
using BL.Model.Purchase_Invoice.Request;
using BL.Services;
using Domains;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;

namespace BL
{
    public interface IPurchaseInvoice
    {
        Task<VmPurchaseInvoiceDetails> GetByIdAsync(int id, string userId, IEnumerable<string> roles);
        Task<PagedResult<VmPurchaseInvoiceTable>> GetAllAsync(
                string userId,           // معرف المستخدم الحالي
                IEnumerable<string> roles, // أدوار المستخدم
                string? searchTerm = null,
                int? supplierId = null,
                DateTime? fromDate = null,
                DateTime? toDate = null,
                int pageNumber = 1,
                int pageSize = 10);
     //   Task<List<VmLookup>> GetSuppliersLookupAsync(string? searchTerm = null);
        Task<OperationResult<TbPurchaseInvoice>> SaveAsync(PurchaseInvoiceRequest request, string userId);
        Task<OperationResult<TbPurchaseInvoice>> DeleteAsync(int id, string userId, IEnumerable<string> roles);
    }

    public class ClsPurchaseInvoice : IPurchaseInvoice
    {
        private readonly AppDbContext _Data;
        private readonly IProduct _productService;

        public ClsPurchaseInvoice(AppDbContext data, IProduct productService)
        {
            _Data = data;
            _productService = productService;
        }
        //public async Task<List<VmLookup>> GetSuppliersLookupAsync(string? searchTerm = null)
        //{
        //    var query = _Data.Suppliers.Where(s => s.IsActive);

        //    // إذا كان هناك نص بحث، قم بالفلترة بناءً على الاسم
        //    if (!string.IsNullOrWhiteSpace(searchTerm))
        //    {
        //        query = query.Where(s => s.Name.Contains(searchTerm));
        //    }

        //    return await query
        //        .OrderBy(s => s.Name) // ترتيب أبجدي لتسهيل الاختيار
        //        .Select(s => new VmLookup
        //        {
        //            Id = s.ID,
        //            Name = s.Name
        //        })
        //        .ToListAsync();
        //}

        public async Task<VmPurchaseInvoiceDetails> GetByIdAsync(int id, string userId, IEnumerable<string> roles)
        {
            var query = _Data.PurchaseInvoices.AsNoTracking().AsQueryable();

            if (!roles.Contains("Admin"))
            {
                query = query.Where(a => a.CreatedByUserId == userId);
            }

            return await query
                .Where(a => a.ID == id)
                .Select(a => new VmPurchaseInvoiceDetails
                {
                    Id = a.ID,
                    InvoiceNumber = a.InvoiceNumber,
                    PurchaseDate = a.PurchaseDate,
                    TotalAmount = a.TotalAmount,

                    // سحب البيانات للربط
                    CreatedBy = a.CreatedByUser.FullName,
                    CreatedById = a.CreatedByUserId,
                    CreatedAt = a.CreatedAt,

                    SupplierName = a.Supplier.Name,
                    SupplierPhone = a.Supplier.Phone,
                    SupplierEmail = a.Supplier.Email,

                    Items = a.PurchaseInvoiceItems.Select(i => new VmPurchaseInvoiceItem
                    {
                        ProductName = i.ProductVariant.Product.NameAR,
                        SKU = i.ProductVariant.SKU,
                        Color = i.ProductVariant.Color,
                        ProductImage = i.ProductVariant.Product.MainImageUrl,
                        Quantity = i.Quantity,
                        UnitPrice = i.UnitPrice
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }
        public async Task<PagedResult<VmPurchaseInvoiceTable>> GetAllAsync(
            string userId,           // معرف المستخدم الحالي
            IEnumerable<string> roles, // أدوار المستخدم
            string? searchTerm = null,
            int? supplierId = null,
            DateTime? fromDate = null,
            DateTime? toDate = null,
            int pageNumber = 1,
            int pageSize = 10)
        {
            var query = _Data.PurchaseInvoices.AsNoTracking().AsQueryable();

            // 1. فلتر الخصوصية: الأدمن يشوف الكل، والموظف يشوف فواتيره فقط
            if (!roles.Contains("Admin"))
            {
                // افترضنا إن اسم العمود عندك CreatedById أو UserId
                query = query.Where(i => i.CreatedByUserId == userId);
            }

            // 2. تطبيق الفلاتر البحثية (برقم الفاتورة أو المورد)
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                searchTerm = searchTerm.Trim();
                query = query.Where(i => i.InvoiceNumber.Contains(searchTerm)
                                      || i.Supplier.Name.Contains(searchTerm));
            }

            if (supplierId.HasValue)
                query = query.Where(i => i.SupplierId == supplierId.Value);

            // 3. فلتر الفترة الزمنية
            if (fromDate.HasValue)
                query = query.Where(i => i.PurchaseDate >= fromDate.Value.Date);

            if (toDate.HasValue)
                query = query.Where(i => i.PurchaseDate <= toDate.Value.Date.AddDays(1).AddTicks(-1));

            // 4. حساب الإجمالي المفلتر
            var totalCount = await query.CountAsync();

            // 5. الـ Select (Projection) لجلب البيانات المطلوبة فقط
            var data = await query
                .OrderByDescending(a => a.PurchaseDate)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(i => new VmPurchaseInvoiceTable
                {
                    Id = i.ID,
                    InvoiceNumber = i.InvoiceNumber,
                    SupplierName = i.Supplier.Name,
                    PurchaseDate = i.PurchaseDate,
                    TotalAmount = i.TotalAmount,
                    ItemsCount = i.PurchaseInvoiceItems.Count()
                })
                .ToListAsync();

            return new PagedResult<VmPurchaseInvoiceTable>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }
        public async Task<OperationResult<TbPurchaseInvoice>> SaveAsync(PurchaseInvoiceRequest request, string userId)
        {
            // 1. التحقق من رقم الفاتورة
            if (request.Id == 0)
            {
                bool isExist = await _Data.PurchaseInvoices
                    .AnyAsync(a => a.InvoiceNumber == request.InvoiceNumber );

                if (isExist) return OperationResult<TbPurchaseInvoice>.Fail("رقم الفاتورة هذا مسجل مسبقاً.");
            }

            // 2. استخدام Transaction لضمان سلامة العمليات المرتبطة
            using var transaction = await _Data.Database.BeginTransactionAsync();

            var invoice = new TbPurchaseInvoice
            {
                SupplierId = request.SupplierId,
                InvoiceNumber = request.InvoiceNumber,
                PurchaseDate = request.PurchaseDate,
                TotalAmount = request.PurchaseInvoiceItems.Sum(i => i.Quantity * i.UnitPrice),
                CreatedByUserId = userId,
                CreatedAt = DateTimeHelper.NowInEgypt(),
                IsDeleted = false,
                PurchaseInvoiceItems = new List<TbPurchaseInvoiceItem>()
            };

            var affectedProductIds = new HashSet<int>();

            foreach (var itemRequest in request.PurchaseInvoiceItems)
            {
                invoice.PurchaseInvoiceItems.Add(new TbPurchaseInvoiceItem
                {
                    ProductVariantID = itemRequest.ProductVariantID,
                    Quantity = itemRequest.Quantity,
                    UnitPrice = itemRequest.UnitPrice,
                    CreatedByUserId = userId,
                    CreatedAt = DateTimeHelper.NowInEgypt()
                });

                // تحديث بيانات الـ Variant في الـ Context
                var variant = await _Data.ProductVariants.FindAsync(itemRequest.ProductVariantID);
                if (variant != null)
                {
                    variant.Stock += itemRequest.Quantity;
                    variant.PurchasePrice = itemRequest.UnitPrice;
                    variant.UpdatedAt = DateTimeHelper.NowInEgypt();
                    variant.UpdatedByUserId = userId;

                    _Data.ProductVariants.Update(variant);
                    affectedProductIds.Add(variant.ProductID);
                }
            }

            await _Data.PurchaseInvoices.AddAsync(invoice);

            // سيف أول لضمان وصول بيانات الـ Variants للداتابيز قبل حساب الـ Metrics
            await _Data.SaveChangesAsync();

            // 3. تحديث إحصائيات المنتجات المتأثرة (ستقرأ القيم الجديدة من الداتابيز بنجاح)
            foreach (var productId in affectedProductIds)
            {
                await _productService.RefreshProductMetrics(productId);
            }

            // سيف ثانٍ لحفظ قيم (TotalStock, MinPrice) في جدول Products
            await _Data.SaveChangesAsync();

            // تأكيد العملية بالكامل
            await transaction.CommitAsync();

            return OperationResult<TbPurchaseInvoice>.Pass(invoice, "تمت إضافة الفاتورة وتحديث المخزن والمقاييس بنجاح.");
        }
        public async Task<OperationResult<TbPurchaseInvoice>> DeleteAsync(int id, string userId, IEnumerable<string> roles)
        {
            // 1. جلب الفاتورة مع أصنافها
            var data = await _Data.PurchaseInvoices
                .Include(i => i.PurchaseInvoiceItems)
                .FirstOrDefaultAsync(i => i.ID == id );

            if (data == null) return OperationResult<TbPurchaseInvoice>.Fail("الفاتورة غير موجودة.");

            // --- الجزء الجديد: منع الحذف بعد وقت معين (مثلاً 24 ساعة) ---
            var currentTime = DateTimeHelper.NowInEgypt();
            var timeLimit = TimeSpan.FromHours(3); // حدد الوقت اللي يعجبك هنا

            if (!roles.Contains("Admin") && (currentTime - data.CreatedAt > timeLimit))
            {
                return OperationResult<TbPurchaseInvoice>.Fail($"عذراً، لا يمكن حذف الفاتورة بعد مرور {timeLimit.TotalHours} ساعة على إنشائها.");
            }
            // -------------------------------------------------------

            using var transaction = await _Data.Database.BeginTransactionAsync();

            var affectedProductIds = new HashSet<int>();

            // 2. عكس تأثير الفاتورة على المخزن
            foreach (var item in data.PurchaseInvoiceItems)
            {
                var variant = await _Data.ProductVariants.FindAsync(item.ProductVariantID);
                if (variant != null)
                {
                    variant.Stock -= item.Quantity;
                    variant.UpdatedAt = currentTime;
                    variant.UpdatedByUserId = userId;

                    _Data.ProductVariants.Update(variant);
                    affectedProductIds.Add(variant.ProductID);
                }
            }

            // 3. حذف الفاتورة منطقياً
            data.IsDeleted = true;
            data.DeletedAt = currentTime;
            data.UpdatedByUserId = userId;

            await _Data.SaveChangesAsync();

            // 4. تحديث إحصائيات المنتجات المتأثرة
            foreach (var productId in affectedProductIds)
            {
                await _productService.RefreshProductMetrics(productId);
            }

            await _Data.SaveChangesAsync();
            await transaction.CommitAsync();

            return OperationResult<TbPurchaseInvoice>.Pass(data, "تم حذف الفاتورة وتعديل المخزن بنجاح.");
        }
    }
}