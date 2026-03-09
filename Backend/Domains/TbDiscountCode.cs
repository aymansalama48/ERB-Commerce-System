using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbDiscountCode : BaseEntity
    {
        [Required(ErrorMessage = "كود الخصم مطلوب."), StringLength(50)]
        public string Code { get; set; }

        [Range(0.0, 100.0, ErrorMessage = "النسبة يجب أن تكون بين 0% و 100%.")]
        [Column(TypeName = "decimal(5,2)")]
        public decimal DiscountPercentage { get; set; }

        [Required(ErrorMessage = "تاريخ الانتهاء مطلوب.")]
        public DateTime ExpiryDate { get; set; }

        // 1. الحد الأقصى لعدد مرات الاستخدام (مثلاً 100 مرة)
        public int? UsageLimit { get; set; }

        // 2. عدد المرات التي تم استخدامه فيها فعلياً
        public int CurrentUsageCount { get; set; } = 0;

        // دي ممكن تسيبها لو عايز تحدد إن الكود "للمستخدم الواحد" يستخدم مرة واحدة بس
        public bool IsUsedOncePerUser { get; set; } = false;

        public ICollection<TbOrder> Orders { get; set; } = new List<TbOrder>();
    }
}