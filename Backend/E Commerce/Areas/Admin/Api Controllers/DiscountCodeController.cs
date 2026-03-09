using BL;
using BL.Model.DiscountCode.Details;
using BL.Model.DiscountCode.Request;
using BL.Services;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class DiscountCodeController : ControllerBase
    {
        private readonly IDiscountCode _discountCode;

        public DiscountCodeController(IDiscountCode discountCode)
        {
            _discountCode = discountCode;
        }

        [HttpGet]
        public async Task<IActionResult> Get(
            [FromQuery] string? search,
            [FromQuery] bool? isActive,
            [FromQuery] string? expiryStatus,   // للقائمة المنسدلة "الصلاحية"
            [FromQuery] string? usageCapacity,  // للقائمة المنسدلة "سعة الكود"
            [FromQuery] bool? isSingleUse,
            [FromQuery] decimal? minDisc,
            [FromQuery] decimal? maxDisc,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                // استدعاء الـ Service وتمرير كل المعاملات الجديدة
                var data = await _discountCode.GetAllAsync(
         search, isActive, expiryStatus, usageCapacity,
         isSingleUse, minDisc, maxDisc, pageNumber, pageSize);

                return Ok(data);
            }
            catch (Exception ex)
            {
                // رسالة الخطأ هنا هتظهر لو حصلت مشكلة في الـ Database أو الـ Mapping
                return BadRequest("خطأ أثناء جلب البيانات: " + ex.Message);
            }
        }
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = await _discountCode.GetStatsAsync();
            return Ok(stats);
        }
        [HttpGet("{id}")]
        public async Task<ActionResult<VmDiscountCode>> Get(int id)
        {
            // استدعاء السيرفيس اللي بترجع الـ ViewModel المحمل ببيانات الـ Audit
            var discountCode = await _discountCode.GetByIdAsync(id);

            // التحقق لو الكود مش موجود
            if (discountCode == null)
            {
                return NotFound(new { message = $"كود الخصم رقم {id} غير موجود" });
            }

            return Ok(discountCode);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] VmDiscountCodeRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            try
            {

                var result = await _discountCode.SaveAsync(request, User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + " حدوث خطأ أثناء إضافة الكود");
            }
        }

        

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var result = await _discountCode.DeleteAsync(id, User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف الكود: " + ex.Message);
            }
        }
    }
}