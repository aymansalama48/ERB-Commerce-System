using BL;
using Domains.Enum;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.Api_Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    // يفضل تفعيل الحماية للأدمن فقط لأنها بيانات مالية حساسة
    [Authorize(Roles = "Admin")]
    public class PaymentTransactionsController : ControllerBase
    {
        private readonly IPaymentTransaction _transactionService;

        public PaymentTransactionsController(IPaymentTransaction transactionService)
        {
            _transactionService = transactionService;
        }

        /// <summary>
        /// جلب كافة المعاملات المالية مع دعم الفلترة والتقسيم
        /// </summary>
        /// <param name="search">البحث برقم الفاتورة أو اسم العميل</param>
        /// <param name="status">الفلترة بحالة الدفع (Paid, Unpaid, etc)</param>
        /// <param name="isCash">true للكاش فقط، false للأونلاين فقط</param>
        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? search,
            [FromQuery] PaymentStatus? status,
            [FromQuery] bool? isCash,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                var result = await _transactionService.GetAllAsync(search, status, isCash, pageNumber, pageSize);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "حدث خطأ أثناء جلب المعاملات", error = ex.Message });
            }
        }

        /// <summary>
        /// جلب تفاصيل معاملة مالية محددة عن طريق الـ ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var transaction = await _transactionService.GetByIdAsync(id);

                if (transaction == null)
                    return NotFound(new { message = "المعاملة المالية المطلوبة غير موجودة" });

                return Ok(transaction);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "حدث خطأ أثناء جلب بيانات المعاملة", error = ex.Message });
            }
        }

        /// <summary>
        /// جلب كافة الحركات المالية الخاصة بطلب (Order) معين
        /// </summary>
        [HttpGet("OrderTransactions/{orderId}")]
        public async Task<IActionResult> GetByOrderId(int orderId)
        {
            try
            {
                var transactions = await _transactionService.GetOrderTransactionsAsync(orderId);
                return Ok(transactions);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "حدث خطأ أثناء جلب حركات الطلب", error = ex.Message });
            }
        }
    }
}
