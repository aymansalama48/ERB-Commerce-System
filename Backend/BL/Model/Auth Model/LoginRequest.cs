using System.ComponentModel.DataAnnotations;

namespace BL.Model.Auth_Model
{
    public class LoginRequest
    {
        [Required(ErrorMessage = "هذا الحقل مطلوب")]
        public string UsernameOrEmail { get; set; }

        [Required(ErrorMessage = "كلمة المرور مطلوبة")]
        public string Password { get; set; }
    }
}
