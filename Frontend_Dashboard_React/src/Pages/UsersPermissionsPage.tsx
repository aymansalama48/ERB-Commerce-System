import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Users } from 'lucide-react';

const UsersPermissionsPage: React.FC = () => {
    const navigate = useNavigate();

    const sections = [
        {
            title: 'إدارة الحسابات',
            description: 'إضافة وتعديل حسابات المديرين والموظفين في النظام لتنظيم العمل.',
            icon: <UserPlus className="text-primary" size={32} />,
            actionText: 'إضافة أدمن جديد',
            link: '/register',
            color: 'primary'
        },
        {
            title: 'قائمة المستخدمين',
            description: 'عرض جميع الحسابات النشطة في لوحة التحكم وإدارة صلاحياتهم.',
            icon: <Users className="text-info" size={32} />,
            actionText: 'عرض الكل',
            link: '/settings/users-list',
            color: 'info'
        }
    ];

    return (
        <div className="container-fluid py-4">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
                
                .users-permissions-wrapper {
                    font-family: 'Cairo', sans-serif;
                    direction: rtl;
                }
                .control-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    border: none;
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
                .control-card:hover {
                    transform: translateY(-10px);
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                }
                .icon-container {
                    width: 75px;
                    height: 75px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 20px;
                    margin-bottom: 15px;
                }
                .bg-light-primary { background-color: #fce4ec; }
                .bg-light-info { background-color: #e0f2f1; }
                
                .btn-action {
                    border-radius: 12px;
                    padding: 12px 25px;
                    font-weight: 700;
                    width: 100%;
                    transition: all 0.2s;
                }
                .btn-action:hover {
                    transform: scale(1.02);
                }
            `}</style>

            <div className="users-permissions-wrapper">
                <div className="row mb-5 text-center">
                    <div className="col-12 mt-3">
                        <h2 className="font-weight-black text-dark mb-2" style={{ fontWeight: 900 }}>المستخدمون والصلاحيات</h2>
                        <p className="text-secondary opacity-75">تحكم في وصول الموظفين وأمان النظام من مكان واحد</p>
                    </div>
                </div>

                <div className="row justify-content-center">
                    {sections.map((section, idx) => (
                        <div key={idx} className="col-lg-5 col-md-6 mb-4">
                            <div className="card control-card p-4 p-lg-5 h-100 shadow-sm border-0">
                                <div className={`icon-container bg-light-${section.color}`}>
                                    {section.icon}
                                </div>
                                <h4 className="font-weight-bold mb-3" style={{ fontWeight: 800 }}>{section.title}</h4>
                                <p className="text-secondary text-sm mb-4" style={{ minHeight: '45px', fontSize: '0.95rem' }}>
                                    {section.description}
                                </p>
                                <div className="mt-auto w-100">
                                    <button
                                        onClick={() => section.link !== '#' && navigate(section.link)}
                                        className={`btn btn-${section.color} btn-action shadow-sm`}
                                        disabled={section.link === '#'}
                                    >
                                        {section.actionText}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default UsersPermissionsPage;
