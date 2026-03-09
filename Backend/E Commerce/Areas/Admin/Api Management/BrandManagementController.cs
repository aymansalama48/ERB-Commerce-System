using BL;
using BL.Model.Management.Brand;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class BrandManagementController : ControllerBase
    {
        private readonly IBrandManagement _brandManagement;

        public BrandManagementController(IBrandManagement brandManagement)
        {
            _brandManagement = brandManagement;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            try
            {
                var stats = await _brandManagement.GetBrandsManagementStatsAsync();

                return Ok(new { data = stats });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "حدث خطأ أثناء جلب بيانات الإحصائيات", error = ex.Message });
            }
        }

    }
}