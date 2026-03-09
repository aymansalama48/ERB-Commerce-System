using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting; // مهمة للتشيك على البيئة
using System.Net;
using System.Text.Json;

namespace E_Commerce.Middlewares
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;
        private readonly IHostEnvironment _env; // إضافة البيئة

        public ExceptionMiddleware(RequestDelegate next,
            ILogger<ExceptionMiddleware> logger,
            IHostEnvironment env) // حقن البيئة هنا
        {
            _next = next;
            _logger = logger;
            _env = env;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                // 1. تسجيل الخطأ كاملاً في الملف (عن طريق Serilog)
                _logger.LogError(ex, "حدث خطأ غير متوقع: {Message}", ex.Message);

                // 2. إرسال الرد للعميل
                await HandleExceptionAsync(context, ex);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

            var response = new
            {
                Success = false,
                Message = "حدث خطأ في السيرفر، فريق الدعم الفني يتابع المشكلة.",
                // 3. هنا السحر: لو إحنا في مرحلة التطوير، أظهر الخطأ. لو في الإنتاج، ابقِها فارغة.
                Detail = _env.IsDevelopment() ? exception.Message : null,
                StackTrace = _env.IsDevelopment() ? exception.StackTrace : null
            };

            var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
            var json = JsonSerializer.Serialize(response, options);

            await context.Response.WriteAsync(json);
        }
    }
}