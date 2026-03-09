using BL;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesManagementController : ControllerBase
    {
        private readonly ICategoriesManagement _categoriesService;

        // حقن الخدمة في الكونستركتور
        public CategoriesManagementController(ICategoriesManagement categoriesService)
        {
            _categoriesService = categoriesService;
        }

        // GET: api/CategoriesManagement/GetInitialData
        [HttpGet("GetInitialData")]
        public async Task<IActionResult> GetInitialData()
        {
            try
            {
                // استدعاء البيانات الشاملة (الإحصائيات والجداول)
                var data = await _categoriesService.GetCategoryManagementStatsAsync();

                if (data == null)
                {
                    return NotFound(new { message = "لم يتم العثور على بيانات" });
                }

                return Ok(data);
            }
            catch (Exception ex)
            {
                // تسجيل الخطأ وإرجاع رسالة مناسبة
                return StatusCode(500, new { message = "حدث خطأ داخلي", error = ex.Message });
            }
        }

    }
}