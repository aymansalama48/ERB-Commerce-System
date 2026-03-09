using System;
using System.Collections.Generic;
using System.Text;

namespace Domains.Enum
{
    public enum PaymentMethod
    {
        Cash = 1,      // الدفع عند الاستلام
        Visa = 2,      // دفع أونلاين / فيزا
        Wallet = 3     // محفظة إلكترونية (اختياري)
    }
}
