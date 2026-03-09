using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BL.Services
{
   public class OperationResult<t>
    {
        public bool Success { get; set; } = false;
        public string Message { get; set; } = string.Empty;
        public t? Data { get; set; }

        // --- الإضافة الأولى: ميثود للنجاح ---
        public static OperationResult<t> Pass(t data, string message = "Operation completed successfully.")
        {
            return new OperationResult<t>
            {
                Success = true,
                Data = data,
                Message = message
            };
        }

        // --- الإضافة التانية: ميثود للفشل ---
        public static OperationResult<t> Fail(string errorMessage)
        {
            return new OperationResult<t>
            {
                Success = false,
                Message = errorMessage
                // Data بيكون null (default)
            };
        }
    }
}
