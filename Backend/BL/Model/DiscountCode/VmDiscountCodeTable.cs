using BL.Services;
using System;
using System.Collections.Generic;
using System.Text;

namespace BL.Model.DiscountCode
{
    public class VmDiscountCodeTable
    {
        public int ID { get; set; }
        public string Code { get; set; } = string.Empty;
        public decimal DiscountPercentage { get; set; }
        public DateTime ExpiryDate { get; set; }
        public int? UsageLimit { get; set; }
        public int CurrentUsageCount { get; set; }
        public bool IsUsedOncePerUser { get; set; }
        public bool IsActive { get; set; }

        public bool IsExpired => ExpiryDate < DateTimeHelper.NowInEgypt();
        public bool IsExhausted => UsageLimit.HasValue && CurrentUsageCount >= UsageLimit.Value;

        // الخاصية المعدلة
        public string StatusDisplay
        {
            get
            {
                if (IsExpired) return "منتهي الصلاحية (تاريخ)";
                if (IsExhausted) return "منتهي (نفدت الكمية)";
                if (!IsActive) return "معطل يدوياً";

                // لو مش منتهي، رجع تاريخ الانتهاء بتنسيق مقروء
                return $"ينتهي في {ExpiryDate:yyyy/MM/dd}";
            }
        }
    }
}
