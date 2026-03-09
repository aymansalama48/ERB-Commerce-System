using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domains
{
    public class TbSiteSettings : BaseEntity
    {
        [StringLength(255)]
        public string? SiteName { get; set; }

        [StringLength(500)]
        public string? LogoUrl { get; set; }

        [StringLength(50)]
        public string? Phone { get; set; }

        [StringLength(255), EmailAddress(ErrorMessage = "صيغة البريد الإلكتروني غير صحيحة.")]
        public string? Email { get; set; }

        [StringLength(255)]
        public string? Address { get; set; }
    }
}
