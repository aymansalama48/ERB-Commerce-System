namespace BL.Model.Management.User
{
    public class VmUsersTable
    {
        public string Id { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string FullName { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string ImageUser { get; set; } // 👈 إضافة مسار الصورة هنا
        public bool IsActive { get; set; }
        public string CreatedAt { get; set; }
        public List<string> Roles { get; set; }
    }
}
