using BL;
using BL.Model.Tax.Request;
using Domains;
using E_Commerce.Areas.Admin.User_Helper; // عشان الـ GetId() تشتغل
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TaxController : ControllerBase
    {
        private readonly ITax _tax;

        public TaxController(ITax tax)
        {
            _tax = tax;
        }

        // GET: api/Tax
        [HttpGet]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Get([FromQuery] string searchName = null, [FromQuery] bool? isActive = null)
        {
            // بنرجع الـ Table ViewModel عشان يكون خفيف للفرونت إند
            var data = await _tax.GetAllAsync(searchName, isActive);
            return Ok(data);
        }

        // GET api/Tax/5
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Get(int id)
        {
            var data = await _tax.GetByIdAsync(id);
            if (data == null)
                return NotFound(new { message = "الضريبة غير موجودة." });

            return Ok(data);
        }

        // POST api/Tax (Handling both Create and Edit)
        [HttpPost]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Post([FromBody] VmTaxRequest model)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            try
            {
                // بنمرر الموديل والـ UserId زي الـ Product بالظبط
                var result = await _tax.SaveAsync(model, User.GetId());

                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء حفظ البيانات: " + ex.Message);
            }
        }

        // DELETE api/Tax/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("معرف الضريبة غير صالح.");

            try
            {
                var result = await _tax.DeleteAsync(id, User.GetId());

                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف الضريبة: " + ex.Message);
            }
        }
    }
}