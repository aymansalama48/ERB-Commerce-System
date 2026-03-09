using BL;
using BL.Model.Brand.Request;
using BL.Services;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using E_Commerce.Models;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,ProductManager")]

    public class BrandController : ControllerBase
    {
        readonly IBrand _brand;
        private readonly IImageService _imageService;

        public BrandController(IBrand brand, IImageService imageService)
        {
            _brand = brand;
            _imageService = imageService;
        }

        [HttpGet("sub-category-options")]
        public async Task<IActionResult> GetSubCategoryOptions()
        {
            try
            {
                var options = await _brand.GetSubCategoryOptionsAsync();


                return Ok(options);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "حدث خطأ أثناء جلب خيارات الفئات", error = ex.Message });
            }
        }

        // GET: api/<BrandController>
        [HttpGet]
        public async Task<IActionResult> Get(
          [FromQuery] string? search,
          [FromQuery] bool? isActive,
          [FromQuery] int pageNumber = 1,
          [FromQuery] int pageSize = 5)
        {
            var result = await _brand.GetAllAsync(search, isActive, pageNumber, pageSize);

            // ملاحظة: الـ result هنا هو كلاس PagedResult اللي انت عملته
            return Ok(result);
        }

        //[HttpGet("GetBySubCat_Id/{Sub_Category_Id}")]
        //public async Task<IActionResult> GetBySubCat_Id(int Sub_Category_Id)
        //{
        //    var result = await _brand.GetAllAsync_By_Category_Id(Sub_Category_Id);
        //    return Ok(result);

        //}

        // GET api/<BrandController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var data = await _brand.GetByIdAsync(id);

            return data != null ? Ok(data) : NotFound("العلامة التجارية غير موجودة.");
        }


        // POST api/<BrandController>
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Post([FromForm] BrandFormRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");
            }
            try
            {


                var result = await _brand.SaveAsync(request, User.GetId());
                return result.Success ? Ok(result.Data) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }




        // DELETE api/<BrandController>/5
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var result = await _brand.DeleteAsync(id, User.GetId());

                if (result.Success)
                    _imageService.DeleteImage(result.Data.LogoUrl);


                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
