using BL; // التأكد من استدعاء الـ Business Layer
using BL.Model.Management;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductManagementController : ControllerBase
    {
        private readonly IProductManagement _productManagement;

        // حقن الخدمة في الكنترولر عبر الـ Constructor
        public ProductManagementController(IProductManagement productManagement)
        {
            _productManagement = productManagement;
        }

        // GET: api/ProductManagement/GetStats
        [HttpGet("GetStats")]
        public async Task<IActionResult> GetStats()
        {
            try
            {
                var stats = await _productManagement.GetProductManagementStatsAsync();

                if (stats == null)
                    return NotFound("لا توجد بيانات حالياً");

                return Ok(stats); // بيرجع الـ JSON للـ React مع Status 200
            }
            catch (Exception ex)
            {
                // هنا ممكن تسجل الخطأ في Log file
                return StatusCode(500, $"حدث خطأ داخلي: {ex.Message}");
            }
        }
    }
}