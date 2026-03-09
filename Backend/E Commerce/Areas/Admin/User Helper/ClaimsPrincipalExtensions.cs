using System.Security.Claims;

namespace E_Commerce.Areas.Admin.User_Helper
{
    public static class ClaimsPrincipalExtensions
    {
        // جلب جميع الأدوار (Roles) التي يمتلكها المستخدم حالياً
        public static IEnumerable<string> GetRoles(this ClaimsPrincipal user)
        {
            return user?.FindAll(ClaimTypes.Role)
                .Select(c => c.Value.Trim())
                ?? Enumerable.Empty<string>();
        }

        // 1. جلب معرف المستخدم (ID) من التوكن
        public static string GetId(this ClaimsPrincipal user)
        {
            return user?.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        // 2. جلب اسم المستخدم (UserName)
        public static string GetUserName(this ClaimsPrincipal user)
        {
            return user?.Identity?.Name;
        }

        // 3. جلب البريد الإلكتروني (Email)
        public static string GetEmail(this ClaimsPrincipal user)
        {
            return user?.FindFirstValue(ClaimTypes.Email);
        }

        // 4. جلب الاسم الكامل (FullName) 
        // ملاحظة: بيشتغل لو ضفت الادعاء ده وقت الـ Login
        public static string GetFullName(this ClaimsPrincipal user)
        {
            return user?.FindFirstValue("FullName");
        }

        // 5. فحص الأدوار (Roles) بشكل سريع واحترافي
        public static bool IsAdmin(this ClaimsPrincipal user) => user.IsInRole("Admin");
        public static bool IsWarehouse(this ClaimsPrincipal user) => user.IsInRole("Warehouse");
        public static bool IsDelivery(this ClaimsPrincipal user) => user.IsInRole("Delivery");
        public static bool IsOrderVerifier(this ClaimsPrincipal user) => user.IsInRole("OrderVerifier");

        // 6. هل المستخدم موظف إداري (أي دور غير العميل)؟
        public static bool IsStaff(this ClaimsPrincipal user)
        {
            return user.IsAdmin() || user.IsWarehouse() || user.IsOrderVerifier() || user.IsDelivery();
        }
        // 7. جلب صورة البروفايل (لو متخزنة في التوكن)
        public static string GetProfileImage(this ClaimsPrincipal user)
        {
            return user?.FindFirstValue("ProfileImage");
        }
    }
}