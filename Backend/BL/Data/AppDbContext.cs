using Domains;
using Domains.User_BaseEntity; // تأكد من وجود هذا النيم-سبيس لكلاس AppUserRole
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BL.Data
{
    public class AppDbContext : IdentityDbContext<
        AppUser,
        IdentityRole,
        string,
        IdentityUserClaim<string>,
        AppUserRole,
        IdentityUserLogin<string>,
        IdentityRoleClaim<string>,
        IdentityUserToken<string>>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // =========================================================
        // DbSets
        // =========================================================

        // Categories
        public DbSet<TbMainCategory> MainCategories { get; set; }
        public DbSet<TbSubCategory> SubCategories { get; set; }

        // Products
        public DbSet<TbBrand> Brands { get; set; }
        public DbSet<TbProduct> Products { get; set; }
        public DbSet<TbProductVariant> ProductVariants { get; set; }
        public DbSet<TbProductImage> ProductImages { get; set; }
        public DbSet<TbProductVariantProperty> ProductVariantProperties { get; set; }

        // Users
        public DbSet<TbAddress> Addresses { get; set; }

        // Orders
        public DbSet<TbOrder> Orders { get; set; }
        public DbSet<TbOrderItem> OrderItems { get; set; }
        public DbSet<TbOrderHistoryLog> OrderHistoryLogs { get; set; }

        // Cart
        public DbSet<TbCart> Carts { get; set; }
        public DbSet<TbCartItem> CartItems { get; set; }

        // Reviews
        public DbSet<TbReview> Reviews { get; set; }

        // Discounts
        public DbSet<TbDiscountCode> DiscountCodes { get; set; }

        // Settings
        public DbSet<TbSiteSettings> SiteSettings { get; set; }

        // Suppliers & Purchasing
        public DbSet<TbSupplier> Suppliers { get; set; }
        public DbSet<TbPurchaseInvoice> PurchaseInvoices { get; set; }
        public DbSet<TbPurchaseInvoiceItem> PurchaseInvoiceItems { get; set; }

        // Messages
        public DbSet<TbContactMessage> ContactMessages { get; set; }

        // Taxes
        public DbSet<Tax> Taxes { get; set; }

        // =========================================================
        // Shipping
        // =========================================================

        public DbSet<TbShippingMethod> TbShippingMethods { get; set; }
        public DbSet<TbShippingZone> TbShippingZones { get; set; }
        public DbSet<TbShippingRate> TbShippingRates { get; set; }

        // =========================================================
        // Payment
        // =========================================================

        public DbSet<TbPaymentTransaction> PaymentTransactions { get; set; }
        public DbSet<TbPaymentMethod> PaymentMethods { get; set; }

        // =========================================================
        // OnModelCreating
        // =========================================================

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // =====================================================
            // Identity Relations
            // =====================================================

            modelBuilder.Entity<AppUserRole>(userRole =>
            {
                userRole.HasKey(ur => new { ur.UserId, ur.RoleId });

                userRole.HasOne(ur => ur.Role)
                    .WithMany()
                    .HasForeignKey(ur => ur.RoleId)
                    .IsRequired();

                userRole.HasOne(ur => ur.User)
                    .WithMany(u => u.UserRoles)
                    .HasForeignKey(ur => ur.UserId)
                    .IsRequired();
            });

            // =====================================================
            // Categories & Brands
            // =====================================================

            modelBuilder.Entity<TbSubCategory>()
                .HasOne(s => s.MainCategory)
                .WithMany(m => m.SubCategories)
                .HasForeignKey(s => s.MainCategoryID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbBrand>()
                .HasMany(b => b.SubCategories)
                .WithMany(s => s.Brands)
                .UsingEntity(j => j.ToTable("TbBrandSubCategory"));

            // =====================================================
            // Products
            // =====================================================

            modelBuilder.Entity<TbProduct>()
                .HasOne(p => p.SubCategory)
                .WithMany(s => s.Products)
                .HasForeignKey(p => p.SubCategoryID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbProduct>()
                .HasOne(p => p.Brand)
                .WithMany(b => b.Products)
                .HasForeignKey(p => p.BrandID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbProduct>()
                .HasOne(p => p.Tax)
                .WithMany()
                .HasForeignKey(p => p.TaxID)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Product Variants
            // =====================================================

            modelBuilder.Entity<TbProductVariant>()
                .HasOne(v => v.Product)
                .WithMany(p => p.Variants)
                .HasForeignKey(v => v.ProductID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Variant Images
            // =====================================================

            modelBuilder.Entity<TbProductImage>()
                .HasOne(i => i.ProductVariant)
                .WithMany(v => v.Images)
                .HasForeignKey(i => i.ProductVariantID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Variant Properties
            // =====================================================

            modelBuilder.Entity<TbProductVariantProperty>()
                .HasOne(p => p.ProductVariant)
                .WithMany(v => v.Properties)
                .HasForeignKey(p => p.ProductVariantID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Address & Shipping
            // =====================================================

            modelBuilder.Entity<TbAddress>()
                .HasOne(a => a.ShippingZone)
                .WithMany(z => z.Addresses)
                .HasForeignKey(a => a.ShippingZoneId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TbAddress>()
                .HasOne(a => a.User)
                .WithMany(u => u.Addresses)
                .HasForeignKey(a => a.UserID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Shipping Rates
            // =====================================================

            modelBuilder.Entity<TbShippingRate>()
                .HasOne(r => r.ShippingMethod)
                .WithMany(m => m.ShippingRates)
                .HasForeignKey(r => r.ShippingMethodId);

            modelBuilder.Entity<TbShippingRate>()
                .HasOne(r => r.ShippingZone)
                .WithMany(z => z.ShippingRates)
                .HasForeignKey(r => r.ShippingZoneId);

            modelBuilder.Entity<TbShippingRate>()
                .Property(r => r.RateCost)
                .HasPrecision(18, 2);

            modelBuilder.Entity<TbShippingRate>()
                .Property(r => r.FreeShippingThreshold)
                .HasPrecision(18, 2);

            modelBuilder.Entity<TbShippingMethod>()
                .Property(m => m.BaseCost)
                .HasPrecision(18, 2);

            // =====================================================
            // Orders
            // =====================================================

            modelBuilder.Entity<TbOrder>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.UserID)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TbOrder>()
                .HasOne(o => o.DeliveryMan)
                .WithMany()
                .HasForeignKey(o => o.DeliveryManID)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TbOrder>()
                .HasOne(o => o.Address)
                .WithMany()
                .HasForeignKey(o => o.AddressID)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TbOrder>()
                .HasOne(o => o.DiscountCode)
                .WithMany(d => d.Orders)
                .HasForeignKey(o => o.DiscountCodeID)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Order Items
            // =====================================================

            modelBuilder.Entity<TbOrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.Items)
                .HasForeignKey(oi => oi.OrderID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbOrderItem>()
                .HasOne(oi => oi.ProductVariant)
                .WithMany()
                .HasForeignKey(oi => oi.ProductVariantID)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Payment Transactions
            // =====================================================

            modelBuilder.Entity<TbPaymentTransaction>()
                .HasOne(t => t.Order)
                .WithMany(o => o.PaymentTransactions)
                .HasForeignKey(t => t.OrderID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbPaymentTransaction>()
                .Property(t => t.Amount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<TbPaymentTransaction>()
                .HasOne(t => t.PaymentMethod)
                .WithMany()
                .HasForeignKey(t => t.PaymentMethodId)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Payment Methods
            // =====================================================

            modelBuilder.Entity<TbPaymentMethod>()
                .Property(p => p.AdditionalFees)
                .HasPrecision(18, 2);

            modelBuilder.Entity<TbOrder>()
                .HasOne(o => o.PaymentMethod)
                .WithMany()
                .HasForeignKey(o => o.PaymentMethodId)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Order History
            // =====================================================

            modelBuilder.Entity<TbOrderHistoryLog>()
                .HasOne(h => h.Order)
                .WithMany(o => o.HistoryLogs)
                .HasForeignKey(h => h.OrderID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Cart
            // =====================================================

            modelBuilder.Entity<TbCart>()
                .HasKey(c => c.UserID);

            modelBuilder.Entity<TbCart>()
                .HasOne(c => c.User)
                .WithOne(u => u.Cart)
                .HasForeignKey<TbCart>(c => c.UserID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbCartItem>()
                .HasOne(ci => ci.Cart)
                .WithMany(c => c.Items)
                .HasForeignKey(ci => ci.CartID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbCartItem>()
                .HasOne(ci => ci.ProductVariant)
                .WithMany()
                .HasForeignKey(ci => ci.ProductVariantID)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // Reviews
            // =====================================================

            modelBuilder.Entity<TbReview>()
                .HasOne(r => r.User)
                .WithMany(u => u.Reviews)
                .HasForeignKey(r => r.UserID)
                .OnDelete(DeleteBehavior.Cascade);

            // =====================================================
            // Purchasing
            // =====================================================

            modelBuilder.Entity<TbPurchaseInvoice>()
                .HasOne(pi => pi.Supplier)
                .WithMany(s => s.PurchaseInvoices)
                .HasForeignKey(pi => pi.SupplierId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TbPurchaseInvoiceItem>()
                .HasOne(pii => pii.PurchaseInvoice)
                .WithMany(pi => pi.PurchaseInvoiceItems)
                .HasForeignKey(pii => pii.PurchaseInvoiceId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TbPurchaseInvoiceItem>()
                .HasOne(pii => pii.ProductVariant)
                .WithMany()
                .HasForeignKey(pii => pii.ProductVariantID)
                .OnDelete(DeleteBehavior.Restrict);

            // =====================================================
            // BaseEntity Tracking
            // =====================================================

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                if (typeof(BaseEntity).IsAssignableFrom(entityType.ClrType))
                {
                    modelBuilder.Entity(entityType.ClrType)
                        .HasOne(typeof(AppUser), "CreatedByUser")
                        .WithMany()
                        .HasForeignKey("CreatedByUserId")
                        .OnDelete(DeleteBehavior.Restrict);

                    modelBuilder.Entity(entityType.ClrType)
                        .HasOne(typeof(AppUser), "UpdatedByUser")
                        .WithMany()
                        .HasForeignKey("UpdatedByUserId")
                        .IsRequired(false)
                        .OnDelete(DeleteBehavior.Restrict);
                }
            }

            // =====================================================
            // Soft Delete Filter
            // =====================================================

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                if (typeof(BaseEntity).IsAssignableFrom(entityType.ClrType))
                {
                    var parameter = System.Linq.Expressions.Expression.Parameter(entityType.ClrType, "e");
                    var property = System.Linq.Expressions.Expression.Property(parameter, "IsDeleted");
                    var falseConstant = System.Linq.Expressions.Expression.Constant(false);
                    var compare = System.Linq.Expressions.Expression.Equal(property, falseConstant);
                    var lambda = System.Linq.Expressions.Expression.Lambda(compare, parameter);

                    modelBuilder.Entity(entityType.ClrType).HasQueryFilter(lambda);
                }
            }
        }
    }
}