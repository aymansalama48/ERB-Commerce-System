using BL;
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
    public class SupCategoryController : ControllerBase
    {
        private readonly ISubCategories _subCategories;

        public SupCategoryController(ISubCategories sub)
        {
            _subCategories = sub;
        }

        // GET: api/SupCategory
        [HttpGet]
        public async Task<IEnumerable<TbSubCategory>> Get()
        {
            return await _subCategories.GetAllAsync();
        }

        // GET api/SupCategory/5
        [HttpGet("{id}")]
        public async Task<TbSubCategory> Get(int id)
        {
            var data = await _subCategories.GetByIdAsync(id);
            return data;
        }

        [HttpGet("GetByMainCat/{MainCat_id}")]
        public async Task<IEnumerable<TbSubCategory>> GetByMainCat(int MainCat_id)
        {
            return await _subCategories.GetSubAsync_By_MainCat_Id(MainCat_id);
        }

        // POST api/SupCategory
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] TbSubCategory model)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            try
            {
                var isSaved = await _subCategories.SaveAsync(model,User.GetId());
                return isSaved.Success ? Ok(isSaved.Message) : BadRequest(isSaved.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + "حدث خطأ");
            }
        }


        // DELETE api/SupCategory/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("معرف الصورة غير صالح.");

            try
            {
                var result = await _subCategories.DeleteAsync(id,User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف المنتج" + ex.Message);
            }
        }
    }
}