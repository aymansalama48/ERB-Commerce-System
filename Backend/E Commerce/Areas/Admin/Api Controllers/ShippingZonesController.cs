using BL;
using BL.Model.Shipping.Request;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.Api_Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingZonesController : ControllerBase
    {
        private readonly IShippingZone _zoneService;
        public ShippingZonesController(IShippingZone zoneService) => _zoneService = zoneService;

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search)
        {
            var data = await _zoneService.GetAllAsync(search);
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var zoneVm = await _zoneService.GetByIdAsync(id);
                if (zoneVm == null) return NotFound("المنطقة غير موجودة.");
                return Ok(zoneVm);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "خطأ في جلب بيانات المنطقة.");
            }
        }

        [HttpPost]
        public async Task<IActionResult> Save([FromBody] VmShippingZoneRequest model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var result = await _zoneService.SaveAsync(model, User.GetId()); // تأكد من وجود GetId() extension
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _zoneService.DeleteAsync(id, User.GetId());
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
