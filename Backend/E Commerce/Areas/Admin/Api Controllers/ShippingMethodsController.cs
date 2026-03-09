using BL;
using BL.Model.Shipping.Request;
using BL.Services;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using E_Commerce.Services;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.Api_Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingMethodsController : ControllerBase
    {
        private readonly IShippingMethod _methodService;
        private readonly IImageService _imageService;
        public ShippingMethodsController(IShippingMethod methodService,IImageService imageService)
        {
            _methodService = methodService;
                _imageService = imageService;

        }


        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search)
       {
            try
            {
                var data = await _methodService.GetAllAsync(search);
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"خطأ في جلب البيانات: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var methodVm = await _methodService.GetByIdAsync(id);
                if (methodVm == null) return NotFound("وسيلة الشحن غير موجودة.");
                return Ok(methodVm);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"خطأ أثناء جلب الوسيلة: {ex.Message}");
            }
        }

        [HttpPost]
        public async Task<IActionResult> Save([FromForm] VmShippingMethodRequest model, IFormFile? imageFile)
        {
            try
            {
                if (imageFile != null)
                {
                    if (model.Id != 0)
                    {
                        // جلب مسار الصورة القديمة فقط بدون باقي البيانات
                        var oldImageUrl = await _methodService.GetImageUrlAsync(model.Id);
                        _imageService.DeleteImage(oldImageUrl);
                    }

                    model.LogoUrl = _imageService.UploadImage(imageFile, "shipping-methods");
                }

                var result = await _methodService.SaveAsync(model, User.GetId());
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"خطأ أثناء معالجة البيانات: {ex.Message}");
            }
        }
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                // 1. نجيب مسار الصورة الأول قبل مسح السجل
                var imageUrl = await _methodService.GetImageUrlAsync(id);

                // 2. نمسح السجل من قاعدة البيانات
                var result = await _methodService.DeleteAsync(id,User.GetId());

                if (result.Success)
                {
                    _imageService.DeleteImage(imageUrl);
                    return Ok(result);
                }

                return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"خطأ أثناء حذف البيانات: {ex.Message}");
            }
        }
    }
}
