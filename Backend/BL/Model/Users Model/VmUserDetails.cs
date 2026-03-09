namespace BL.Model.Users_Model
{
    public class VmUserDetails
    {
        // المعلومات الأساسية
        public string Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public bool IsActive { get; set; }
        public string CreatedAt { get; set; }
        public List<string> Roles { get; set; }
        public string ImageUser { get; set; } // 👈 إضافة مسار الصورة هنا

        // الأقسام الفرعية
        public List<VmUserAddress> Addresses { get; set; }
        public VmUserOrderStats OrderStats { get; set; }
        public List<VmUserOrderHistory> LastOrders { get; set; }
        public List<VmUserReview> Reviews { get; set; }
    }
}
