using Domains.Enum;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domains
{
    public class TbOrderHistoryLog 
    {
        [Key]
        public int ID { get; set; }

        [Required]
        public int OrderID { get; set; }
        [ForeignKey(nameof(OrderID))]
        public TbOrder Order { get; set; }

        [Required]
        public OrderStatus Status { get; set; }

        [Required]
        public string ActionByUserId { get; set; }

        [Required, StringLength(200)]
        public string ActionByUserName { get; set; }

        // وقت وقوع الحركة
        public DateTime ActionDate { get; set; } 

        public string? Note { get; set; }
    }
}