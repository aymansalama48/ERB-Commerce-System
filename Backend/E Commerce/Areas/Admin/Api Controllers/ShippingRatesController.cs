using BL;
using BL.Model.Shipping;
using BL.Model.Shipping.Request; // تأكد من استدعاء الـ Namespace الصحيح
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace E_Commerce.Areas.Admin.Api_Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingRatesController : ControllerBase
    {
        private readonly IShippingRate _rateService; // تأكد من اسم الـ Interface

        public ShippingRatesController(IShippingRate rateService)
        {
            _rateService = rateService;
        }
        //[HttpGet("GetShippingLookups")]
        //public async Task<IActionResult> GetShippingLookups()
        //{
        //    try
        //    {
        //        // بننادي الميثود اللي إنت كتبتها في السيرفيس (نفترض اسم السيرفيس _shippingService)
        //        var data = await _rateService.GetShippingLookupsAsync();

        //        // الـ data هنا هي الـ object اللي فيه الـ methods والـ zones
        //        return Ok(data);
        //    }
        //    catch (Exception ex)
        //    {
        //        // تسجيل الخطأ ورفع رسالة واضحة
        //        return BadRequest(new
        //        {
        //            message = "حدث خطأ أثناء جلب البيانات المساعدة",
        //            error = ex.Message
        //        });
        //    }
        //}
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search)
        {
            // دعم البحث في الجدول
            var data = await _rateService.GetAllAsync(search);
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var rate = await _rateService.GetByIdAsync(id);
            if (rate == null) return NotFound("عذراً، هذه التسعيرة غير موجودة.");
            return Ok(rate);
        }

        [HttpPost]
        public async Task<IActionResult> Save([FromBody] VmShippingRateRequest model)
        {
            // التحقق من صحة الموديل (Data Annotations)
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var result = await _rateService.SaveAsync(model, User.GetId());

            return result.Success ? Ok(result.Message) : BadRequest(result.Message);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            // تمرير الـ UserId عشان الـ Soft Delete والـ Audit
            var result = await _rateService.DeleteAsync(id, User.GetId());

            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}