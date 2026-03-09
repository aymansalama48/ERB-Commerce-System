using System.ComponentModel.DataAnnotations;

namespace Domains
{
    public class TbContactMessage
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "الاسم مطلوب")]
        [MaxLength(100)]
        public string Name { get; set; }

        [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
        [EmailAddress]
        public string Email { get; set; }

        [MaxLength(20)]
        public string? PhoneNumber { get; set; }

        [Required(ErrorMessage = "عنوان الرسالة مطلوب")]
        [MaxLength(200)]
        public string Subject { get; set; }

        [Required(ErrorMessage = "نص الرسالة مطلوب")]
        public string Message { get; set; }

        // بيانات تقنية مفيدة للـ Tracking
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public string? IpAddress { get; set; } // لمعرفة مصدر الرسالة ومنع الـ Spam

        // حالة الرسالة (هل تم الرد عليها؟)
        public bool IsRead { get; set; } = false;
        public string? AdminNotes { get; set; } // ملاحظات الأدمن بعد معالجة الرسالة
    }
}