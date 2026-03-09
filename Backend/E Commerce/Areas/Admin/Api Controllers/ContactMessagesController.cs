using BL;
using BL.Services;
using Domains;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactMessagesController : ControllerBase
    {
        private readonly IContactService _contactService;

        public ContactMessagesController(IContactService contactService)
        {
            _contactService = contactService;
        }

        // 1️⃣ جلب كل الرسائل (للأدمن فقط)
        // GET: api/ContactMessages
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? searchTerm,
            [FromQuery] bool? isRead,
            [FromQuery] DateTime? dateFrom,
            [FromQuery] DateTime? dateTo,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            var result = await _contactService.GetAllMessagesAsync(searchTerm, isRead, dateFrom, dateTo, pageNumber, pageSize);
            return Ok(result);
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = await _contactService.GetContactStatsAsync();
            return Ok(stats);
        }
        // 2️⃣ إرسال رسالة جديدة (متاح للكل - Public)
        // POST: api/ContactMessages/send

        [AllowAnonymous]
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] TbContactMessage model)
        {
            if (!ModelState.IsValid)
                return BadRequest(OperationResult<bool>.Fail("البيانات المرسلة غير صالحة."));

            var result = await _contactService.SaveMessageAsync(model);

            if (result.Success)
                return Ok(result);

            return BadRequest(result);
        }

        // 3️⃣ الرد على رسالة (للأدمن فقط)
        // POST: api/ContactMessages/reply
        [HttpPost("reply")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Reply([FromBody] ReplyRequest request)
        {
            if (string.IsNullOrEmpty(request.ReplyBody))
                return BadRequest(OperationResult<bool>.Fail("يجب كتابة نص للرد."));

            var result = await _contactService.ReplyToMessageAsync(request.MessageId, request.ReplyBody);

            if (result.Success)
                return Ok(result);

            return BadRequest(result);
        }
    }

    // Class بسيط لاستلام بيانات الرد
    public class ReplyRequest
    {
        public int MessageId { get; set; }
        public string ReplyBody { get; set; } = string.Empty;
    }
}