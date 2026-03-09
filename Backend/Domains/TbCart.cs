using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // =================================================================
    // 🛒 السلة (Cart)
    // =================================================================
    public class TbCart
    {
        // ✅ UserID هو المفتاح الأساسي (PK) والخارجي (FK) لضمان One-to-One
        [Key, ForeignKey(nameof(User))]
        [Required, StringLength(450)]
        public string UserID { get; set; }

        public AppUser User { get; set; }

        // خصائص التدقيق (لا ترث BaseEntity لتجنب حقل ID)
        [Required]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public ICollection<TbCartItem> Items { get; set; } = new List<TbCartItem>();
    }

}