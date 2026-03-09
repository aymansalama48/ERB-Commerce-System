using BL;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductHubController : ControllerBase
    {
        private readonly IProductHub _service;
        public ProductHubController(IProductHub service)
        {
            _service = service;
        }
        [HttpGet("products-hub-stats")]
        public async Task<IActionResult> GetProductsHubStats()
        {
            var data = await _service.GetProductsHubStatsAsync();
            return Ok(data);
        }
    }
}
