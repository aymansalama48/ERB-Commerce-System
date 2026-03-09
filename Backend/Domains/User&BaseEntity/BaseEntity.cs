using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // =================================================================
    // 🧱 الكلاس الأساسي (BaseEntity) - لتتبع جميع السجلات
    // =================================================================
    public abstract class BaseEntity
    {
        [Key]
        public int ID { get; set; }

        
        public DateTime? CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }
        public DateTime? DeletedAt { get; set; }

       
        public bool IsActive { get; set; } = true;

        // 🔹 حذف منطقي (Soft Delete)
      
        public bool IsDeleted { get; set; } = false;

        // ===== Auditing: تخزين هوية من أنشأ وعدّل السجل =====

        // ID المستخدم الذي أنشأ السجل - مطلوب لفلترة لوحة التحكم
        [StringLength(450)]
        public string? CreatedByUserId { get; set; }

        // معرّف المستخدم الذي عدّل السجل (اختياري)
        [StringLength(450)]
        public string? UpdatedByUserId { get; set; }

        // علاقات الملاحة (Navigation Properties)
        [ForeignKey(nameof(CreatedByUserId))]
        public AppUser? CreatedByUser { get; set; }

        [ForeignKey(nameof(UpdatedByUserId))]
        public AppUser? UpdatedByUser { get; set; }
    }


}