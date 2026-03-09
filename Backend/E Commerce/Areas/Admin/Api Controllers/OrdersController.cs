using BL;
using BL.Services;
using Domains.Enum;
using E_Commerce.Areas.Admin.User_Helper; 
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly IOrder _orderService;

        public OrdersController(IOrder orderService)
        {
            _orderService = orderService;
        }
        // 1. جلب كل الطلبات مع Pagination
        [HttpGet]
        [Authorize(Roles = "Admin,OrderVerifier,Warehouse,Delivery")]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? search,
            [FromQuery] OrderStatus? status,
            [FromQuery] DateTime? fromDate,
            [FromQuery] DateTime? toDate,
            [FromQuery] int pageNumber = 1, // أضفنا رقم الصفحة
            [FromQuery] int pageSize = 10)  // أضفنا حجم الصفحة
        {
            try
            {
                // نمرر التواريخ ومعاملات الـ Pagination للميثود في السيرفس
                var orders = await _orderService.GetAllOrdersAsync(
                    User.GetId(),
                    User.GetRoles(),
                    search,
                    status,
                    fromDate,
                    toDate,
                    pageNumber, // تمرير الرقم
                    pageSize    // تمرير الحجم
                );

                return Ok(orders);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء جلب البيانات: " + ex.Message);
            }
        }    
        
        // 2. جلب تفاصيل طلب محدد
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,OrderVerifier,Warehouse,Delivery")]
        public async Task<IActionResult> GetDetails(int id)
        {
            try
            {
                var order = await _orderService.GetOrderDetailsByIdAsync(id,User.GetId(),User.GetRoles());
                if (order == null) return NotFound("الطلب غير موجود");
                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء جلب تفاصيل الطلب: " + ex.Message);
            }
        }

        // 3. تأكيد الطلب
        [HttpPut("VerifyOrder/{id}")]
        [Authorize(Roles = "Admin,OrderVerifier")]
        public async Task<IActionResult> VerifyOrder(int id)
        {
            try
            {
                // استخدام المساعدات مباشرة في الباراميترز
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.Confirmed, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("خطأ أثناء تأكيد الطلب: " + ex.Message);
            }
        }

        // 4. تحويل الطلب لـ "جاري التجهيز"
        [HttpPut("ProcessOrder/{id}")]
        [Authorize(Roles = "Admin,Warehouse")]
        public async Task<IActionResult> MoveToProcessing(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.Preparing, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("خطأ أثناء تحويل الطلب للتجهيز: " + ex.Message);
            }
        }

        // 5. وضع الطلب في حالة "جاهز للشحن"
        [HttpPut("ReadyForShipping/{id}")]
        [Authorize(Roles = "Admin,Warehouse")]
        public async Task<IActionResult> ReadyForShipping(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.ReadyForShipping, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("خطأ في تحديث جاهزية الشحن: " + ex.Message);
            }
        }

        // 6. شحن الطلب وإسناد مندوب
        [HttpPut("ShipOrder/{id}")]
        [Authorize(Roles = "Admin,Warehouse")]
        public async Task<IActionResult> ShipOrder(int id, [FromBody] string deliveryId)
        {
            try
            {
                // إرسال معرف المستخدم الحالي كمسؤول عن عملية الشحن
                var result = await _orderService.ShipOrderWithDeliveryAsync(id, deliveryId, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء عملية الشحن: " + ex.Message);
            }
        }

        // 7. خروج الطلب للتوصيل
        [HttpPut("OutForDelivery/{id}")]
        [Authorize(Roles = "Admin,Delivery")]
        public async Task<IActionResult> StartDelivery(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.OutForDelivery, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("خطأ في تحديث حالة الخروج للتوصيل: " + ex.Message);
            }
        }

        // 8. تأكيد تسليم الطلب النهائي
        [HttpPut("ConfirmDelivery/{id}")]
        [Authorize(Roles = "Admin,Delivery")]
        public async Task<IActionResult> ConfirmDelivery(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.Delivered, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء تأكيد التسليم: " + ex.Message);
            }
        }

        // 9. تسجيل فشل التسليم
        [HttpPut("DeliveryFailed/{id}")]
        [Authorize(Roles = "Admin,Delivery")]
        public async Task<IActionResult> MarkFailed(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.DeliveryFailed, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("خطأ في تسجيل فشل التوصيل: " + ex.Message);
            }
        }

        // 10. إلغاء الطلب إدارياً
        [HttpPut("CancelOrder/{id}")]
        [Authorize(Roles = "Admin,OrderVerifier")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, OrderStatus.CancelledByAdmin, User.GetId(), User.IsAdmin());
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء إلغاء الطلب: " + ex.Message);
            }
        }

        // 11. تحديث إداري حر (الجوكر)
        [HttpPut("AdminOverrideStatus/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminOverrideStatus(int id, [FromBody] OrderStatus newStatus)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, newStatus, User.GetId(), isAdmin: true);
                return result.Success ? Ok(result) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ في التحديث الإداري الحر: " + ex.Message);
            }
        }

        // 12. جلب قائمة المناديب المتاحين
        [HttpGet("GetAvailableDeliveries")]
        [Authorize(Roles = "Admin,Warehouse")]
        public async Task<IActionResult> GetDeliveries()
        {
            try
            {
                var deliveries = await _orderService.GetAvailableDeliveriesAsync();
                return Ok(deliveries);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء جلب قائمة المناديب: " + ex.Message);
            }
        }
    }
}