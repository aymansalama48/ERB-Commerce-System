import React from 'react';
import { useNavigate } from 'react-router-dom';

const UnauthorizedPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="unauthorized-wrapper">
            {/* Import Google Fonts */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
                
                .unauthorized-wrapper {
                    min-height: 100vh;
                    background: radial-gradient(circle at top left, #1e293b 0%, #0f172a 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 24px;
                    font-family: 'Cairo', sans-serif;
                    direction: rtl;
                    color: #fff;
                    overflow: hidden;
                    position: relative;
                }

                /* Decorative Orbs */
                .orb {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(80px);
                    z-index: 0;
                }
                .orb-1 {
                    width: 400px;
                    height: 400px;
                    background: rgba(236, 64, 122, 0.15);
                    top: -100px;
                    left: -100px;
                    animation: float 10s infinite alternate;
                }
                .orb-2 {
                    width: 300px;
                    height: 300px;
                    background: rgba(79, 70, 229, 0.1);
                    bottom: -50px;
                    right: -50px;
                    animation: float 15s infinite alternate-reverse;
                }

                @keyframes float {
                    from { transform: translate(0, 0); }
                    to { transform: translate(20px, 40px); }
                }

                .glass-card {
                    position: relative;
                    z-index: 1;
                    max-width: 500px;
                    width: 100%;
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 32px;
                    padding: 48px;
                    text-align: center;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    animation: cardEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1);
                }

                @keyframes cardEntry {
                    from { opacity: 0; transform: translateY(30px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .icon-container {
                    width: 100px;
                    height: 100px;
                    background: linear-gradient(135deg, #FF4B5C 0%, #D81B60 100%);
                    border-radius: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 32px;
                    box-shadow: 0 15px 30px rgba(216, 27, 96, 0.3);
                    position: relative;
                }
                
                .icon-container::after {
                    content: '';
                    position: absolute;
                    inset: -8px;
                    border: 2px solid rgba(216, 27, 96, 0.3);
                    border-radius: 36px;
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0% { transform: scale(1); opacity: 1; }
                    100% { transform: scale(1.2); opacity: 0; }
                }

                .badge-no-entry {
                    display: inline-block;
                    padding: 6px 16px;
                    background: rgba(255, 75, 92, 0.1);
                    color: #FF4B5C;
                    border-radius: 99px;
                    font-size: 14px;
                    font-weight: 700;
                    margin-bottom: 24px;
                    border: 1px solid rgba(255, 75, 92, 0.2);
                }

                .main-title {
                    font-size: 32px;
                    font-weight: 900;
                    margin-bottom: 16px;
                    background: linear-gradient(to bottom, #fff, #94a3b8);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .info-desc {
                    color: #94a3b8;
                    font-size: 18px;
                    line-height: 1.6;
                    margin-bottom: 40px;
                }

                .support-box {
                    background: rgba(15, 23, 42, 0.4);
                    border: 1px dashed rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 20px;
                    margin-bottom: 40px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    text-align: right;
                }

                .support-icon {
                    flex-shrink: 0;
                    width: 48px;
                    height: 48px;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #94a3b8;
                }

                .support-text h4 {
                    font-size: 14px;
                    font-weight: 700;
                    color: #fff;
                    margin: 0 0 4px;
                }
                .support-text p {
                    font-size: 13px;
                    color: #64748b;
                    margin: 0;
                }

                .action-btns {
                    display: flex;
                    gap: 16px;
                }

                .btn-custom {
                    flex: 1;
                    padding: 16px 24px;
                    border-radius: 18px;
                    font-weight: 700;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    border: none;
                }

                .btn-primary-custom {
                    background: #fff;
                    color: #0f172a;
                    box-shadow: 0 10px 20px rgba(255, 255, 255, 0.1);
                }
                .btn-primary-custom:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 15px 30px rgba(255, 255, 255, 0.2);
                    background: #f8fafc;
                }

                .btn-secondary-custom {
                    background: rgba(255, 255, 255, 0.05);
                    color: #fff;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                .btn-secondary-custom:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 255, 255, 0.2);
                    transform: translateY(-4px);
                }

                .footer-copy {
                    margin-top: 40px;
                    color: #475569;
                    font-size: 12px;
                    letter-spacing: 0.5px;
                }

                @media (max-width: 550px) {
                    .glass-card { padding: 32px 24px; }
                    .action-btns { flex-direction: column; }
                    .main-title { font-size: 26px; }
                }
            `}</style>

            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>

            <div className="glass-card">
                <div className="badge-no-entry">تنبيــه أمني</div>

                <div className="icon-container">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <circle cx="12" cy="16" r="1" fill="currentColor" />
                    </svg>
                </div>

                <h1 className="main-title">وصول غير مسمـوح بـه</h1>
                <p className="info-desc">
                    نعتذر منك، حسابك الحالي لا يمتلك الصلاحيات الكافية لاستعراض هذه الصفحة. يرجى مراجعة المسؤول.
                </p>

                <div className="support-box">
                    <div className="support-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                    </div>
                    <div className="support-text">
                        <h4>لديك استفسار؟</h4>
                        <p>تواصل مع مزود الخدمة لتحديث صلاحيات حسابك فوراَ.</p>
                    </div>
                </div>

                <div className="action-btns">
                    <button onClick={() => navigate(-1)} className="btn-custom btn-primary-custom">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m15 18-6-6 6-6" />
                        </svg>
                        العودة للخلف
                    </button>

                    <button onClick={() => navigate('/contact')} className="btn-custom btn-secondary-custom">
                        تواصل مع الدعم
                    </button>
                </div>

                <p className="footer-copy">
                    &copy; {new Date().getFullYear()} أيمن سلامه - جميع الحقوق محفوظة
                </p>
            </div>
        </div>
    );
};

export default UnauthorizedPage;
