using BL.Data;
using BL.Model.Auth_Model;
using BL.Model.Management.User;
using BL.Model.Users_Model;
using BL.Services;
using Domains;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Text;

namespace BL.AccountService
{
    public interface IAccountService
    {
        Task<OperationResult<List<string>>> GetRolesAsync();
        Task<OperationResult<object>> LoginAsync(LoginRequest model);
        Task<OperationResult<string>> RegisterAsync(RegisterRequest model);
        Task<OperationResult<object>> GetProfileAsync(ClaimsPrincipal userPrincipal);
        Task<OperationResult<string>> UpdateProfileImageAsync(ClaimsPrincipal userPrincipal, IFormFile image);
        Task<OperationResult<string>> UpdateInfoAsync(ClaimsPrincipal userPrincipal, UpdateUserInfoRequest model);
        Task<OperationResult<string>> ChangePasswordAsync(ClaimsPrincipal userPrincipal, ChangePasswordRequest model);
        Task<OperationResult<string>> ForgotPasswordAsync(ForgotPasswordRequest model);
        Task<OperationResult<string>> ResetPasswordAsync(ResetPasswordRequest model);
        Task<OperationResult<object>> ToggleUserStatusAsync(string id, string currentUserId);
    }
    public class ClsAccountService : IAccountService
    {
        private readonly UserManager<AppUser> _userManager;
        private readonly SignInManager<AppUser> _signInManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly AppDbContext _data;
        private readonly ITokenService _tokenService;
        private readonly IEmailService _emailService;
        private readonly IImageService _imageService;

        public ClsAccountService(
            UserManager<AppUser> userManager,
            SignInManager<AppUser> signInManager,
            RoleManager<IdentityRole> roleManager,
            AppDbContext data,
            ITokenService tokenService,
            IEmailService emailService,
            IImageService imageService)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _roleManager = roleManager;
            _data = data;
            _tokenService = tokenService;
            _emailService = emailService;
            _imageService = imageService;
        }

        public async Task<OperationResult<object>> LoginAsync(LoginRequest model)
        {
            var user = await _userManager.FindByNameAsync(model.UsernameOrEmail) ?? await _userManager.FindByEmailAsync(model.UsernameOrEmail);

            if (user == null)
                return OperationResult<object>.Fail("اسم المستخدم أو كلمة المرور غير صحيحة.");

            var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);
            if (!result.Succeeded)
                return OperationResult<object>.Fail("اسم المستخدم أو كلمة المرور غير صحيحة.");

            if (!user.IsActive)
                return OperationResult<object>.Fail("هذا الحساب محظور حالياً. يرجى التواصل مع الإدارة.");

            var token = await _tokenService.CreateTokenAsync(user);
            var roles = await _userManager.GetRolesAsync(user);

            return OperationResult<object>.Pass(new
            {
                Token = token,
                User = new { Name = user.FullName, UserName = user.UserName, Email = user.Email, Image = user.ProfileImageUrl, Roles = roles }
            });
        }

        public async Task<OperationResult<string>> RegisterAsync(RegisterRequest model)
        {
            var userExists = await _userManager.FindByEmailAsync(model.Email) ?? await _userManager.FindByNameAsync(model.UserName);
            if (userExists != null)
                return OperationResult<string>.Fail("المستخدم أو البريد الإلكتروني مسجل بالفعل!");

            var user = new AppUser
            {
                FirstName = model.FirstName,
                LastName = model.LastName,
                UserName = model.UserName,
                Email = model.Email,
                PhoneNumber = model.PhoneNumber,
                CreatedAt = DateTime.Now, // أو استخدم DateTimeHelper.NowInEgypt()
                SecurityStamp = Guid.NewGuid().ToString()
            };

            var result = await _userManager.CreateAsync(user, model.Password);
            if (!result.Succeeded)
                return OperationResult<string>.Fail(result.Errors.FirstOrDefault()?.Description ?? "فشل إنشاء الحساب");

            await _userManager.AddToRoleAsync(user, model.RoleName);
            return OperationResult<string>.Pass("تم إنشاء الحساب بنجاح!");
        }



        public async Task<OperationResult<List<string>>> GetRolesAsync()
        {
            var roles = await _roleManager.Roles.Select(r => r.Name).ToListAsync();
            return OperationResult<List<string>>.Pass(roles);
        }

        public async Task<OperationResult<object>> GetProfileAsync(ClaimsPrincipal userPrincipal)
        {
            var user = await _userManager.GetUserAsync(userPrincipal);
            if (user == null) return OperationResult<object>.Fail("المستخدم غير موجود");

            var roles = await _userManager.GetRolesAsync(user);
            return OperationResult<object>.Pass(new
            {
                user.FirstName,
                user.LastName,
                user.UserName,
                user.Email,
                user.PhoneNumber,
                JoinDate = user.CreatedAt.ToString("yyyy-MM-dd"),
                Roles = roles,
                ProfileImage = user.ProfileImageUrl
            });
        }

        public async Task<OperationResult<string>> UpdateProfileImageAsync(ClaimsPrincipal userPrincipal, IFormFile image)
        {
            var user = await _userManager.GetUserAsync(userPrincipal);
            if (user == null) return OperationResult<string>.Fail("المستخدم غير موجود");

            if (!string.IsNullOrEmpty(user.ProfileImageUrl))
                _imageService.DeleteImage(user.ProfileImageUrl);

            var newPath = _imageService.UploadImage(image, "ProfileImage");
            user.ProfileImageUrl = newPath;

            var result = await _userManager.UpdateAsync(user);
            return result.Succeeded ? OperationResult<string>.Pass(newPath) : OperationResult<string>.Fail("فشل تحديث الصورة");
        }

        public async Task<OperationResult<string>> UpdateInfoAsync(ClaimsPrincipal userPrincipal, UpdateUserInfoRequest model)
        {
            var user = await _userManager.GetUserAsync(userPrincipal);
            if (user == null) return OperationResult<string>.Fail("المستخدم غير موجود");

            user.FirstName = model.FirstName;
            user.LastName = model.LastName;
            user.PhoneNumber = model.PhoneNumber;

            var result = await _userManager.UpdateAsync(user);
            return result.Succeeded ? OperationResult<string>.Pass("تم تحديث البيانات بنجاح") : OperationResult<string>.Fail("فشل تحديث البيانات");
        }

        public async Task<OperationResult<string>> ChangePasswordAsync(ClaimsPrincipal userPrincipal, ChangePasswordRequest model)
        {
            var user = await _userManager.GetUserAsync(userPrincipal);
            if (user == null) return OperationResult<string>.Fail("المستخدم غير موجود");

            var result = await _userManager.ChangePasswordAsync(user, model.OldPassword, model.NewPassword);
            return result.Succeeded ? OperationResult<string>.Pass("تم تغيير كلمة المرور بنجاح") : OperationResult<string>.Fail(result.Errors.FirstOrDefault()?.Description ?? "فشل التغيير");
        }

        public async Task<OperationResult<string>> ForgotPasswordAsync(ForgotPasswordRequest model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return OperationResult<string>.Pass("إذا كان الحساب موجوداً، فقد تم إرسال الرابط.");

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var resetLink = $"http://localhost:5173/reset-password?token={Uri.EscapeDataString(token)}&email={user.Email}";

            await _emailService.SendPasswordResetEmailAsync(user.Email, resetLink);
            return OperationResult<string>.Pass("تم إرسال رابط إعادة التعيين.");
        }

        public async Task<OperationResult<string>> ResetPasswordAsync(ResetPasswordRequest model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return OperationResult<string>.Fail("البريد غير صحيح");

            var result = await _userManager.ResetPasswordAsync(user, model.Token, model.NewPassword);
            return result.Succeeded ? OperationResult<string>.Pass("تمت العملية بنجاح") : OperationResult<string>.Fail("فشل إعادة التعيين");
        }

        public async Task<OperationResult<object>> ToggleUserStatusAsync(string id, string currentUserId)
        {
            if (id == currentUserId) return OperationResult<object>.Fail("لا يمكنك حظر نفسك!");

            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return OperationResult<object>.Fail("المستخدم غير موجود");

            user.IsActive = !user.IsActive;
            await _userManager.UpdateAsync(user);

            return OperationResult<object>.Pass(new { message = user.IsActive ? "تم التفعيل" : "تم الحظر", status = user.IsActive });
        }
    }
}
