using BL;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LookupsController : ControllerBase
    {
        private readonly ILookupsService _lookups;

        public LookupsController(ILookupsService lookups)
        {
            _lookups = lookups;
        }

        [HttpGet("taxes")]
        public async Task<IActionResult> GetTaxes()
            => Ok(await _lookups.GetTaxesLookupAsync());

        [HttpGet("main-categories")]
        public async Task<IActionResult> GetMainCategories()
            => Ok(await _lookups.GetMainCategoriesLookupAsync());

        [HttpGet("sub-categories/{mainId}")]
        public async Task<IActionResult> GetSubCategories(int mainId)
            => Ok(await _lookups.GetSubCategoriesByMainIdAsync(mainId));

        [HttpGet("brands/{subId}")]
        public async Task<IActionResult> GetBrands(int subId)
            => Ok(await _lookups.GetBrandsBySubCategoryIdAsync(subId));

        [HttpGet("suppliers")]
        public async Task<IActionResult> GetSuppliers([FromQuery] string? search)
            => Ok(await _lookups.GetSuppliersLookupAsync(search));

        [HttpGet("shipping-methods")]
        public async Task<IActionResult> GetShippingMethods()
            => Ok(await _lookups.GetShippingMethodsLookupAsync());

        [HttpGet("shipping-zones")]
        public async Task<IActionResult> GetShippingZones()
            => Ok(await _lookups.GetShippingZonesLookupAsync());
    }
}