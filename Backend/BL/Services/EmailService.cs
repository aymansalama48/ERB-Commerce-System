using System.Net;
using System.Net.Mail;

namespace BL.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
        Task SendPasswordResetEmailAsync(string toEmail, string resetLink);
        Task SendWelcomeEmailAsync(string toEmail);
        Task SendGeneralNotificationAsync(string toEmail, string userName, string title, string message);
    }

    public class EmailService : IEmailService
    {
        private readonly string _fromEmail = "aymansalama48@yahoo.com";
        private readonly string _password = "vqwhomijahylzlcd";
        private readonly string _smtpServer = "smtp.mail.yahoo.com";
        private readonly int _port = 587;

        // ✅ الميثود الأساسية لإرسال الإيميل بتنسيق HTML
        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            using (var smtpClient = new SmtpClient(_smtpServer))
            {
                smtpClient.Port = _port;
                smtpClient.Credentials = new NetworkCredential(_fromEmail, _password);
                smtpClient.EnableSsl = true;

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(_fromEmail, "E-Commerce Store"),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };

                mailMessage.To.Add(toEmail);

                await smtpClient.SendMailAsync(mailMessage);
            }
        }

        // ✅ تصميم عصري لإعادة تعيين كلمة المرور
        public async Task SendPasswordResetEmailAsync(string toEmail, string resetLink)
        {
            string subject = "إعادة تعيين كلمة المرور - E-Commerce";

            string body = $@"
            <div style='direction: rtl; font-family: ""Segoe UI"", Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; padding: 20px;'>
                <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);'>
                    <div style='background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center;'>
                        <h1 style='color: #ffffff; margin: 0; font-size: 24px;'>أمان الحساب</h1>
                    </div>
                    <div style='padding: 40px; text-align: center;'>
                        <h2 style='color: #1e293b; margin-top: 0;'>هل نسيت كلمة المرور؟</h2>
                        <p style='color: #64748b; font-size: 16px; line-height: 1.6;'>لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك. إذا لم تقم بهذا الطلب، يمكنك تجاهل هذا الإيميل.</p>
                        <div style='margin-top: 30px;'>
                            <a href='{resetLink}' style='background-color: #e91e63; color: white; padding: 15px 35px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block; transition: background 0.3s;'>إعادة تعيين كلمة المرور</a>
                        </div>
                    </div>
                    <div style='background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;'>
                        <p style='color: #94a3b8; font-size: 12px; margin: 0;'>هذا الرابط صالح لمدة 24 ساعة فقط.</p>
                    </div>
                </div>
            </div>";

            await SendEmailAsync(toEmail, subject, body);
        }

        // ✅ تصميم عصري لرسالة الترحيب
        public async Task SendWelcomeEmailAsync(string toEmail)
        {
            string subject = "مرحباً بك في عالمنا! 🛍️";

            string body = $@"
            <div style='direction: rtl; font-family: ""Segoe UI"", Tahoma, Geneva, Verdana, sans-serif; background-color: #fdf2f8; padding: 20px;'>
                <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 15px; overflow: hidden; border: 1px solid #fce7f3;'>
                    <div style='padding: 30px; text-align: center; background-color: #ffffff;'>
                        <span style='font-size: 50px;'>🎉</span>
                        <h1 style='color: #e91e63; margin: 10px 0;'>أهلاً بك معنا!</h1>
                    </div>
                    <div style='padding: 0 40px 40px 40px; text-align: center;'>
                        <p style='color: #475569; font-size: 18px; line-height: 1.6;'>نحن سعداء جداً بانضمامك إلينا يا <strong>{toEmail}</strong>.</p>
                        <p style='color: #64748b; font-size: 16px;'>استعد لتجربة تسوق فريدة وعروض حصرية تصلك قبل الجميع.</p>
                        <hr style='border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;'>
                        <p style='color: #94a3b8; font-size: 14px;'>إذا كان لديك أي استفسار، فريقنا دائماً في خدمتك.</p>
                    </div>
                    <div style='background-color: #1e293b; padding: 20px; text-align: center;'>
                        <p style='color: #ffffff; font-size: 12px; margin: 0;'>&copy; {DateTime.Now.Year} E-Commerce Ayman Store. جميع الحقوق محفوظة.</p>
                    </div>
                </div>
            </div>";

            await SendEmailAsync(toEmail, subject, body);
        }
        // ✅ ميثود لإرسال إشعار أو رد عام بشكل احترافي
        public async Task SendGeneralNotificationAsync(string toEmail, string userName, string title, string message)
        {
            string subject = $"{title} - E-Commerce";

            string body = $@"
    <div style='direction: rtl; font-family: ""Segoe UI"", Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 20px;'>
        <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;'>
            
            <div style='background-color: #1e293b; padding: 25px; text-align: center;'>
                <h2 style='color: #ffffff; margin: 0; font-size: 20px; letter-spacing: 1px;'>{title}</h2>
            </div>

            <div style='padding: 40px;'>
                <p style='color: #1e293b; font-size: 18px; font-weight: bold;'>مرحباً {userName}،</p>
                <div style='color: #475569; font-size: 16px; line-height: 1.8; margin: 20px 0; padding: 15px; background-color: #f1f5f9; border-right: 4px solid #e91e63;'>
                    {message}
                </div>
                <p style='color: #64748b; font-size: 14px; margin-top: 30px;'>إذا كان لديك أي استفسار آخر، لا تتردد في الرد على هذا الإيميل مباشرة.</p>
            </div>

            <div style='background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;'>
                <p style='color: #94a3b8; font-size: 12px; margin: 0;'>شكراً لاستخدامك منصتنا</p>
                <p style='color: #e91e63; font-weight: bold; font-size: 14px; margin-top: 5px;'>E-Commerce Ayman Store</p>
            </div>
        </div>
    </div>";

            await SendEmailAsync(toEmail, subject, body);
        }
    }
}