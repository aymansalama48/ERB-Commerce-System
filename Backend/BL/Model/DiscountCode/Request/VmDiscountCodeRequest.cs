using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.DiscountCode.Request
{
    public class VmDiscountCodeRequest
    {
        public int Id { get; set; } 
        [Required(ErrorMessage = "كود الخصم مطلوب.")]
        public string Code { get; set; }

        [Range(0, 100)]
        public decimal DiscountPercentage { get; set; }

        [Required]
        public DateTime ExpiryDate { get; set; }

        public int? UsageLimit { get; set; }

        public bool IsUsedOncePerUser { get; set; }

        public bool IsActive { get; set; }
    }
}
