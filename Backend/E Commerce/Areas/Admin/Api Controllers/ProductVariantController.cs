using BL;
using BL.Model.Product___Variant___Image.Product.Edit_Model;
using BL.Services;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,ProductManager")]
    public class ProductVariantController : ControllerBase
    {
        private readonly IProductVariant _ProductVariant;
            private readonly IImageService _imageService;
        public ProductVariantController(IProductVariant productVariant, IImageService imageService)
        {
            _ProductVariant = productVariant;
            _imageService = imageService;
        }


        [HttpPut("UpdateVariant/{ProductId}")]
        public async Task<IActionResult> UpdateVariant(int ProductId, [FromForm] EditProductVariant model)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المختارة.");

            try
            {
              

                // تمرير الـ UserId للخدمة
                var result = await _ProductVariant.SaveVariantAsync(model, ProductId, User.GetId());

                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء معالجة البيانات: " + ex.Message);
            }
        }

        // DELETE api/<ProductVariantController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("المعرف غير صالح");

            try
            {
                var result = await _ProductVariant.DeleteVariantAsync(id, User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ اثناء الحذف " + ex.Message);
            }
        }
    }
}