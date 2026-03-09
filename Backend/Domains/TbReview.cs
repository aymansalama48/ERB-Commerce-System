using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    // =================================================================
    // ⭐ المراجعات وأكواد الخصم والإعدادات (Utilities)
    // =================================================================
    public class TbReview : BaseEntity
    {
        [Required]
        public int ProductID { get; set; }
        [ForeignKey(nameof(ProductID))]
        public TbProduct Product { get; set; }

        [Required]
        public string UserID { get; set; }
        [ForeignKey(nameof(UserID))]
        public AppUser User { get; set; }

        [Range(1, 5, ErrorMessage = "التقييم يجب أن يكون بين 1 و 5 نجوم.")]
        public int Rating { get; set; }

        [StringLength(1000)]
        public string? Comment { get; set; }
    }
}