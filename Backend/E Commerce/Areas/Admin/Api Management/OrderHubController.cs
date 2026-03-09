using BL;
using BL.Model.Management.Order;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderHubController : ControllerBase
    {
        private readonly IOrdersHub _ordersHub;

        public OrderHubController(IOrdersHub ordersHub)
        {
            _ordersHub = ordersHub;
        }

        // GET: api/OrderHub/GetDashboardData
        [HttpGet("orders-hub")]
        public async Task<ActionResult<VmOrdersHubDashboard>> GetOrdersHubData()
        {
            try
            {
                var data = await _ordersHub.GetOrderManagementStatsAsync(User.GetId(),User.GetRoles());

                if (data == null)
                    return NotFound("No data found");

                return Ok(data);
            }
            catch (Exception ex)
            {
                // هنا ممكن تضيف Logger لو حابب
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}