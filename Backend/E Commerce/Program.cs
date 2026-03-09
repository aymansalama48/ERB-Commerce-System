using BL;
using BL.AccountService;
using BL.Data;
using BL.Services;
using Domains;
using E_Commerce.Middlewares;
using E_Commerce.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

#region 1. Logging Configuration (Serilog)
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Error()
    .WriteTo.Console()
    .WriteTo.File("Logs/log-.txt", rollingInterval: RollingInterval.Day)
    .CreateLogger();

builder.Host.UseSerilog();
#endregion

#region 2. Database Configuration
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
#endregion

#region 3. Identity Configuration
builder.Services.AddIdentity<AppUser, IdentityRole>(options =>
{
    // Password settings
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.Password.RequiredUniqueChars = 0;

    // Lockout settings
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.AllowedForNewUsers = true;

    // User & SignIn settings
    options.User.RequireUniqueEmail = true;
    options.User.AllowedUserNameCharacters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._@+";
    options.SignIn.RequireConfirmedEmail = false;
})
.AddRoles<IdentityRole>()
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();
#endregion

#region 4. JWT Authentication Configuration
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    var key = Encoding.UTF8.GetBytes(builder.Configuration["JWT:Key"]);
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["JWT:Issuer"],
        ValidAudience = builder.Configuration["JWT:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(key),
        RoleClaimType = ClaimTypes.Role,
        NameClaimType = ClaimTypes.Name
    };

    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var userManager = context.HttpContext.RequestServices.GetRequiredService<UserManager<AppUser>>();
            var userId = context.Principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var tokenStamp = context.Principal.FindFirstValue("AspNet.Identity.SecurityStamp");

            if (string.IsNullOrEmpty(userId))
            {
                context.Fail("Unauthorized");
                return;
            }

            var user = await userManager.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null || !user.IsActive || user.SecurityStamp != tokenStamp)
            {
                context.Fail("Unauthorized");
            }
        }
    };
});
#endregion

#region 5. Custom Business Services (Dependency Injection)
// Core Logic
builder.Services.AddScoped<IAccountService, ClsAccountService>();
builder.Services.AddScoped<ITokenService, ClsTokenService>();
builder.Services.AddScoped<IImageService, ImageService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<ILookupsService, LookupsService>();

// Management & Hubs
builder.Services.AddScoped<IProductManagement, ClsProductManagement>();
builder.Services.AddScoped<ICategoriesManagement, ClsCategoriesManagement>();
builder.Services.AddScoped<IBrandManagement, ClsBrandManagement>();
builder.Services.AddScoped<IHomeDashboard, ClsHomeDashboard>();

// Functional Services
builder.Services.AddScoped<IMainCategories, ClsMainCategories>();
builder.Services.AddScoped<ISubCategories, ClsSubCategories>();
builder.Services.AddScoped<IBrand, ClsBrand>();
builder.Services.AddScoped<IProduct, ClsProduct>();
builder.Services.AddScoped<IProductVariant, ClsProductVariant>();
builder.Services.AddScoped<IProductImage, ClsProductImage>();
builder.Services.AddScoped<IDiscountCode, ClsDiscountCode>();
builder.Services.AddScoped<ISupplier, ClsSupplier>();
builder.Services.AddScoped<IPurchaseInvoice, ClsPurchaseInvoice>();
builder.Services.AddScoped<IOrder, ClsOrder>();
builder.Services.AddScoped<IContactService, ClsContactMessages>();
builder.Services.AddScoped<ITax, ClsTax>();
builder.Services.AddScoped<IUser, ClsUser>();

// Hubs & Shipping
builder.Services.AddScoped<IProductHub, ClsProductHub>();
builder.Services.AddScoped<IOrdersHub, ClsOrdersHub>();
builder.Services.AddScoped<IInventoryHub, ClsInventoryHub>();
builder.Services.AddScoped<IShippingHub, ClsShippingHub>();
builder.Services.AddScoped<IShippingMethod, ClsShippingMethod>();
builder.Services.AddScoped<IShippingZone, ClsShippingZone>();
builder.Services.AddScoped<IShippingRate, ClsShippingRate>();

// Payment
builder.Services.AddScoped<IPaymentHub, ClsPaymentHub>();
builder.Services.AddScoped<IPaymentMethod, ClsPaymentMethod>();
builder.Services.AddScoped<IPaymentTransaction, ClsPaymentTransaction>();
#endregion

#region 6. Controllers & CORS Configuration
builder.Services.AddControllersWithViews()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSpecificOrigin",
        policy => policy.WithOrigins("http://localhost:5173")
                        .AllowAnyHeader()
                        .AllowAnyMethod());
});
#endregion


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

#region 7. HTTP Request Pipeline (Middleware)
app.UseMiddleware<ExceptionMiddleware>();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();

}
// اجعله متاحاً دائماً أثناء التطوير
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "My API V1");
        // إذا كنت تريد أن تفتح صفحة السواجر بمجرد تشغيل المشروع (بدون كتابة /swagger في الرابط)
        // c.RoutePrefix = string.Empty; 
    });
}

app.UseHttpsRedirection();
app.UseStaticFiles(); // استبدال MapStaticAssets لو كنت تستخدم إصدار أقدم أو للتوافق
app.UseRouting();

app.UseCors("AllowSpecificOrigin");

app.UseAuthentication();
app.UseAuthorization();
#endregion

#region 8. Routing Configuration
app.UseEndpoints(endpoints =>
{
    endpoints.MapControllerRoute(
        name: "Admin",
        pattern: "{area:exists}/{controller=Home}/{action=Index}");

    endpoints.MapControllerRoute(
        name: "default",
        pattern: "{controller=Home}/{action=Index}/{id?}");
});
#endregion

app.Run();