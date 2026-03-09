import { useState } from "react";
import * as ContactApi from "../api/ContactApi";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function ContactPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        subject: "",
        message: ""
    });
    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);

    const validate = () => {
        let newErrors: any = {};
        if (!formData.name.trim()) newErrors.name = "الاسم مطلوب";
        if (!formData.email.trim()) {
            newErrors.email = "البريد الإلكتروني مطلوب";
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "البريد الإلكتروني غير صالح";
        }
        if (!formData.subject.trim()) newErrors.subject = "عنوان الرسالة مطلوب";
        if (!formData.message.trim()) newErrors.message = "نص الرسالة مطلوب";
        if (formData.phoneNumber && !/^[0-9+]{8,15}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
            newErrors.phoneNumber = "رقم الهاتف غير صالح";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: null });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            const res = await ContactApi.sendMessage(formData);
            if (res.status === 200 || res.status === 201) {
                Swal.fire({
                    icon: 'success',
                    title: 'تم الإرسال بنجاح',
                    text: 'شكراً لتواصلك معنا، سنقوم بالرد عليك في أقرب وقت ممكن.',
                    confirmButtonColor: '#D81B60',
                    background: '#1e293b',
                    color: '#fff'
                });
                setFormData({ name: "", email: "", phoneNumber: "", subject: "", message: "" });
            }
        } catch (err: any) {
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: err.response?.data?.message || 'تعذر الإرسال حالياً',
                background: '#1e293b',
                color: '#fff'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="unauthorized-wrapper">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
                
                .unauthorized-wrapper {
                    min-height: 100vh;
                    background: radial-gradient(circle at top left, #1e293b 0%, #0f172a 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 40px 24px;
                    font-family: 'Cairo', sans-serif;
                    direction: rtl;
                    color: #fff;
                    position: relative;
                    overflow-x: hidden;
                }

                .orb {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(80px);
                    z-index: 0;
                }
                .orb-1 { width: 400px; height: 400px; background: rgba(236, 64, 122, 0.15); top: -100px; left: -100px; }
                .orb-2 { width: 300px; height: 300px; background: rgba(79, 70, 229, 0.1); bottom: -50px; right: -50px; }

                .glass-card {
                    position: relative;
                    z-index: 1;
                    max-width: 650px;
                    width: 100%;
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 32px;
                    padding: 40px;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    animation: cardEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1);
                }

                @keyframes cardEntry {
                    from { opacity: 0; transform: translateY(30px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .badge-support {
                    display: inline-block;
                    padding: 6px 16px;
                    background: rgba(216, 27, 96, 0.1);
                    color: #FF4B5C;
                    border-radius: 99px;
                    font-size: 14px;
                    font-weight: 700;
                    margin-bottom: 24px;
                    border: 1px solid rgba(255, 75, 92, 0.2);
                }

                .icon-container {
                    width: 80px;
                    height: 80px;
                    background: linear-gradient(135deg, #FF4B5C 0%, #D81B60 100%);
                    border-radius: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 24px;
                    box-shadow: 0 15px 30px rgba(216, 27, 96, 0.3);
                    position: relative;
                }
                
                .main-title {
                    font-size: 28px;
                    font-weight: 900;
                    margin-bottom: 8px;
                    text-align: center;
                    background: linear-gradient(to bottom, #fff, #94a3b8);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .form-group { margin-bottom: 20px; }
                .form-label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #94a3b8; }
                
                .input-custom {
                    width: 100%;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    padding: 12px 16px;
                    color: #fff;
                    font-family: inherit;
                    transition: all 0.3s ease;
                }
                .input-custom:focus {
                    background: rgba(255, 255, 255, 0.08);
                    border-color: #D81B60;
                    outline: none;
                    box-shadow: 0 0 0 4px rgba(216, 27, 96, 0.1);
                }
                .input-error { border-color: #FF4B5C !important; }
                .error-text { color: #FF4B5C; font-size: 11px; margin-top: 4px; display: block; }

                .action-btns {
                    display: flex;
                    gap: 16px;
                    margin-top: 32px;
                }

                .btn-custom {
                    flex: 1;
                    padding: 14px 24px;
                    border-radius: 18px;
                    font-weight: 700;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    border: none;
                }
                .btn-primary-custom { background: #fff; color: #0f172a; }
                .btn-primary-custom:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(255, 255, 255, 0.1); }
                
                .btn-secondary-custom { background: rgba(255, 255, 255, 0.05); color: #fff; border: 1px solid rgba(255, 255, 255, 0.1); }
                .btn-secondary-custom:hover { background: rgba(255, 255, 255, 0.1); transform: translateY(-3px); }

                .footer-copy { margin-top: 32px; color: #475569; font-size: 12px; text-align: center; }

                @media (max-width: 550px) {
                    .glass-card { padding: 30px 20px; }
                    .action-btns { flex-direction: column; }
                }
            `}</style>

            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>

            <div className="glass-card text-center">
                <div className="badge-support">الدعم الفني</div>

                <div className="icon-container">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                </div>

                <h1 className="main-title">تواصل معنا</h1>
                <p style={{ color: '#94a3b8', fontSize: '15px', marginBottom: '32px' }}>اترك رسالتك وسنقوم بالرد عليك في أقرب وقت</p>

                <form onSubmit={handleSubmit} className="text-end">
                    <div className="row">
                        <div className="col-md-6">
                            <div className="form-group">
                                <label className="form-label">الاسم بالكامل</label>
                                <input
                                    type="text"
                                    name="name"
                                    className={`input-custom ${errors.name ? 'input-error' : ''}`}
                                    placeholder="أدخل اسمك"
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="form-group">
                                <label className="form-label">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    name="email"
                                    className={`input-custom ${errors.email ? 'input-error' : ''}`}
                                    placeholder="example@mail.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="form-group">
                                <label className="form-label">رقم الهاتف (اختياري)</label>
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    className={`input-custom ${errors.phoneNumber ? 'input-error' : ''}`}
                                    placeholder="01xxxxxxxxx"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    style={{ direction: 'ltr', textAlign: 'right' }}
                                />
                                {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="form-group">
                                <label className="form-label">الموضوع</label>
                                <input
                                    type="text"
                                    name="subject"
                                    className={`input-custom ${errors.subject ? 'input-error' : ''}`}
                                    placeholder="عنوان الرسالة"
                                    value={formData.subject}
                                    onChange={handleChange}
                                />
                                {errors.subject && <span className="error-text">{errors.subject}</span>}
                            </div>
                        </div>
                        <div className="col-12">
                            <div className="form-group">
                                <label className="form-label">نص الرسالة</label>
                                <textarea
                                    name="message"
                                    className={`input-custom ${errors.message ? 'input-error' : ''}`}
                                    rows={4}
                                    placeholder="اكتب رسالتك هنا..."
                                    value={formData.message}
                                    onChange={handleChange}
                                ></textarea>
                                {errors.message && <span className="error-text">{errors.message}</span>}
                            </div>
                        </div>
                    </div>

                    <div className="action-btns">
                        <button type="submit" disabled={loading} className="btn-custom btn-primary-custom">
                            {loading ? 'جاري الإرسال...' : 'إرسال الرسالة'}
                        </button>
                        <button type="button" onClick={() => navigate("/login")} className="btn-custom btn-secondary-custom">
                            العودة للدخول
                        </button>
                    </div>
                </form>

                <p className="footer-copy">
                    &copy; {new Date().getFullYear()} أيمن سلامه - جميع الحقوق محفوظة
                </p>
            </div>
        </div >
    );
}
