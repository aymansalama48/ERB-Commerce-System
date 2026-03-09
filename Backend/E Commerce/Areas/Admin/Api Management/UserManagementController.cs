using BL;
using BL.AccountService;
using BL.Model.Management.User;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce.Areas.Admin.Api_Management
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserManagementController : ControllerBase
    {
        private readonly IUser _userService;

        public UserManagementController(IUser userService)
        {
            _userService = userService;
        }
        // GET: api/UserManagement/get-users
        [HttpGet("get-users")]
        public async Task<IActionResult> GetUsers(
            [FromQuery] string? searchTerm,
            [FromQuery] List<string>? roles,
            [FromQuery] bool? isActive,
            [FromQuery] bool? staffOnly,
            [FromQuery] bool? isToday, 
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                var result = await _userService.GetAllUsersAsync(
                    searchTerm,
                    roles,
                    isActive,
                    staffOnly,
                    isToday, // تمريره للـ service
                    pageNumber,
                    pageSize);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching users", error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("get-user-details/{id}")]
        public async Task<IActionResult> GetUserDetails(string id)
         {
            var result = await _userService.GetUserDetailsAsync(id);
            return result.Success ? Ok(result.Data) : NotFound(new { message = result.Message });
        }

        // GET: api/UserManagement/Dashboard
        [HttpGet("Dashboard")]
        public async Task<IActionResult> GetDashboardStats()
        {
            try
            {
                var data = await _userService.GetUsersDashboardDataAsync();

                if (data == null)
                    return NotFound(new { message = "لا توجد بيانات حالياً" });

                return Ok(data);
            }
            catch (Exception ex)
            {
                // تسجيل الخطأ لو حصل مشكلة في السيرفر
                return StatusCode(500, new { message = "حدث خطأ أثناء جلب البيانات", error = ex.Message });
            }
        }

        // ميثود إضافية لو حبيت تجيب المستخدمين الجدد بس في أي وقت
        // GET: api/UserManagement/RecentUsers?count=5
        [HttpGet("RecentUsers")]
        public async Task<IActionResult> GetRecentUsers([FromQuery] int count = 5)
        {
            // ملاحظة: ستحتاج لإضافة هذه الميثود للـ Interface إذا أردت مناداتها بشكل مستقل
            // var users = await _userService.GetRecentUsers(count); 
            // return Ok(users);
            return Ok(); // مؤقتاً
        }
    }
}