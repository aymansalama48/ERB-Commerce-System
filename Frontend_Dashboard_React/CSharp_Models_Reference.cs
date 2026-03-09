using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace YourNamespace.Models
{
    /// <summary>
    /// الفئة الرئيسية - Main Category
    /// </summary>
    public class MainCategory
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "اسم الفئة مطلوب")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "يجب أن يكون الاسم بين 2 و 100 حرف")]
        public string Name { get; set; }

        /// <summary>
        /// أيقونة الفئة الرئيسية (Emoji)
        /// مثال: 📱, 👕, 👟, 💍, ⚽
        /// </summary>
        [StringLength(10)]
        public string? Icon { get; set; }

        [Required]
        public bool IsActive { get; set; } = true;

        // Navigation Property
        public virtual ICollection<SubCategory> SubCategories { get; set; } = new List<SubCategory>();

        // Audit Fields (اختياري)
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }

    /// <summary>
    /// الفئة الفرعية - Sub Category
    /// </summary>
    public class SubCategory
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "اسم الفئة الفرعية مطلوب")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "يجب أن يكون الاسم بين 2 و 100 حرف")]
        public string Name { get; set; }

        /// <summary>
        /// أيقونة الفئة الفرعية (Emoji)
        /// مثال: 💻, 📱, ⌚, 🎧, 📷
        /// </summary>
        [StringLength(10)]
        public string? Icon { get; set; }

        [Required]
        public bool IsActive { get; set; } = true;

        // Foreign Key
        [Required]
        public int MainCategoryId { get; set; }

        // Navigation Property
        [ForeignKey("MainCategoryId")]
        public virtual MainCategory MainCategory { get; set; }

        // Audit Fields (اختياري)
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
