using BL; // تأكد من عمل Import للـ Namespace الخاص بالـ Business Logic
using BL.Model.Management.Payment;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    // يفضل إضافة صلاحية الأدمن فقط للوصول لبيانات الدفع
    [Authorize(Roles = "Admin")]
    public class PaymentHubController : ControllerBase
    {
        private readonly IPaymentHub _paymentService;

        public PaymentHubController(IPaymentHub paymentService)
        {
            _paymentService = paymentService;
        }

        // GET: api/PaymentHub/GetStats
        [HttpGet("GetStats")]
        public async Task<IActionResult> GetStats()
        {
            try
            {
                var stats = await _paymentService.GetPaymentStatsAsync();

                if (stats == null)
                    return Ok(new VmPaymentHubStats()); // إرجاع كائن فارغ بدل null

                return Ok(stats);
            }
            catch (Exception ex)
            {
                // تسجيل الخطأ وإرجاع رسالة واضحة
                return BadRequest(new { message = "حدث خطأ أثناء جلب إحصائيات المدفوعات", error = ex.Message });
            }
        }
    }
}