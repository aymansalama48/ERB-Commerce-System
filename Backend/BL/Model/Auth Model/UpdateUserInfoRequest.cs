using System.ComponentModel.DataAnnotations;

namespace BL.Model.Auth_Model
{
    public class UpdateUserInfoRequest
    {
        [Required(ErrorMessage = "الاسم الأول مطلوب")]

        public string FirstName { get; set; }
        [Required(ErrorMessage = "الاسم الأخير مطلوب")]
        public string LastName { get; set; }

        [Required(ErrorMessage = "رقم الهاتف مطلوب")]
        [Phone(ErrorMessage = "رقم الهاتف غير صحيح")]
        [RegularExpression(@"^01[0125][0-9]{8}$", ErrorMessage = "يجب أن يكون رقم هاتف مصري صحيح")]
        public string PhoneNumber { get; set; }
    }
}
