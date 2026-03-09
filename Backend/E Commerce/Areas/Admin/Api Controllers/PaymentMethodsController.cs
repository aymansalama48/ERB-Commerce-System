using BL;
using BL.Model.PaymentMethod.Request;
using BL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // تأكد أن الموظف مسجل دخول للوصول لهذه العمليات
    public class PaymentMethodsController : ControllerBase
    {
        private readonly IPaymentMethod _paymentMethodService;

        public PaymentMethodsController(IPaymentMethod paymentMethodService)
        {
            _paymentMethodService = paymentMethodService;
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(bool onlyActive = false, string? search = null)
        {
            // بنمرر الـ search للخدمة
            var result = await _paymentMethodService.GetAllAsync(onlyActive, search);
            return Ok(result);
        }
        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _paymentMethodService.GetByIdAsync(id);
            if (result == null)
                return NotFound(OperationResult<object>.Fail("وسيلة الدفع غير موجودة"));

            return Ok(result);
        }

        [HttpPost("Save")]
        public async Task<IActionResult> Save([FromForm] VmPaymentMethodRequest model)
        {
            // الحصول على معرف المستخدم الحالي من التوكن
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized(OperationResult<bool>.Fail("يجب تسجيل الدخول أولاً"));

            var result = await _paymentMethodService.SaveAsync(model, userId);

            if (result.Success)
                return Ok(result);

            return BadRequest(result);
        }

        [HttpPatch("ToggleStatus/{id}")]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            var result = await _paymentMethodService.ToggleStatusAsync(id);

            if (result.Success)
                return Ok(result);

            return BadRequest(result);
        }
    }
}