//using BL.Data;
//using BL.Model.Management.User;
//using BL.Services;
//using Domains;
//using E_Commerce.Areas.Admin.User_Helper;
//using E_Commerce.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Identity;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.EntityFrameworkCore;
//using Microsoft.IdentityModel.Tokens;
//using System;
//using System.Collections.Generic;
//using System.IdentityModel.Tokens.Jwt;
//using System.Linq;
//using System.Security.Claims;
//using System.Text;
//using System.Threading.Tasks;

//namespace E_Commerce.Areas.Admin.Api_Auth
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    public class AccountController1 : ControllerBase
//    {
//        private readonly UserManager<AppUser> _userManager;
//        private readonly SignInManager<AppUser> _signInManager;
//        private readonly RoleManager<IdentityRole> _roleManager;

//        private readonly AppDbContext _Data;

//        private readonly IConfiguration _config;
//        private readonly IEmailService _emailService;
//        private readonly IImageService _imageService;


//        public AccountController(UserManager<AppUser> userManager, SignInManager<AppUser> signInManager, IConfiguration config, IEmailService emailService, RoleManager<IdentityRole> roleManager,AppDbContext data, IImageService imageService)
//        {
//            _userManager = userManager;
//            _signInManager = signInManager;
//            _config = config;
//            _emailService = emailService;
//            _roleManager = roleManager;
//            _Data = data;
//            _imageService = imageService;
//        }
       
//        [Authorize(Roles ="Admin")]
//        [HttpGet("get-users")]
//        public async Task<IActionResult> GetUsers(
//    [FromQuery] string? searchTerm,
//    [FromQuery] string? role,
//    [FromQuery] bool? isActive,
//    [FromQuery] int pageNumber = 1, // القيمة الافتراضية صفحة 1
//    [FromQuery] int pageSize = 10)  // القيمة الافتراضية 10 مستخدمين
//        {
//            try
//            {
//                var query = _Data.Users.AsNoTracking();

//                // 1. الفلترة (كما هي في كودك)
//                if (!string.IsNullOrWhiteSpace(searchTerm))
//                {
//                    query = query.Where(u =>
//                        EF.Functions.Like(u.FirstName, $"%{searchTerm}%") ||
//                        EF.Functions.Like(u.LastName, $"%{searchTerm}%") ||
//                        EF.Functions.Like(u.PhoneNumber, $"%{searchTerm}%") ||
//                        EF.Functions.Like(u.Email, $"%{searchTerm}%"));
//                }

//                if (!string.IsNullOrWhiteSpace(role))
//                {
//                    query = query.Where(u => u.UserRoles.Any(r => r.Role.Name == role));
//                }

//                if (isActive.HasValue)
//                {
//                    query = query.Where(u => u.IsActive == isActive.Value);
//                }

//                // 2. حساب العدد الإجمالي قبل التقطيع (Skip/Take)
//                var totalCount = await query.CountAsync();

//                // 3. تطبيق الـ Pagination والتحويل لـ ViewModel
//                var usersData = await query
//                    .OrderByDescending(u => u.CreatedAt) // ترتيب منطقي للأحدث
//                    .Skip((pageNumber - 1) * pageSize)   // تخطي العناصر السابقة
//                    .Take(pageSize)                      // جلب عناصر الصفحة الحالية فقط
//                    .Select(u => new VmUsersTable
//                    {
//                        Id = u.Id,
//                        FirstName = u.FirstName,
//                        LastName = u.LastName,
//                        FullName = u.FullName,
//                        UserName = u.UserName,
//                        Email = u.Email,
//                        PhoneNumber = u.PhoneNumber,
//                        ImageUser = u.ProfileImageUrl,
//                        IsActive = u.IsActive,
//                        CreatedAt = u.CreatedAt.ToString("yyyy-MM-dd"),
//                        Roles = u.UserRoles.Select(s => s.Role.Name).ToList()
//                    })
//                    .ToListAsync();

//                // 4. تغليف البيانات داخل PagedResult
//                var result = new PagedResult<VmUsersTable>
//                {
//                    Data = usersData,
//                    TotalCount = totalCount,
//                    PageNumber = pageNumber,
//                    PageSize = pageSize
//                };

//                return Ok(result);
//            }
//            catch (Exception)
//            {
//                return StatusCode(500, "Internal Server Error");
//            }
//        }
//        [Authorize(Roles = "Admin")]
//        [HttpGet("get-user-details/{id}")]
//        public async Task<IActionResult> GetUserDetails(string id)
//        {
//            var user = await _userManager.Users
//                .AsNoTracking()
//                .Where(u => u.Id == id)
//                .Select(u => new VmUserDetails
//                {
//                    Id = u.Id,
//                    FullName = u.FullName,
//                    Email = u.Email,
//                    PhoneNumber = u.PhoneNumber,
//                    IsActive = u.IsActive,
//                    ImageUser=u.ProfileImageUrl,
//                    CreatedAt = u.CreatedAt.ToString("yyyy-MM-dd"),
//                    Roles = u.UserRoles.Select(r => r.Role.Name).ToList(),

//                    Addresses = u.Addresses.Select(a => new VmUserAddress
//                    {
//                        AddressLine = a.AddressLine,
//                        Region = a.Region,
//                        City = a.City,
//                        IsDefault = a.IsDefault
//                    }).ToList(),

//                    OrderStats = new VmUserOrderStats
//                    {
//                        TotalOrders = u.Orders.Count(),
//                        TotalSpent = u.Orders.Sum(o => o.TotalAmount),
//                        CartItemsCount = u.Cart.Items.Count()
//                    },

//                    LastOrders = u.Orders
//                        .OrderByDescending(o => o.CreatedAt)
//                        .Take(5)
//                        .Select(o => new VmUserOrderHistory
//                        {
//                            OrderId = o.ID,
//                            OrderNumber = o.InvoiceNumber,
//                            CreatedAt = o.CreatedAt,
//                            TotalAmount = o.TotalAmount,
//                            Status = o.Status.ToString()
//                        }).ToList(),

//                    Reviews = u.Reviews.Select(r => new VmUserReview
//                    {
//                        ProductName = r.Product.NameAR,
//                        Rating = r.Rating,
//                        Comment = r.Comment,
//                        CreatedAt = r.CreatedAt
//                    }).ToList()
//                })
//                .FirstOrDefaultAsync();

//            if (user == null) return NotFound(new { message = "User not found" });

//            return Ok(user);
//        }

//        [Authorize(Roles = "Admin")]
//        [HttpGet("get-roles")]
//        public async Task<IActionResult> GetRoles()
//        {
//            // بنجيب كل الأدوار اللي سجلناها (Admin, Warehouse, Delivery)
//            var roles = await _roleManager.Roles.Select(r => r.Name).ToListAsync();
//            return Ok(roles);
//        }

//        [AllowAnonymous]
//        [HttpPost("login")]
//        public async Task<IActionResult> Login([FromBody] LoginRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

//            try
//            {
//                var user = await _userManager.FindByNameAsync(model.UsernameOrEmail) ??
//                           await _userManager.FindByEmailAsync(model.UsernameOrEmail);

//                if (user == null)
//                    return BadRequest("اسم المستخدم أو كلمة المرور غير صحيحة.");

//                var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);
//                if (!result.Succeeded)
//                    return BadRequest("اسم المستخدم أو كلمة المرور غير صحيحة.");
//                if (!user.IsActive)
//                {
//                    return BadRequest("هذا الحساب محظور حالياً. يرجى التواصل مع الإدارة.");
//                }
//                var token = await GenerateJwtTokenAsync(user);
//                var roles = await _userManager.GetRolesAsync(user);

//                return Ok(new
//                {
//                    Token = token,
//                    User = new
//                    {
//                        Name = user.FullName,
//                        UserName = user.UserName,
//                        Email = user.Email,
//                        Image = user.ProfileImageUrl,
//                        Roles = roles
//                    }
//                });
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }

//        [Authorize(Roles = "Admin")]
//        [HttpPost("register")]
//        public async Task<IActionResult> Register([FromBody] RegisterRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

//            try
//            {
//                var userExists = await _userManager.FindByEmailAsync(model.Email) ??
//                                 await _userManager.FindByNameAsync(model.UserName);

//                if (userExists != null)
//                    return BadRequest("المستخدم أو البريد الإلكتروني مسجل بالفعل!");

//                var user = new AppUser
//                {
//                    FirstName = model.FirstName,
//                    LastName = model.LastName,
//                    UserName = model.UserName,
//                    Email = model.Email,
//                    PhoneNumber = model.PhoneNumber,
//                    CreatedAt = DateTimeHelper.NowInEgypt(),
//                    SecurityStamp = Guid.NewGuid().ToString()
//                };

//                var result = await _userManager.CreateAsync(user, model.Password);
//                if (result.Succeeded)
//                {
//                    await _userManager.AddToRoleAsync(user, model.RoleName);
//                    return Ok("تم إنشاء حساب الأدمن بنجاح!");
//                }

//                return BadRequest(result.Errors.FirstOrDefault()?.Description ?? "فشل إنشاء الحساب");
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }

//        [Authorize]
//        [HttpGet("profile")]
//        public async Task<IActionResult> GetProfile()
//        {
//            try
//            {
//                var user = await _userManager.GetUserAsync(User);
//                if (user == null) return BadRequest("المستخدم غير موجود");

//                var roles = await _userManager.GetRolesAsync(user);

//                return Ok(new
//                {
//                    user.FirstName,
//                    user.LastName,
//                    user.UserName,
//                    user.Email,
//                    user.PhoneNumber,
//                    JoinDate = user.CreatedAt.ToString("yyyy-MM-dd"),
//                    Roles = roles,
//                    ProfileImage = user.ProfileImageUrl
//                });
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }

//        [Authorize]
//        [HttpPost("update-profile-image")]
//        public async Task<IActionResult> UpdateProfileImage(IFormFile image)
//        {
//            if (image == null || image.Length == 0)
//                return BadRequest("يرجى اختيار صورة صالحة.");

//            try
//            {
//                var user = await _userManager.GetUserAsync(User);
//                if (user == null) return BadRequest("المستخدم غير موجود");

//                if (!string.IsNullOrEmpty(user.ProfileImageUrl))
//                    _imageService.DeleteImage(user.ProfileImageUrl);

//                var newPath = _imageService.UploadImage(image, "ProfileImage");
//                user.ProfileImageUrl = newPath;

//                var result = await _userManager.UpdateAsync(user);
//                return result.Succeeded ? Ok(new { message = "تم تحديث الصورة بنجاح", profileImage = newPath }) : BadRequest("فشل تحديث الصورة");
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }

//        [Authorize]
//        [HttpPost("update-info")]
//        public async Task<IActionResult> UpdateInfo([FromBody] UpdateUserInfoRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

//            try
//            {
//                var user = await _userManager.GetUserAsync(User);
//                if (user == null) return BadRequest("المستخدم غير موجود");

//                user.FirstName = model.FirstName;
//                user.LastName = model.LastName;
//                user.PhoneNumber = model.PhoneNumber;

//                var result = await _userManager.UpdateAsync(user);
//                return result.Succeeded ? Ok("تم تحديث البيانات بنجاح") : BadRequest("فشل تحديث البيانات");
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }
//        [Authorize]
//        [HttpPost("change-password")]
//        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest(new { message = "البيانات المرسلة غير صالحة." });

//            try
//            {
//                // 1. جلب المستخدم الحالي من التوكن
//                var user = await _userManager.GetUserAsync(User);
//                if (user == null)
//                    return BadRequest(new { message = "المستخدم غير موجود." });

//                // 2. محاولة تغيير كلمة المرور باستخدام Identity
//                var result = await _userManager.ChangePasswordAsync(user, model.OldPassword, model.NewPassword);

//                if (result.Succeeded)
//                {
//                    return Ok(new { message = "تم تغيير كلمة المرور بنجاح." });
//                }

//                // 3. في حال وجود أخطاء (مثل كلمة المرور القديمة غلط)
//                var firstError = result.Errors.FirstOrDefault()?.Description ?? "فشل تغيير كلمة المرور";

//                // ترجمة رسالة الخطأ الشائعة من Identity
//                if (firstError.Contains("Incorrect password"))
//                    firstError = "كلمة المرور الحالية التي أدخلتها غير صحيحة.";

//                return BadRequest(new { message = firstError });
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(new { message = "حدث خطأ غير متوقع: " + ex.Message });
//            }
//        }

//        [AllowAnonymous]
//        [HttpPost("forgot-password")]
//        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

//            try
//            {
//                var user = await _userManager.FindByEmailAsync(model.Email);
//                if (user == null)
//                    return Ok("إذا كان البريد الإلكتروني مسجلاً لدينا، فقد تم إرسال رابط إعادة التعيين.");

//                var token = await _userManager.GeneratePasswordResetTokenAsync(user);
//                var frontendAppUrl = "http://localhost:5173";
//                var resetLink = $"{frontendAppUrl}/reset-password?token={Uri.EscapeDataString(token)}&email={user.Email}";

//                await _emailService.SendPasswordResetEmailAsync(user.Email, resetLink);
//                return Ok("تم إرسال رابط إعادة تعيين كلمة المرور بنجاح.");
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }


//        [AllowAnonymous]
//        [HttpPost("reset-password")]
//        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest("فشل التحقق من صحة البيانات المرسلة.");

//            try
//            {
//                var user = await _userManager.FindByEmailAsync(model.Email);
//                if (user == null) return BadRequest("البريد الإلكتروني غير صحيح");

//                var result = await _userManager.ResetPasswordAsync(user, model.Token, model.NewPassword);
//                return result.Succeeded ? Ok("تم إعادة تعيين كلمة المرور بنجاح") : BadRequest("فشل إعادة تعيين كلمة المرور");
//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message + "حدث خطأ");
//            }
//        }


//        [Authorize(Roles = "Admin")]
//        [HttpPost("toggle-status/{id}")]
//        public async Task<IActionResult> ToggleUserStatus(string id)
//        {
//            if (User.GetId() == id)
//            {
//                return BadRequest(new { message = "عذراً، لا يمكنك تعديل صلاحياتك الخاصة من هنا لمنع فقدان الوصول للنظام." });
//            }
//            var user = await _userManager.FindByIdAsync(id);
//            if (user == null)
//                return NotFound("المستخدم غير موجود");

//            // تبديل الحالة
//            user.IsActive = !user.IsActive;



//            var result = await _userManager.UpdateAsync(user);
//            if (result.Succeeded)
//            {
//                return Ok(new
//                {
//                    message = user.IsActive ? "تم تفعيل الحساب بنجاح" : "تم حظر الحساب بنجاح",
//                    status = user.IsActive
//                });
//            }

//            return BadRequest("حدث خطأ أثناء تحديث الحالة");
//        }
//        [Authorize(Roles = "Admin")]
//        [HttpPost("update-user-roles")]
//        public async Task<IActionResult> UpdateUserRoles([FromBody] UpdateUserRolesRequest model)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest(new { message = "البيانات المرسلة غير صحيحة" });
//            // 2️⃣ الحماية: لو الأدمن بيحاول يعدل صلاحيات نفسه
//            if (User.GetId() == model.UserId)
//            {
//                return BadRequest(new { message = "عذراً، لا يمكنك تعديل صلاحياتك الخاصة من هنا لمنع فقدان الوصول للنظام." });
//            }
//            var user = await _userManager.FindByIdAsync(model.UserId);
//            if (user == null)
//                return NotFound(new { message = "المستخدم غير موجود" });

//            // 1. جلب الأدوار الحالية للمستخدم
//            var currentRoles = await _userManager.GetRolesAsync(user);

//            // 2. إزالة الأدوار القديمة
//            var removeResult = await _userManager.RemoveFromRolesAsync(user, currentRoles);
//            if (!removeResult.Succeeded)
//                return BadRequest(new { message = "فشل في إزالة الأدوار القديمة" });

//            // 3. إضافة الأدوار الجديدة
//            var addResult = await _userManager.AddToRolesAsync(user, model.Roles);
//            if (!addResult.Succeeded)
//                return BadRequest(new { message = "فشل في إضافة الأدوار الجديدة" });

//            return Ok(new { message = "تم تحديث أدوار المستخدم بنجاح" });
//        }


//        private async Task<string> GenerateJwtTokenAsync(AppUser user)
//        {
//            var claims = new List<Claim>
//            {
//                new Claim(ClaimTypes.NameIdentifier, user.Id),
//                new Claim(ClaimTypes.Name, user.UserName),
//                new Claim(ClaimTypes.Email, user.Email ?? ""),
//                new Claim("FullName", user.FullName ?? ""),
//                new Claim("IsActive", user.IsActive.ToString().ToLower()), // نضع الحالة داخل التوكن
//                new Claim("AspNet.Identity.SecurityStamp", user.SecurityStamp),
//                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())

//            };

//            var roles = await _userManager.GetRolesAsync(user);
//            foreach (var role in roles) claims.Add(new Claim(ClaimTypes.Role, role));

//            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["JWT:Key"]));
//            var token = new JwtSecurityToken(
//                issuer: _config["JWT:Issuer"],
//                audience: _config["JWT:Audience"],
//                expires: DateTime.Now.AddHours(3),
//                claims: claims,
//                signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
//            );

//            return new JwtSecurityTokenHandler().WriteToken(token);
//        }





//    }
//}