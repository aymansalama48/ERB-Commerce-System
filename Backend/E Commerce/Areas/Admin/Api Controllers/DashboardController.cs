using BL;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Warehouse,Delivery,ProductManager,OrderVerifier")]

    public class DashboardController : ControllerBase
    {
        private readonly IHomeDashboard _service;
        public DashboardController(IHomeDashboard service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboardData()
        {
            var data = await _service.GetDashboardDataAsync(User.GetId(),User.GetRoles());
            return Ok(data);
        }



    }
}