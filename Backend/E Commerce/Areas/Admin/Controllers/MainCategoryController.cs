using BL;
using Domains;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Controllers
{
    [Area("Admin")]
    public class MainCategoryController : Controller
    {
        private readonly IMainCategories IMainCategories;
        public MainCategoryController(IMainCategories iMainCategories)
        {
            IMainCategories = iMainCategories;
        }
        public IActionResult Index()
        {
            var data = IMainCategories.GetAllAsync();
            return View(data);
        }
    }
}
