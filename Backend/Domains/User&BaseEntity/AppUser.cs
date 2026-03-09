using Domains;
using Domains.User_BaseEntity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Net;
using System.Text;

namespace Domains
{
    // =================================================================
    // 👤 كلاس المستخدم (AppUser)
    // =================================================================
    public class AppUser : IdentityUser
    {
        [Required(ErrorMessage = "الاسم الأول مطلوب."), StringLength(50)]
        public string FirstName { get; set; }

        [Required(ErrorMessage = "الاسم الأخير مطلوب."), StringLength(50)]
        public string LastName { get; set; }
        public string FullName => $"{FirstName} {LastName}";
        public bool IsActive { get; set; } = true;

        [StringLength(200)]
        public string? ProfileImageUrl { get; set; }
        public DateTime CreatedAt { get; set; } 

        // ✅ علاقة One-to-One: سلة واحدة لكل مستخدم
        public TbCart? Cart { get; set; }

        // علاقات One-to-Many
        public ICollection<TbAddress> Addresses { get; set; } = new List<TbAddress>();
        public ICollection<TbOrder> Orders { get; set; } = new List<TbOrder>();
        public ICollection<TbReview> Reviews { get; set; } = new List<TbReview>();
        public virtual ICollection<AppUserRole> UserRoles { get; set; } = new List<AppUserRole>();
    }
}

