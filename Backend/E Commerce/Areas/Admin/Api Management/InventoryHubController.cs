using BL;
using BL.Model.Management;
using BL.Model.Management.Inventory_Hub;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class InventoryHubController : ControllerBase
    {
        private readonly IInventoryHub _inventoryHub;

        public InventoryHubController(IInventoryHub inventoryHub)
        {
            _inventoryHub = inventoryHub;
        }

        // لجلب بيانات لوحة التحكم (العدادات وأحدث الفواتير)
        // GET: api/InventoryHub
        [HttpGet]
        public async Task<ActionResult<VmInventoryHub>> Get()
        {
            var data = await _inventoryHub.GetInventoryHubDataAsync(User.GetId(),User.GetRoles());
            if (data == null)
            {
                return NotFound(new { message = "No inventory data found" });
            }
            return Ok(data);
        }

        // الأكشن الجديد لجلب نواقص المخزن أو المنتجات النافدة
        // GET: api/InventoryHub/alerts?type=low&search=iphone
        [HttpGet("alerts")]
        public async Task<ActionResult<List<VmInventoryAlertProduct>>> GetAlerts([FromQuery] string type, [FromQuery] string search = "")
        {
            // نمرر الـ type (سواء low أو out) والـ search للميثود في الـ Logic
            var data = await _inventoryHub.GetInventoryAlertsAsync(type, search);

            if (data == null)
            {
                return Ok(new List<VmInventoryAlertProduct>()); // نرجع قائمة فارغة بدل null لتجنب مشاكل الـ Map في React
            }

            return Ok(data);
        }
    }
}