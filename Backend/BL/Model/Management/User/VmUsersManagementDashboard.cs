using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.Management.User
{
    public class VmUsersManagementDashboard
    {
        public int TotalUsers { get; set; }              // إجمالي المستخدمين
        public int ActiveUsers { get; set; }             // المستخدمين النشطين
        public int BlockedUsers { get; set; }            // المستخدمين المحظورين

        public int StaffUsers { get; set; }              // إجمالي طاقم العمل
        public int AdminUsers { get; set; }              // عدد الأدمن
        public int ProductManagerUsers { get; set; }     // عدد مسؤولي المنتجات
        public int WarehouseUsers { get; set; }          // عدد موظفي المخزن
        public int DeliveryUsers { get; set; }           // عدد موظفي التوصيل

        public int OrderReviewUsers { get; set; }        // مسؤولي مراجعة الطلبات
        public int CustomerUsers { get; set; }           // عدد العملاء

        public List<VmRecentUser> RecentUsers { get; set; } = new();
    }
    public class VmRecentUser
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string ProfileImageUrl { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool Status { get; set; } // نشط أو محظور
    }
}
