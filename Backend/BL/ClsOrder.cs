using BL.Data;
using BL.Model;
using BL.Model.Order;
using BL.Services;
using Domains;
using Domains.Enum;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BL
{
    public interface IOrder
    {
        Task<PagedResult<VmOrderTable>> GetAllOrdersAsync(
            string userId,
            IEnumerable<string> roles,
            string searchTerm = null,
            OrderStatus? status = null,
            DateTime? fromDate = null,
            DateTime? toDate = null,
            int pageNumber = 1, // الباراميتر الجديد
            int pageSize = 10); // الباراميتر الجديد        
                                // تعديل لجلب الـ Entity بالكامل مع تاريخ الحركات
        Task<VmOrderDetail> GetOrderDetailsByIdAsync(int orderId, string userId, IEnumerable<string> roles);

        // إضافة باراميتر الـ userId لتسجيل من قام بالحركة
        Task<OperationResult<bool>> UpdateOrderStatusAsync(int orderId, OrderStatus newStatus, string userId, bool isAdmin = false);
        Task<OperationResult<bool>> ShipOrderWithDeliveryAsync(int orderId, string deliveryId, string userId, bool isAdmin = false);

        Task<List<VmDeliveryUser>> GetAvailableDeliveriesAsync();
    }

    public class ClsOrder : IOrder
    {
        private readonly AppDbContext _Data;
        private readonly UserManager<AppUser> _userManager;
        private readonly IPaymentTransaction _paymentService; // الإضافة هنا

        public ClsOrder(AppDbContext context, UserManager<AppUser> userManager, IPaymentTransaction paymentService)
        {
            _Data = context;
            _userManager = userManager;
            _paymentService = paymentService; // الإضافة هنا
        }

        #region Private Helper Methods (Logging)
        // الميثود المنفصلة لتسجيل التاريخ لضمان نظافة الكود وتوحيد الـ Logic
        private async Task AddOrderHistory(int orderId, OrderStatus status, string userId, bool isAdmin, string? customNote = null)
        {
            var user = await _userManager.FindByIdAsync(userId);
            string actionUserName = user?.FullName ?? "System";

            // تحديد الملحوظة ذكياً بناءً على نوع المستخدم
            string finalNote = customNote ?? (isAdmin
                ? $"تعديل إداري مباشر إلى: {status}"
                : $"تم تغيير الحالة إلى: {status}");

            var history = new TbOrderHistoryLog
            {
                OrderID = orderId,
                Status = status,
                ActionByUserId = userId,
                ActionByUserName = actionUserName,
                ActionDate = DateTime.UtcNow,
                Note = finalNote
            };

            _Data.OrderHistoryLogs.Add(history);
        }
        #endregion

        public async Task<PagedResult<VmOrderTable>> GetAllOrdersAsync(
            string userId,
            IEnumerable<string> roles,
            string searchTerm = null,
            OrderStatus? status = null,
            DateTime? fromDate = null,
            DateTime? toDate = null,
            int pageNumber = 1,
            int pageSize = 10)
        {
            var query = _Data.Orders.AsNoTracking().AsQueryable();

            //// 1️⃣ فلاتر الصلاحيات (كما هي بدون تغيير)
            //if (!roles.Contains("Admin"))
            //{
            //    query = query.Where(o =>
            //        (roles.Contains("Delivery") && o.DeliveryManID == userId) ||
            //        (roles.Contains("OrderVerifier") && (o.Status == OrderStatus.Pending || o.OrderVerifierId == userId)) ||
            //        (roles.Contains("Warehouse") && (
            //            (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) ||
            //            (o.WarehouseHandlerId == userId && (o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForShipping || o.Status == OrderStatus.Shipped))
            //        ))
            //    );
            //}
            // 1️⃣ فلاتر الصلاحيات (المطورة: المتاح للجميع + ما تم استلامه بواسطة الموظف)
            if (!roles.Contains("Admin"))
            {
                query = query.Where(o =>
                    // لـ OrderVerifier (المراجعين)
                    (roles.Contains("OrderVerifier") && (
                        (o.Status == OrderStatus.Pending && o.OrderVerifierId == null) || // متاح للكل لو لسه محدش مسكه
                        (o.OrderVerifierId == userId) // يظهر للموظف اللي وافق عليه مهما كانت حالته
                    )) ||

                    // لـ Warehouse (المخازن)
                    (roles.Contains("Warehouse") && (
                        (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) || // متاح لو اتوافق عليه ولسه منزلش مخزن
                        (o.WarehouseHandlerId == userId) // يظهر لموظف المخزن اللي بدأ تجهيزه
                    )) ||

                    // لـ Delivery (الطيارين)
                    (roles.Contains("Delivery") && (
                        (o.Status == OrderStatus.ReadyForShipping && o.DeliveryManID == null) || // متاح لو جاهز للشحن ولسه ملوش طيار
                        (o.DeliveryManID == userId) // يظهر للطيار اللي استلمه
                    ))
                );
            }
            // 2️⃣ فلاتر التاريخ والبحث والحالة (كما هي)
            if (fromDate.HasValue)
                query = query.Where(o => o.CreatedAt >= fromDate.Value.Date);

            if (toDate.HasValue)
                query = query.Where(o => o.CreatedAt <= toDate.Value.Date.AddDays(1).AddTicks(-1));

            if (status.HasValue)
                query = query.Where(o => o.Status == status);

            if (!string.IsNullOrEmpty(searchTerm))
            {
                searchTerm = searchTerm.Trim();
                query = query.Where(o => o.InvoiceNumber.Contains(searchTerm) ||
                                         o.OrderUserFullName.Contains(searchTerm) ||
                                         o.OrderUserPhone.Contains(searchTerm));
            }

            // --- هندسة الـ Pagination ---

            // 3️⃣ حساب الإجمالي بناءً على الفلاتر المطبقة
            var totalCount = await query.CountAsync();

            // 4️⃣ جلب الداتا وتحويلها لـ ViewModel مع تطبيق التقسيم
            var data = await query
                .OrderByDescending(o => o.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new VmOrderTable()
                {
                    Id = o.ID,
                    InvoiceNumber = o.InvoiceNumber,
                    CustomerName = o.OrderUserFullName,
                    CustomerPhone = o.OrderUserPhone,
                    CreatedAt = o.CreatedAt,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    PaymentStatus = o.PaymentStatus,
                }).ToListAsync();

            // 5️⃣ الإرجاع باستخدام الكلاس الموحد
            return new PagedResult<VmOrderTable>
            {
                Data = data,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }

        public async Task<VmOrderDetail> GetOrderDetailsByIdAsync(int orderId, string userId, IEnumerable<string> roles)
        {
            var query = _Data.Orders.AsNoTracking().AsQueryable();

            // 1️⃣ تطبيق فلاتر الصلاحيات
            if (!roles.Contains("Admin"))
            {
                query = query.Where(o =>
                    (roles.Contains("Delivery") && o.DeliveryManID == userId) ||
                    (roles.Contains("OrderVerifier") && (o.Status == OrderStatus.Pending || o.OrderVerifierId == userId)) ||
                    (roles.Contains("Warehouse") && (
                        (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) ||
                        (o.WarehouseHandlerId == userId)
                    ))
                );
            }

            // 2️⃣ الاستعلام والتحويل لـ ViewModel
            return await query
                .Where(o => o.ID == orderId)
                .Select(o => new VmOrderDetail
                {
                    OrderId = o.ID,
                    InvoiceNumber = o.InvoiceNumber,
                    CreatedAt = o.CreatedAt,
                    Status = o.Status,
                    PaymentStatus = o.PaymentStatus,

                    // المبلغ الإجمالي النهائي (بعد خصم الكوبون وكل شيء)
                    TotalAmount = o.TotalAmount,

                    // خصم الكوبون العام (Promo Code) المطبق على الطلب ككل
                    OrderCouponDiscount = o.DiscountAmount,

                    TransactionId = o.TransactionId ?? "",

                    PaymentMethodName = o.PaymentMethod.NameAr,
                    CustomerName = o.OrderUserFullName,
                    CustomerPhone = o.OrderUserPhone,
                    CustomerEmail = o.OrderUserEmail,

                    AddressLine = o.Address.AddressLine,
                    AddressCity = o.Address.City,
                    AddressRegion = o.Address.Region,

                    DeliveryManName = o.DeliveryMan.FullName,
                    DeliveryManPhone = o.DeliveryMan.PhoneNumber,

                    // 3️⃣ جلب المنتجات (Items) مع تفاصيل الحسابات الجاهزة
                    Items = o.Items.Select(oi => new VmOrderItemDetail
                    {
                        ProductName = oi.ProductVariant.Product.NameAR,
                        VariantColor = oi.ProductVariant.Color,
                        Quantity = oi.Quantity,

                        // السعر الأصلي من الـ Variant
                        UnitPrice = oi.ProductVariant.Price,

                        // قيمة الضريبة المحسوبة الجاهزة في جدول الـ Variant
                        TaxAmount = oi.ProductVariant.TaxAmount ?? 0,

                        // قيمة خصم المنتج (الـ Sale) = السعر الأصلي - السعر بعد الخصم
                        ProductDiscountAmount = oi.ProductVariant.Price - (oi.ProductVariant.DiscountPrice ?? oi.ProductVariant.Price),

                        // السعر النهائي الصافي للقطعة الواحدة (بعد الخصم + الضريبة)
                        FinalPricePerUnit = oi.ProductVariant.FinalPrice.GetValueOrDefault() ,

                        ImageUrl = oi.ProductVariant.Images
                                    .OrderByDescending(img => img.IsMain)
                                    .Select(img => img.ImageUrl)
                                    .FirstOrDefault() ?? string.Empty
                    }).ToList(),

                    // 4️⃣ سجل الحركات
                    OrderHistoryLog = o.HistoryLogs
                        .OrderByDescending(h => h.ActionDate)
                        .Select(h => new VmOrderHistoryDetail
                        {
                            Status = h.Status,
                            ActionByUserName = h.ActionByUserName,
                            ActionDate = h.ActionDate,
                            Note = h.Note
                        }).ToList(),

                    // 5️⃣ سجل المدفوعات
                    PaymentHistory = o.PaymentTransactions
                        .OrderByDescending(t => t.CreatedAt)
                        .Select(t => new VmPaymentTransactionDetail
                        {
                            Amount = t.Amount,
                            Status = t.Status,
                            CreatedAt = t.CreatedAt,
                            GatewayTransactionId = t.GatewayTransactionId
                        }).ToList()
                })
                .FirstOrDefaultAsync();
        }
        public async Task<VmOrderDetail> GetOrderDetailsByIdAsync1(int orderId, string userId, IEnumerable<string> roles)
        {
            var query = _Data.Orders.AsNoTracking().AsQueryable();

            // 1️⃣ تطبيق فلاتر الصلاحيات (نفس المنطق اللي اتفقت عليه)
            if (!roles.Contains("Admin"))
            {
                query = query.Where(o =>
                    (roles.Contains("Delivery") && o.DeliveryManID == userId) ||
                    (roles.Contains("OrderVerifier") && (o.Status == OrderStatus.Pending || o.OrderVerifierId == userId)) ||
                    (roles.Contains("Warehouse") && (
                        (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) ||
                        (o.WarehouseHandlerId == userId)
                    ))
                );
            }

            // 2️⃣ الاستعلام والتحويل لـ ViewModel في خبطة واحدة لقاعدة البيانات
            return await query
                .Where(o => o.ID == orderId)
                .Select(o => new VmOrderDetail
                {
                    OrderId = o.ID,
                    InvoiceNumber = o.InvoiceNumber,
                    CreatedAt = o.CreatedAt,
                    Status = o.Status,
                    PaymentStatus = o.PaymentStatus,
                    TotalAmount = o.TotalAmount,
                    TransactionId = o.TransactionId ?? "",

                    // الربط مع الجداول المباشرة
                    PaymentMethodName = o.PaymentMethod.NameAr,
                    CustomerName = o.OrderUserFullName,
                    CustomerPhone = o.OrderUserPhone,
                    CustomerEmail = o.OrderUserEmail,

                    AddressLine = o.Address.AddressLine,
                    AddressCity = o.Address.City,
                    AddressRegion = o.Address.Region,

                    DeliveryManName = o.DeliveryMan.FullName,
                    DeliveryManPhone = o.DeliveryMan.PhoneNumber,

                    // 3️⃣ جلب المنتجات (Items)
                    Items = o.Items.Select(oi => new VmOrderItemDetail
                    {
                        ProductName = oi.ProductVariant.Product.NameEN,
                        VariantColor = oi.ProductVariant.Color,
                        Quantity = oi.Quantity,
                        UnitPrice = oi.UnitPrice,
                        ImageUrl = oi.ProductVariant.Images
                                    .OrderByDescending(img => img.IsMain)
                                    .Select(img => img.ImageUrl)
                                    .FirstOrDefault() ?? string.Empty
                    }).ToList(),

                    // 4️⃣ جلب سجل الحركات (Order History) المحول لـ VM
                    OrderHistoryLog = o.HistoryLogs
                        .OrderByDescending(h => h.ActionDate)
                        .Select(h => new VmOrderHistoryDetail
                        {
                            Status = h.Status,
                            ActionByUserName = h.ActionByUserName,
                            ActionDate = h.ActionDate,
                            Note = h.Note
                        }).ToList(),

                    // 5️⃣ جلب سجل المدفوعات (Payment Transactions) المحول لـ VM
                    PaymentHistory = o.PaymentTransactions
                        .OrderByDescending(t => t.CreatedAt)
                        .Select(t => new VmPaymentTransactionDetail
                        {
                            Amount = t.Amount,
                            Status = t.Status,
                            CreatedAt = t.CreatedAt,
                            GatewayTransactionId = t.GatewayTransactionId
                        }).ToList()
                })
                .FirstOrDefaultAsync();
        }


        //public async Task<VmOrderDetail> GetOrderDetailsByIdAsync1(int orderId, string userId, IEnumerable<string> roles)
        //{
        //    var query = _Data.Orders.AsQueryable();

        //    if (!roles.Contains("Admin"))
        //    {
        //        query = query.Where(o =>
        //                // 1. المندوب: يرى طلباته فقط
        //                (roles.Contains("Delivery") && o.DeliveryManID == userId) ||

        //                // 2. المراجع: يرى الجديد + ما قام بمراجعته بنفسه (التعديل هنا 🔥)
        //                (roles.Contains("OrderVerifier") && (o.Status == OrderStatus.Pending || o.OrderVerifierId == userId)) ||

        //                // 3. موظف المخزن: يرى الجديد (غير المحجوز) + ما في عهدته حالياً
        //                (roles.Contains("Warehouse") && (
        //                    (o.Status == OrderStatus.Confirmed && o.WarehouseHandlerId == null) ||
        //                    (o.WarehouseHandlerId == userId)
        //                ))
        //            );

        //    }

        //    var order = await query
        //            .Include(o => o.Address)
        //            .Include(o => o.PaymentMethod)
        //            .Include(o => o.DeliveryMan)
        //            .Include(o => o.HistoryLogs)
        //            .Include(o => o.Items)
        //                .ThenInclude(oi => oi.ProductVariant)
        //                    .ThenInclude(pv => pv.Product)
        //            .Include(o => o.Items)
        //                .ThenInclude(oi => oi.ProductVariant)
        //                    .ThenInclude(v => v.Images)
        //            .FirstOrDefaultAsync(o => o.ID == orderId);

        //    // لو الـ ID موجود بس المستخدم ملوش صلاحية، الـ query هيرجع null
        //    if (order == null) return null;

        //    return new VmOrderDetail
        //    {
        //        OrderId = order.ID,
        //        InvoiceNumber = order.InvoiceNumber,
        //        CreatedAt = order.CreatedAt,
        //        Status = order.Status,
        //        PaymentStatus = order.PaymentStatus, // الحالة
        //        PaymentMethodName = order.PaymentMethod.NameAr, // طريقة الدفع (كاش/فيزا)
        //        TotalAmount = order.TotalAmount,
        //        CustomerName = order.OrderUserFullName,
        //        CustomerPhone = order.OrderUserPhone,
        //        CustomerEmail = order.OrderUserEmail,
        //        AddressLine = order.Address?.AddressLine,
        //        AddressCity = order.Address?.City,
        //        AddressRegion = order.Address?.Region,
        //        DeliveryManName = order.DeliveryMan?.FullName,
        //        DeliveryManPhone = order.DeliveryMan?.PhoneNumber,
        //        TransactionId = order.TransactionId ?? "",

        //        Items = order.Items.Select(oi => new VmOrderItemDetail
        //        {
        //            ProductName = oi.ProductVariant.Product.NameEN,
        //            VariantColor = oi.ProductVariant.Color,
        //            Quantity = oi.Quantity,
        //            UnitPrice = oi.UnitPrice,
        //            ImageUrl = oi.ProductVariant.Images?.FirstOrDefault(i => i.IsMain)?.ImageUrl
        //                        ?? oi.ProductVariant.Images?.FirstOrDefault()?.ImageUrl
        //                        ?? string.Empty
        //        }).ToList(),

        //        OrderHistoryLog = order.HistoryLogs
        //            .OrderByDescending(h => h.ActionDate)
        //            .ToList()
        //    };
        //}

        public async Task<OperationResult<bool>> UpdateOrderStatusAsync1(int orderId, OrderStatus newStatus, string userId, bool isAdmin = false)
        {
            var order = await _Data.Orders.FirstOrDefaultAsync(o => o.ID == orderId);
            if (order == null)
                return OperationResult<bool>.Fail("عفواً، هذا الطلب غير موجود.");

            if (newStatus == order.Status)
                return OperationResult<bool>.Fail("الطلب بالفعل في هذه الحالة.");

            if (!isAdmin)
            {
                // 1. منع تعديل الطلبات المنتهية
                if (order.Status == OrderStatus.Delivered || order.Status == OrderStatus.CancelledByAdmin || order.Status == OrderStatus.CancelledByCustomer)
                    return OperationResult<bool>.Fail("لا يمكن تعديل طلب منتهي.");

                // 2. 🔥 حماية ملكية الطلب (Ownership Check)
                bool isWarehouseProcessing = order.Status == OrderStatus.Preparing;
                if (isWarehouseProcessing && !string.IsNullOrEmpty(order.WarehouseHandlerId) && order.WarehouseHandlerId != userId)
                {
                    return OperationResult<bool>.Fail("هذا الطلب في عهدة موظف مخزن آخر، لا يمكنك تعديله.");
                }

                // 3. التحقق من تسلسل الحالات المنطقي (State Machine)
                bool isValid = newStatus switch
                {
                    OrderStatus.Confirmed => order.Status == OrderStatus.Pending,
                    OrderStatus.Preparing => order.Status == OrderStatus.Confirmed,
                    OrderStatus.ReadyForShipping => order.Status == OrderStatus.Preparing,
                    OrderStatus.Shipped => order.Status == OrderStatus.ReadyForShipping,
                    OrderStatus.OutForDelivery => order.Status == OrderStatus.Shipped,
                    OrderStatus.Delivered => order.Status == OrderStatus.OutForDelivery,
                    OrderStatus.DeliveryFailed => order.Status == OrderStatus.OutForDelivery,
                    OrderStatus.CancelledByAdmin => order.Status == OrderStatus.Pending ||
                                                     order.Status == OrderStatus.Confirmed ||
                                                     order.Status == OrderStatus.Preparing ||
                                                     order.Status == OrderStatus.ReadyForShipping,
                    _ => false
                };

                if (!isValid)
                    return OperationResult<bool>.Fail($"غير مسموح بتحويل الطلب من {order.Status} إلى {newStatus}");
            }

            // --- تسجيل بيانات الموظفين المسؤولين ---
            if (newStatus == OrderStatus.Confirmed && order.OrderVerifierId == null)
                order.OrderVerifierId = userId;

            if (newStatus == OrderStatus.Preparing && string.IsNullOrEmpty(order.WarehouseHandlerId))
                order.WarehouseHandlerId = userId;

            // --- المنطق الذكي للتسليم والدفع 🔥 ---
            if (newStatus == OrderStatus.Delivered)
            {
                order.DeliveredAt = DateTimeHelper.NowInEgypt();

                if (order.PaymentStatus != PaymentStatus.Paid)
                {
                    var cashTransaction = new TbPaymentTransaction
                    {
                        OrderID = order.ID,
                        Amount = order.TotalAmount,
                        Status = PaymentStatus.Paid,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        GatewayTransactionId = "CASH_" + order.InvoiceNumber,
                        PaymentMethodId = order.PaymentMethodId.GetValueOrDefault() 
                    };

                    var paymentResult = await _paymentService.RecordTransactionAsync(cashTransaction,false);

                    if (!paymentResult.Success)
                        return OperationResult<bool>.Fail("حدث خطأ أثناء تسجيل عملية الدفع.");
                }
            }

            // تحديث الحالة النهائية
            order.Status = newStatus;

            // تسجيل الحركة في سجل التاريخ (Audit Trail)
            await AddOrderHistory(orderId, newStatus, userId, isAdmin);

            await _Data.SaveChangesAsync();
            return OperationResult<bool>.Pass(true, "تم تحديث الحالة بنجاح.");
        }

        public async Task<OperationResult<bool>> ShipOrderWithDeliveryAsync(int orderId, string deliveryId, string userId, bool isAdmin = false)
        {
            var order = await _Data.Orders.FindAsync(orderId);
            if (order == null) return OperationResult<bool>.Fail("عفواً، هذا الطلب غير موجود.");

            // التحقق من الصلاحية: هل هو صاحب الطلب؟
            if (!isAdmin)
            {
                if (order.WarehouseHandlerId != userId)
                    return OperationResult<bool>.Fail("لا يمكنك شحن طلب لم تقم بتجهيزه بنفسك.");

                if (order.Status != OrderStatus.ReadyForShipping)
                    return OperationResult<bool>.Fail("يجب تحويل الطلب لـ 'جاهز للشحن' أولاً.");
            }

            if (string.IsNullOrEmpty(deliveryId))
                return OperationResult<bool>.Fail("يجب اختيار مندوب توصيل.");

            // تنفيذ الشحن
            order.DeliveryManID = deliveryId;
            order.Status = OrderStatus.Shipped;

            var deliveryMan = await _userManager.FindByIdAsync(deliveryId);
            string note = $"تم إسناد الطلب للمندوب: {deliveryMan?.FullName ?? "غير معروف"}";

            await AddOrderHistory(orderId, OrderStatus.Shipped, userId, isAdmin, note);
            await _Data.SaveChangesAsync();

            return OperationResult<bool>.Pass(true, "تمت عملية الشحن وإسناد المندوب بنجاح.");
        }
        public async Task<List<VmDeliveryUser>> GetAvailableDeliveriesAsync()
        {
            var usersInRole = await _userManager.GetUsersInRoleAsync("Delivery");
            return usersInRole.Select(u => new VmDeliveryUser
            {
                Id = u.Id,
                Name = u.FullName,
                Phone = u.PhoneNumber
            }).ToList();
        }


        public async Task<OperationResult<bool>> UpdateOrderStatusAsync(int orderId, OrderStatus newStatus, string userId, bool isAdmin = false)
        {
            var order = await _Data.Orders.FirstOrDefaultAsync(o => o.ID == orderId);

            // 1. التحقق من صحة العملية (Validation)
            var validationResult = ValidateStatusChange(order, newStatus, userId, isAdmin);
            if (!validationResult.Success) return validationResult;

            // 2. تحديث المسؤولين (Responsibility Logging)
            UpdateOrderRoles(order, newStatus, userId);

            // 3. معالجة المدفوعات الذكية (Smart Payment Logic)
            var paymentResult = await HandleOrderPaymentSync(order, newStatus);
            if (!paymentResult.Success) return paymentResult;

            // 4. التحديث النهائي والتاريخ
            order.Status = newStatus;
            await AddOrderHistory(orderId, newStatus, userId, isAdmin);

            await _Data.SaveChangesAsync();
            return OperationResult<bool>.Pass(true, "تم تحديث الحالة بنجاح.");
        }
        private OperationResult<bool> ValidateStatusChange(TbOrder order, OrderStatus newStatus, string userId, bool isAdmin)
        {
            if (order == null) return OperationResult<bool>.Fail("عفواً، هذا الطلب غير موجود.");
            if (newStatus == order.Status) return OperationResult<bool>.Fail("الطلب بالفعل في هذه الحالة.");

            if (!isAdmin)
            {
                if (order.Status == OrderStatus.Delivered || order.Status == OrderStatus.CancelledByAdmin || order.Status == OrderStatus.CancelledByCustomer)
                    return OperationResult<bool>.Fail("لا يمكن تعديل طلب منتهي.");

                // حماية الملكية
                if (order.Status == OrderStatus.Preparing && !string.IsNullOrEmpty(order.WarehouseHandlerId) && order.WarehouseHandlerId != userId)
                    return OperationResult<bool>.Fail("هذا الطلب في عهدة موظف آخر.");

                // الـ State Machine
                bool isValid = newStatus switch
                {
                    OrderStatus.Confirmed => order.Status == OrderStatus.Pending,
                    OrderStatus.Preparing => order.Status == OrderStatus.Confirmed,
                    OrderStatus.ReadyForShipping => order.Status == OrderStatus.Preparing,
                    OrderStatus.Shipped => order.Status == OrderStatus.ReadyForShipping,
                    OrderStatus.OutForDelivery => order.Status == OrderStatus.Shipped,
                    OrderStatus.Delivered => order.Status == OrderStatus.OutForDelivery,
                    OrderStatus.DeliveryFailed => order.Status == OrderStatus.OutForDelivery,
                    _ => false
                };

                if (!isValid) return OperationResult<bool>.Fail($"انتقال غير مسموح من {order.Status} إلى {newStatus}");
            }
            return OperationResult<bool>.Pass(true);
        }
        private async Task<OperationResult<bool>> HandleOrderPaymentSync(TbOrder order, OrderStatus newStatus)
        {
            if (newStatus != OrderStatus.Delivered && newStatus != OrderStatus.DeliveryFailed)
                return OperationResult<bool>.Pass(true);

            var lastTransaction = await _Data.PaymentTransactions
                .Where(t => t.OrderID == order.ID)
                .OrderByDescending(t => t.CreatedAt)
                .FirstOrDefaultAsync();

            // حالة التسليم الناجح
            if (newStatus == OrderStatus.Delivered)
            {
                order.DeliveredAt = DateTimeHelper.NowInEgypt();

                if (lastTransaction != null && lastTransaction.Status == PaymentStatus.Unpaid)
                {
                    lastTransaction.Status = PaymentStatus.Paid;
                    order.PaymentStatus = PaymentStatus.Paid;
                }
                else if (lastTransaction == null || lastTransaction.Status == PaymentStatus.Failed)
                {
                    return await _paymentService.RecordTransactionAsync(new TbPaymentTransaction
                    {
                        OrderID = order.ID,
                        Amount = order.TotalAmount,
                        Status = PaymentStatus.Paid,
                        CreatedAt = DateTimeHelper.NowInEgypt(),
                        GatewayTransactionId = "CASH_" + order.InvoiceNumber + "_" + DateTime.Now.Ticks,
                        PaymentMethodId = order.PaymentMethodId.GetValueOrDefault()
                    }, false);
                }
            }
            // حالة فشل التوصيل
            else if (newStatus == OrderStatus.DeliveryFailed && lastTransaction != null && lastTransaction.Status == PaymentStatus.Unpaid)
            {
                lastTransaction.Status = PaymentStatus.Failed;
                order.PaymentStatus = PaymentStatus.Failed;
            }

            return OperationResult<bool>.Pass(true);
        }
        private void UpdateOrderRoles(TbOrder order, OrderStatus newStatus, string userId)
        {
            if (newStatus == OrderStatus.Confirmed && order.OrderVerifierId == null)
                order.OrderVerifierId = userId;

            if (newStatus == OrderStatus.Preparing && string.IsNullOrEmpty(order.WarehouseHandlerId))
                order.WarehouseHandlerId = userId;
        }
    }
}