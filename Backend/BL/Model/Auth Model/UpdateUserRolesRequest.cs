using System.ComponentModel.DataAnnotations;

namespace BL.Model.Auth_Model
{
    public class UpdateUserRolesRequest
    {
        [Required]
        public string UserId { get; set; } = string.Empty;

        [Required]
        public List<string> Roles { get; set; } = new List<string>();
    }
}
