using BL;
using BL.Services;
using E_Commerce.Areas.Admin.User_Helper;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,ProductManager")]

    public class ProductImageController : ControllerBase
    {
        private readonly IProductImage _productImage;
        private readonly IImageService _imageService;
        public ProductImageController(IProductImage productImage, IImageService imageService)
        {
            _productImage = productImage;
            _imageService = imageService;
        }

        [HttpPost("UploadVariantImage/{variantId}")]
        public async Task<IActionResult> UploadVariantImage(int variantId, IFormFile image)
        { 
            if (image == null || image.Length == 0)
                return BadRequest("يرجى اختيار صورة صالحة.");
            try
            {
                string imageUrl = _imageService.UploadImage(image, "Variants");

                var result = await _productImage.AddVariantImageAsync(variantId, imageUrl,User.GetId());

                return result.Success ? Ok(new { Message = "تمت إضافة الصورة", Image = result.Data }) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("SetMainVariantImage/{variantId}/{imageId}")]
        public async Task<IActionResult> SetMainVariantImage(int variantId, int imageId)
        {
            if (variantId <= 0 || imageId <= 0)
                return BadRequest("معرف المتغير أو الصورة غير صالح.");
            try
            {
                var result = await _productImage.SetMainVariantImageAsync(variantId, imageId,User.GetId());
                return result.Success ? Ok("تم تعيين الصورة كصورة أساسية") : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ: " + ex.Message);
            }

        }

        [HttpDelete("DeleteVariantImage/{imageId}")]
        public async Task<IActionResult> DeleteVariantImage(int imageId)
        {
            try
            {
                if (imageId <= 0)
                    return BadRequest("معرف الصورة غير صالح.");

                var result = await _productImage.DeleteImageByIdAsync(imageId,User.GetId());
                if (!result.Success)
                {
                    return BadRequest(result.Message);
                }

                _imageService.DeleteImage(result.Data.ImageUrl);

                return Ok(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("حدث خطأ أثناء الحذف: " + ex.Message);
            }

        }
    }
}
