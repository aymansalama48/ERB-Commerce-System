using BL;
using BL.Data;
using BL.Model.Product___Variant___Image.Product.Edit_Model;
using BL.Model.Product___Variant___Image.Product.Request;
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
    public class ProductController : ControllerBase
    {
        private readonly IProduct _product;
        private readonly IProductVariant _ProductVariant;
        private readonly IProductImage _productImage;
        private readonly IImageService _imageService;


        public ProductController(IProduct product, IProductVariant productVariant, IProductImage productImage, IImageService imageService)
        {
            _product = product;
            _ProductVariant = productVariant;
            _productImage = productImage;
            _imageService = imageService;
        }

        [HttpGet("GetProductsForSelection")]
        [Authorize(Roles = "Admin,Warehouse")]
        public async Task<IActionResult> GetProductsForSelection([FromQuery] string? term)
        {
            try
            {
                // استدعاء الميثود اللي بترجع البيانات الخفيفة (ID, Name, Image, Variants)
                var products = await _product.SearchProductsWithVariantsAsync(term);

                return Ok(products);
            }
            catch (Exception ex)
            {
                return BadRequest($"حدث خطأ أثناء جلب قائمة الاختيار: {ex.Message}");
            }
        }

        // GET: api/<ProductController>
        [HttpGet]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Get([FromQuery] ProductFilterRequest filter)
        {
            try
            {
                // هننادي على الميثود الجديدة اللي عملناها في الـ BL
                var products = await _product.GetFilteredAsync(filter);

                // بنرجع Ok ومعاها لستة المنتجات
                return Ok(products);
            }
            catch (Exception ex)
            {
                // رسالة خطأ واضحة في حالة حدوث مشكلة
                return BadRequest($"حدث خطأ أثناء جلب المنتجات: {ex.Message}");
            }
        }

        // GET api/<ProductController>/5

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Get(int id) // تغيير النوع لـ IActionResult
        {
            // استلام البيانات بالـ VM الجديد
            var data = await _product.GetByIdAsync(id);

            // التحقق من وجود البيانات
            if (data == null)
            {
                return NotFound(new { message = "عذراً، المنتج غير موجود أو تم حذفه." });
            }

            return Ok(data);
        }
        // POST api/<ProductController>
        [HttpPost]
        [Authorize(Roles = "Admin,ProductManager")]

        public async Task<IActionResult> Post([FromForm] CreateProductRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            try
            {
                //var product = new TbProduct
                //{
                //    NameAR = request.NameAR,
                //    NameEN = request.NameEN,
                //    Description = request.Description,
                //    SubCategoryID = request.SubCategoryID,
                //    BrandID = request.BrandID,
                //    IsDeleted = false,
                //    IsActive = request.IsActive,
                //    MainImageUrl = ImageUploadHelper.UploadImage(request.MainImage, "ProductImage"),
                //    CreatedAt = DateTimeHelper.NowInEgypt(),
                //    TaxID = request.TaxID,
                //    Variants = request.Variants.Select(a => new TbProductVariant()
                //    {
                //        IsActive = true,
                //        SKU = a.SKU,
                //        Color = a.Color,
                //        Price = a.Price,
                //        IsDeleted = false,
                //        CreatedAt = DateTimeHelper.NowInEgypt(),
                //        DiscountPrice = a.DiscountPrice,
                //        DiscountPercent = a.DiscountPercent,
                //        Properties = a.Properties.Select(p => new TbProductVariantProperty()
                //        {
                //            CreatedAt = DateTimeHelper.NowInEgypt(),
                //            IsActive = true,
                //            IsDeleted = false,
                //            Title = p.Title,
                //            Value = p.Value
                //        }).ToList(),
                //        Images = a.Images.Select(i => new TbProductImage()
                //        {
                //            IsActive = true,
                //            IsDeleted = false,
                //            ImageUrl = ImageUploadHelper.UploadImage(i.File, "VariantImage"),
                //            IsMain = i.IsMain
                //        }).ToList()
                //    }).ToList()
                //};

                // تمرير الـ UserId هنا
                var isSaved = await _product.SaveAsync(request, User.GetId());

                return isSaved.Success ? Ok(isSaved.Message) : BadRequest(isSaved.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + "حدث خطأ");
            }
        }


        [HttpPut("UpdateBasicInfo/{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> UpdateBasicInfo(int id, [FromBody] EditBasicInfoProduct model)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

            try
            {
                

                // تمرير الـ UserId هنا
                var isUpdated = await _product.EditMainAsync(model,id, User.GetId());
                return isUpdated.Success ? Ok(isUpdated.Message) : BadRequest(isUpdated.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + "حدث خطأ");
            }
        }


        [HttpPut("UpdateCategory/{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> UpdateCategory(int id, [FromBody] EditProductCategory model)
        {
            if (!ModelState.IsValid)
                return BadRequest("فشل التحقق من صحة البيانات المختارة.");
            try
            {
                var result = await _product.UpdateCategoryAndBrandAsync(id, model.SubCategoryID, model.BrandID, User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + "حدث خطأ");
            }
        }


        [HttpPut("UpdateMainImage/{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> UpdateMainImage(int id, IFormFile mainImage)
        {
            if (mainImage == null || mainImage.Length == 0)
                return BadRequest("يرجى اختيار صورة صالحة.");

            try
            {
                string imageUrl =  _imageService.UploadImage(mainImage, "ProductImage");

                string? oldImageUrl = await _product.GetProductMainImageUrlAsync(id);
                if (oldImageUrl != null)
                {
                    _imageService.DeleteImage(oldImageUrl);
                }

                var result = await _product.UpdateMainImageAsync(id, imageUrl, User.GetId());

                return result.Success ? Ok(new { Message = result.Message, ImageUrl = imageUrl }) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message + "حدث خطأ");
            }
        }


        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,ProductManager")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0)
                return BadRequest("معرف المنتج غير صالح.");

            try
            {
                // تمرير الـ UserId هنا
                var result = await _product.DeleteAsync(id, User.GetId());
                return result.Success ? Ok(result.Message) : BadRequest(result.Message);
            }
            catch (Exception ex)
            {
                return BadRequest("لم يتم حذف المنتج" + ex.Message);
            }
        }
    }
}