namespace BL.Model.Users_Model
{
    public class VmUserReview
    {
        public string ProductName { get; set; }
        public int Rating { get; set; }
        public string Comment { get; set; }
        public DateTime? CreatedAt { get; set; }
    }
}
