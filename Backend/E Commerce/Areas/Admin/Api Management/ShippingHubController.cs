using BL;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingHubController : ControllerBase
    {
        private readonly IShippingHub _shippingHub;

        public ShippingHubController(IShippingHub shippingHub)
        {
            _shippingHub = shippingHub;
        }

        // GET: api/ShippingHub/GetDashboardData
        [HttpGet("GetDashboardData")]
        public async Task<IActionResult> GetDashboardData()
        {
            try
            {
                // استدعاء الميثود اللي جهزناها في السيرفيس
                var data = await _shippingHub.GetShippingHubDataAsync();

                // إرجاع البيانات للفرونت إند
                return Ok(data);
            }
            catch (Exception ex)
            {
                // تسجيل الخطأ ورفع رسالة واضحة في حالة حدوث مشكلة في الداتابيز
                return BadRequest(new
                {
                    message = "حدث خطأ أثناء جلب بيانات لوحة تحكم الشحن",
                    error = ex.Message
                });
            }
        }
    }
}