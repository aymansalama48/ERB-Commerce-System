using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BL.Model.Supplier.Request
{
    public class VmSupplierRequest
    {
        public int Id { get; set; }
        [Required(ErrorMessage = "اسم المورد مطلوب")]
        public string Name { get; set; }
        [Phone]
        public string Phone { get; set; }
        [EmailAddress]
        public string Email { get; set; }
        public string Address { get; set; }
        public bool IsActive { get; set; }
    }
}
