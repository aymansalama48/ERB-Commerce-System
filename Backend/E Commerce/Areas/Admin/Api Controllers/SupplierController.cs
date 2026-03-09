using BL;
using BL.Model.Supplier; // تأكد من استدعاء الـ Namespaces الجديدة
using BL.Model.Supplier.Request;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Warehouse")]
    public class SupplierController : ControllerBase
    {
        private readonly ISupplier _supplierService;

        public SupplierController(ISupplier supplierService)
        {
            _supplierService = supplierService;
        }

        // GET: api/Supplier
        [HttpGet]
        public async Task<IActionResult> Get(
            [FromQuery] string? search,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                // الـ Service الآن ترجع PagedResult<VmSupplierTable>
                var result = await _supplierService.GetAllAsync(search, pageNumber, pageSize);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "خطأ في جلب بيانات الموردين: " + ex.Message });
            }
        }

        // GET api/Supplier/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            // الـ Service الآن ترجع VmSupplierDetails شاملة بيانات الـ Audit
            var data = await _supplierService.GetByIdAsync(id);
            if (data == null)
                return NotFound(new { message = "المورد غير موجود." });

            return Ok(data);
        }

        // POST api/Supplier
        // ملاحظة: ميثود الـ SaveAsync في الـ Service تتعامل مع (Add و Update)
        // لذا سنستخدم Post لعملية الحفظ الشاملة
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] VmSupplierRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                // نمرر الـ Request مباشرة للـ Service دون عمل Mapping يدوي هنا
                var result = await _supplierService.SaveAsync(request, User.GetId());

                if (result.Success)
                    return Ok(new { message = result.Message, data = result.Data });

                return BadRequest(new { message = result.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "حدث خطأ أثناء حفظ المورد: " + ex.Message });
            }
        }

        // DELETE api/Supplier/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest(new { message = "معرف المورد غير صالح." });

            try
            {
                var result = await _supplierService.DeleteAsync(id, User.GetId());
                return result.Success ? Ok(new { message = result.Message }) : BadRequest(new { message = result.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "لم يتم حذف المورد: " + ex.Message });
            }
        }
    }
}