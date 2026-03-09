using BL;
using BL.Model.Category.Details;
using BL.Model.Category.Request;
using Domains;
using E_Commerce.Areas.Admin.User_Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace E_Commerce.Areas.Admin.ApiControllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,ProductManager")]

    public class MainCategoryController : ControllerBase
    {
        private readonly IMainCategories _mainCategories;

        public MainCategoryController(IMainCategories iMainCategories)
        {
            _mainCategories = iMainCategories;
        }

        // GET: api/MainCategory
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] string? search, [FromQuery] bool? isActive, [FromQuery] int pageNumber = 1)
        {
            var result = await _mainCategories.GetAllAsync(search, isActive, pageNumber);
            return Ok(result);
        }



        // GET api/MainCategory/5
        // GET api/MainCategory/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VmMainCategoryDetails>> Get(int id)
        {
            // بننادي الميثود اللي بترجع الـ ViewModel اللي فيه بيانات الرقابة والـ SubCategories
            var data = await _mainCategories.GetCategoryDetailsAsync(id);

            if (data == null)
            {
                return NotFound(new { message = "هذه الفئة غير موجودة" });
            }

            return Ok(data);
        }

        // POST api/MainCategory
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] VmMainCategoryRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("بيانات غير صالحة.");

            var result = await _mainCategories.SaveAsync(model, User.GetId());

            return result.Success ? Ok(result) : BadRequest(result.Message);
        }


        // DELETE api/MainCategory/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("معرف الصورة غير صالح.");

            try
            {
                var result = await _mainCategories.DeleteAsync(id, User.GetId());

                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف المنتج" + ex.Message);
            }
        }
    }
}