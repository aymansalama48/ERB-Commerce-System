using System.ComponentModel.DataAnnotations;

namespace BL.Model.Auth_Model
{
    public class ForgotPasswordRequest
    {
        [Required]
        public string Email { get; set; }
    }
}
