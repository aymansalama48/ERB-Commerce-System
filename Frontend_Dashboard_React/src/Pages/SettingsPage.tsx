import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Swal from "sweetalert2";

// ============================================
// مخطط التحقق (Validation Schema)
// ============================================
const settingsSchema = z.object({
  storeName: z.string().min(2, "اسم المتجر يجب أن يكون حرفين على الأقل"),
  email: z.string().email("البريد الإلكتروني غير صالح"),
  phone: z.string().min(8, "رقم الهاتف غير صالح").optional().or(z.literal('')),
  address: z.string().min(5, "العنوان يجب أن يكون 5 أحرف على الأقل").optional().or(z.literal('')),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      storeName: "متجر ريأكت",
      email: "",
      phone: "",
      address: ""
    }
  });

  const onSubmit = (data: SettingsFormValues) => {
    console.log("Settings Data:", data);
    Swal.fire({
      title: "تم الحفظ",
      text: "تم تحديث الإعدادات بنجاح (محاكاة)",
      icon: "success",
      confirmButtonText: "حسناً"
    });
  };

  return (
    <div style={{ direction: 'rtl', minHeight: '100vh' }}>
      <style>{`
        .settings-hub-container {
          font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          padding: 1.25rem 2rem;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 2rem;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .settings-header-info {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .settings-header-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f172a;
          color: white;
          box-shadow: 0 10px 18px -6px rgba(15,23,42,0.45);
        }

        .settings-title {
          margin: 0;
          font-size: 1.4rem;
          font-weight: 800;
          color: #0f172a;
        }

        .settings-subtitle {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 500;
          color: #64748b;
        }

        .settings-card {
          background: white;
          border-radius: 22px;
          padding: 1.75rem 1.75rem 1.5rem;
          border: 1px solid rgba(226,232,240,0.9);
          box-shadow: 0 10px 30px -12px rgba(15,23,42,0.16);
          position: relative;
          overflow: hidden;
        }

        .settings-card::before {
          content: '';
          position: absolute;
          inset-inline-start: -40%;
          inset-block-end: -40%;
          width: 80%;
          height: 80%;
          background: radial-gradient(circle at bottom left, rgba(15,23,42,0.12), transparent 70%);
        }
      `}</style>

      <div className="settings-hub-container container-fluid py-4">
        <div className="row mb-3">
          <div className="col-12">
            <div className="settings-header">
              <div className="settings-header-info">
                <div className="settings-header-icon">
                  <span className="material-icons-round">settings</span>
                </div>
                <div>
                  <h2 className="settings-title">مركز الإعدادات</h2>
                  <p className="settings-subtitle">تخصيص بيانات المتجر ووسائل التواصل الأساسية</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-12 col-lg-8">
            <div className="settings-card">
              <h6 className="mb-3 fw-bold text-dark">إعدادات عامة للمتجر</h6>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">اسم المتجر</label>
                    <input
                      type="text"
                      className={`form-control ${errors.storeName ? 'is-invalid' : ''}`}
                      placeholder="أدخل اسم المتجر"
                      {...register("storeName")}
                    />
                    {errors.storeName && (
                      <div className="invalid-feedback">{errors.storeName.message}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">البريد الإلكتروني</label>
                    <input
                      type="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      placeholder="أدخل البريد الإلكتروني"
                      {...register("email")}
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email.message}</div>
                    )}
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">رقم الهاتف</label>
                    <input
                      type="tel"
                      className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                      placeholder="أدخل رقم الهاتف"
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <div className="invalid-feedback">{errors.phone.message}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">العنوان</label>
                    <input
                      type="text"
                      className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                      placeholder="أدخل العنوان"
                      {...register("address")}
                    />
                    {errors.address && (
                      <div className="invalid-feedback">{errors.address.message}</div>
                    )}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary mt-2" disabled={isSubmitting}>
                  {isSubmitting ? "جاري الحفظ..." : "حفظ الإعدادات"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
