using BL.Data;
using BL.Model.PaymentMethod;
using BL.Model.PaymentMethod.Details;
using BL.Model.PaymentMethod.Request;
using BL.Services;
using Domains;
using Domains.Enum;
using Microsoft.EntityFrameworkCore;

namespace BL
{
    public interface IPaymentMethod
    {
        Task<List<VmPaymentMethodTable>> GetAllAsync(bool onlyActive = false, string? search = null);
        Task<VmPaymentMethod?> GetByIdAsync(int id);
        Task<OperationResult<bool>> SaveAsync(VmPaymentMethodRequest request, string userId);
        Task<OperationResult<bool>> ToggleStatusAsync(int id);
    }

    public class ClsPaymentMethod : IPaymentMethod
    {
        private readonly AppDbContext _Data;
        private readonly IImageService _ImageService; // افترضنا وجود خدمة لرفع الملفات

        public ClsPaymentMethod(AppDbContext context, IImageService ImageService)
        {
            _Data = context;
            _ImageService = ImageService;
        }

        // 1. جلب الكل لعرض الجدول (List)
        public async Task<List<VmPaymentMethodTable>> GetAllAsync(bool onlyActive = false, string? search = null)
        {
            // 1. نبدأ بالـ Query بدون تنفيذ (IQueryable) لتحسين الأداء
            var query = _Data.PaymentMethods.AsNoTracking();

            // 2. فلتر الحالة (مفعل فقط أم الكل)
            if (onlyActive)
                query = query.Where(p => p.IsActive);

            // 3. فلتر البحث (Search) - يبحث في الاسم العربي والانجليزي والكود
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();
                query = query.Where(p => p.NameAr.Contains(search)
                                      || p.NameEn.ToLower().Contains(search)
                                      || p.ProviderCode.ToLower().Contains(search));
            }

            // 4. الترتيب: عرض الأحدث أولاً (بناءً على الـ ID أو CreatedAt)
            // لو عندك حقل CreatedAt استخدمه، لو مفيش الـ ID العكسي بيقوم بنفس الدور
            query = query.OrderByDescending(p => p.CreatedAt);

            // 5. الـ Projection (تحويل البيانات للـ ViewModel) والتنفيذ
            return await query.Select(p => new VmPaymentMethodTable
            {
                Id = p.ID,
                NameAr = p.NameAr,
                NameEn = p.NameEn,
                IconPath = p.IconPath,
                AdditionalFees = p.AdditionalFees,
                ProviderCode = p.ProviderCode,
                IsActive = p.IsActive
            }).ToListAsync();
        }
        // 2. جلب التفاصيل مع بيانات الـ Audit
        public async Task<VmPaymentMethod?> GetByIdAsync(int id)
        {
            return await _Data.PaymentMethods
                .AsNoTracking()
                .Where(p => p.ID == id)
                .Select(p => new VmPaymentMethod
                {
                    Id = p.ID,
                    NameAr = p.NameAr,
                    NameEn = p.NameEn,
                    IconPath = p.IconPath,
                    AdditionalFees = p.AdditionalFees,
                    ProviderCode = p.ProviderCode,
                    IsActive = p.IsActive,

                    // بيانات الـ Audit الموروثة من VmAuditInfo
                    CreatedAt = p.CreatedAt,
                    CreatedBy = p.CreatedByUser.FirstName,
                    CreatedById = p.CreatedByUserId,
                    LastModifiedAt = p.UpdatedAt,
                    LastModifiedBy = p.UpdatedByUser.FullName,
                    LastModifiedById = p.UpdatedByUserId
                }).FirstOrDefaultAsync();
        }

        // 3. الحفظ (إضافة أو تعديل) مع معالجة الصورة
        public async Task<OperationResult<bool>> SaveAsync(VmPaymentMethodRequest model, string userId)
        {
            TbPaymentMethod? entity;

            // 1. معالجة رفع الصورة قبل البدء (لو موجودة)
            string? uploadedImagePath = null;
            if (model.ImageFile != null)
            {
                // استخدام خدمة الرفع الخاصة بك
                uploadedImagePath = _ImageService.UploadImage(model.ImageFile, "Payments");
            }

            if (model.Id == 0 || model.Id == null) // إضافة جديد
            {
                entity = new TbPaymentMethod
                {
                    NameAr = model.NameAr,
                    NameEn = model.NameEn,
                    IconPath = uploadedImagePath, // الصورة المرفوعة
                    AdditionalFees = model.AdditionalFees,
                    ProviderCode = model.ProviderCode,
                    IsActive = true, // افتراضي عند الإضافة
                    CreatedAt = DateTimeHelper.NowInEgypt(),
                    CreatedByUserId = userId
                    // ملاحظة: لو عندك حقل CreatedByUserName ممكن تمليه هنا أيضاً
                };
                await _Data.PaymentMethods.AddAsync(entity);
            }
            else // تعديل موجود
            {
                entity = await _Data.PaymentMethods.FindAsync(model.Id);

                if (entity == null)
                    return OperationResult<bool>.Fail("وسيلة الدفع هذه غير موجودة.");

                entity.NameAr = model.NameAr;
                entity.NameEn = model.NameEn;
                entity.AdditionalFees = model.AdditionalFees;
                entity.ProviderCode = model.ProviderCode;

                // تحديث الصورة فقط إذا تم رفع ملف جديد، وإلا احتفظ بالقديمة
                if (uploadedImagePath != null)
                {
                    entity.IconPath = uploadedImagePath;
                }

                entity.UpdatedAt = DateTimeHelper.NowInEgypt();
                entity.UpdatedByUserId = userId;

                _Data.PaymentMethods.Update(entity);
            }

            try
            {
                await _Data.SaveChangesAsync();
                return OperationResult<bool>.Pass(true, "تمت عملية حفظ وسيلة الدفع بنجاح.");
            }
            catch (Exception ex)
            {
                return OperationResult<bool>.Fail($"حدث خطأ أثناء الحفظ: {ex.Message}");
            }
        }
        // 4. تغيير الحالة (تفعيل/تعطيل)
        public async Task<OperationResult<bool>> ToggleStatusAsync(int id)
        {
            var method = await _Data.PaymentMethods.FindAsync(id);
            if (method == null) return OperationResult<bool>.Fail("الطريقة غير موجودة");

            method.IsActive = !method.IsActive;
            await _Data.SaveChangesAsync();

            return OperationResult<bool>.Pass(true, method.IsActive ? "تم تفعيل الوسيلة" : "تم تعطيل الوسيلة");
        }
    }
}