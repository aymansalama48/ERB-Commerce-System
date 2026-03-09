using BL.AccountService;
using BL.Model.Auth_Model;
using BL.Model.Management.User;
using BL.Model.Users_Model;
using E_Commerce.Areas.Admin.User_Helper; // عشان الـ GetId() لو لسه محتاجها
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce.Areas.Admin.Api_Auth
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly IAccountService _accountService;

        public AccountController(IAccountService accountService)
        {
            _accountService = accountService;
        }

        #region Admin Actions



        [Authorize(Roles = "Admin")]
        [HttpGet("get-roles")]
        public async Task<IActionResult> GetRoles()
        {
            var result = await _accountService.GetRolesAsync();
            return Ok(result.Data);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("toggle-status/{id}")]
        public async Task<IActionResult> ToggleUserStatus(string id)
        {
            var result = await _accountService.ToggleUserStatusAsync(id, User.GetId());

            return result.Success ? Ok(result.Data) : BadRequest(new { message = result.Message });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.RegisterAsync(model);
            return result.Success ? Ok(result.Data) : BadRequest(result.Message);
        }

        #endregion

        #region Auth & Profile Actions

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.LoginAsync(model);
            return result.Success ? Ok(result.Data) : BadRequest(result.Message);
        }

        [Authorize]
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var result = await _accountService.GetProfileAsync(User);
            return result.Success ? Ok(result.Data) : BadRequest(result.Message);
        }

        [Authorize]
        [HttpPost("update-profile-image")]
        public async Task<IActionResult> UpdateProfileImage(IFormFile image)
        {
            if (image == null || image.Length == 0) return BadRequest("يرجى اختيار صورة صالحة.");

            var result = await _accountService.UpdateProfileImageAsync(User, image);
            return result.Success ? Ok(new { message = "تم تحديث الصورة بنجاح", profileImage = result.Data }) : BadRequest(result.Message);
        }

        [Authorize]
        [HttpPost("update-info")]
        public async Task<IActionResult> UpdateInfo([FromBody] UpdateUserInfoRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.UpdateInfoAsync(User, model);
            return result.Success ? Ok(result.Data) : BadRequest(result.Message);
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.ChangePasswordAsync(User, model);
            return result.Success ? Ok(new { message = result.Data }) : BadRequest(new { message = result.Message });
        }

        #endregion

        #region Password Recovery

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.ForgotPasswordAsync(model);
            return Ok(result.Data);
        }

        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest model)
        {
            if (!ModelState.IsValid) return BadRequest("فشل التحقق من صحه البيانات");

            var result = await _accountService.ResetPasswordAsync(model);
            return result.Success ? Ok(result.Data) : BadRequest(result.Message);
        }

        #endregion
    }
}