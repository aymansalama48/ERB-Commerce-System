using BL;
using BL.Model.Purchase_Invoice.Request;
using BL.Services;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Warehouse")]
    public class PurchaseInvoiceController : ControllerBase
    {
        private readonly IPurchaseInvoice _purchaseInvoice;

        public PurchaseInvoiceController(IPurchaseInvoice purchaseInvoice)
        {
            _purchaseInvoice = purchaseInvoice;
        }

        //[HttpGet("suppliers-lookup")]
        //public async Task<IActionResult> GetSuppliersLookup([FromQuery] string? searchTerm = null)
        //{
        //    var result = await _purchaseInvoice.GetSuppliersLookupAsync(searchTerm);
        //    return Ok(result);
        //}
        // GET: api/PurchaseInvoice
        [HttpGet]
        public async Task<IActionResult> Get(
                [FromQuery] string? searchTerm,
                [FromQuery] int? supplierId,
                [FromQuery] DateTime? fromDate,
                [FromQuery] DateTime? toDate,
                [FromQuery] int pageNumber = 1,
                [FromQuery] int pageSize = 10)
        {
            var result = await _purchaseInvoice.GetAllAsync(
                User.GetId(),
                User.GetRoles(),
                searchTerm,
                supplierId,
                fromDate,
                toDate,
                pageNumber,
                pageSize);

            return Ok(result);
        }

        // GET api/PurchaseInvoice/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
     

            var invoice = await _purchaseInvoice.GetByIdAsync(id, User.GetId(), User.GetRoles());

            if (invoice == null)
                return NotFound("الفاتورة غير موجودة أو ليس لديك صلاحية للوصول إليها.");

            return Ok(invoice);
        }

        // POST api/PurchaseInvoice
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] PurchaseInvoiceRequest request)
        {
            // 1. التحقق من صحة المدخلات (Validation Attributes)
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            // 2. تمرير الـ Request مباشرة للخدمة
            // الخدمة الآن هي المسؤولة عن تحويله لـ Entity وحسابه وحفظه
            var result = await _purchaseInvoice.SaveAsync(request, User.GetId());

            // 3. الرد بناءً على نتيجة العملية
            return result.Success ? Ok(result.Message) : BadRequest(result.Message);
        }        // DELETE api/PurchaseInvoice/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("معرف الفاتورة غير صالح.");

            try
            {
                var result = await _purchaseInvoice.DeleteAsync(id,User.GetId(),User.GetRoles());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف الفاتورة: " + ex.Message);
            }
        }
    }
}