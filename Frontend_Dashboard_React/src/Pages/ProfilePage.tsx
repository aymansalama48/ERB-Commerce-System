import React, { useEffect, useState, useRef } from 'react';
import { User, Mail, Shield, Calendar, Phone, Camera, Edit2, Loader2, Check, X, AtSign, Lock } from 'lucide-react';
import * as AuthApi from '../api/AuthApi';
import { BASE_URL } from '../api/ApiConfig';
import Swal from 'sweetalert2';
import { useUser } from '../context/UserContext';

const ProfilePage: React.FC = () => {
    const [profileData, setProfileData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { user, updateUser } = useUser();

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: ''
    });

    const [errors, setErrors] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: ''
    });

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordErrors, setPasswordErrors] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const data = await AuthApi.getProfile();
            setProfileData(data);

            setEditForm({
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                phoneNumber: data.phoneNumber || ''
            });

            if (user) {
                updateUser({
                    ...user,
                    name: `${data.firstName} ${data.lastName}`,
                    image: data.profileImage,
                    email: data.email,
                    roles: data.roles
                });
            }
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'خطأ', text: 'تعذر تحميل البيانات' });
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        let valid = true;
        let newErrors = { firstName: '', lastName: '', phoneNumber: '' };

        if (!editForm.firstName.trim()) {
            newErrors.firstName = "الاسم الأول مطلوب";
            valid = false;
        }

        if (!editForm.lastName.trim()) {
            newErrors.lastName = "الاسم الأخير مطلوب";
            valid = false;
        }

        const phoneRegex = /^01[0125][0-9]{8}$/;
        if (!editForm.phoneNumber.trim()) {
            newErrors.phoneNumber = "رقم الهاتف مطلوب";
            valid = false;
        } else if (!phoneRegex.test(editForm.phoneNumber)) {
            newErrors.phoneNumber = "يجب أن يكون رقم صحيح";
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleSaveInfo = async () => {
        if (!validateForm()) return;

        try {
            setUploading(true);
            await AuthApi.updateProfileInfo(editForm);
            Swal.fire({ icon: 'success', title: 'تم الحفظ', timer: 1500, showConfirmButton: false });
            setIsEditing(false);
            fetchProfile();
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'فشل التحديث' });
        } finally {
            setUploading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => setPreviewUrl(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedImage) return;
        const formData = new FormData();
        formData.append('image', selectedImage);
        try {
            setUploading(true);
            await AuthApi.updateProfileImage(formData);
            Swal.fire({ icon: 'success', title: 'تم التحديث', timer: 1500, showConfirmButton: false });
            setSelectedImage(null);
            setPreviewUrl(null);
            await fetchProfile();
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'فشل الرفع' });
        } finally {
            setUploading(false);
        }
    };

    const validatePasswordChange = () => {
        let valid = true;
        let newErrors = { currentPassword: '', newPassword: '', confirmPassword: '' };

        if (!passwordForm.currentPassword) {
            newErrors.currentPassword = "مطلوب";
            valid = false;
        }

        const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordForm.newPassword) {
            newErrors.newPassword = "مطلوب";
            valid = false;
        } else if (!passwordStrengthRegex.test(passwordForm.newPassword)) {
            valid = false;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            newErrors.confirmPassword = "غير متطابق";
            valid = false;
        }

        setPasswordErrors(newErrors);
        return valid;
    };

    const handleChangePassword = async () => {
        if (!validatePasswordChange()) return;

        try {
            setChangingPassword(true);
            await AuthApi.changePassword({
                oldPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
                confirmPassword: passwordForm.confirmPassword
            });

            Swal.fire({ icon: 'success', title: 'تم التغيير بنجاح', timer: 1500, showConfirmButton: false });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setShowChangePassword(false);
        } catch (error: any) {
            Swal.fire({ icon: 'error', title: 'خطأ', text: error.response?.data?.message || 'فشل التغيير' });
        } finally {
            setChangingPassword(false);
        }
    };

    const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

    const getImageUrl = (path: string) => {
        if (!path) return defaultAvatar;
        if (path.startsWith('http')) return path;
        return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
    };

    const displayImage = previewUrl || getImageUrl(profileData?.profileImage);

    if (loading && !profileData) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">جاري التحميل...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-wrapper" style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .profile-wrapper {
                   font-family: 'Amiri', 'Traditional Arabic', serif;
                   padding: 2rem;
                   color: #1e293b;
                }

                .profile-header-card {
                   background: white;
                   padding: 2rem;
                   border-radius: 20px;
                   box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                   margin-bottom: 2rem;
                   border: 1px solid #e2e8f0;
                   display: flex;
                   align-items: center;
                   gap: 2rem;
                }

                .avatar-box {
                    position: relative;
                    flex-shrink: 0;
                }

                .profile-img-large {
                    width: 120px;
                    height: 120px;
                    border-radius: 20px;
                    object-fit: cover;
                    border: 4px solid #f8fafc;
                    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
                }

                .camera-badge {
                    position: absolute;
                    bottom: -10px;
                    right: -10px;
                    background: #4f46e5;
                    color: white;
                    width: 36px;
                    height: 36px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    transition: all 0.2s;
                }
                .camera-badge:hover { transform: scale(1.1); background: #4338ca; }

                .content-card-profile {
                    background: white;
                    border-radius: 20px;
                    padding: 2rem;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
                    height: 100%;
                }

                .profile-section-title {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #0f172a;
                    margin-bottom: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    border-bottom: 1px solid #f1f5f9;
                    padding-bottom: 1rem;
                }

                .info-grid-item {
                    background: #f8fafc;
                    padding: 1rem;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 1rem;
                }

                .label-text {
                    color: #64748b;
                    font-size: 0.85rem;
                    font-weight: 700;
                    display: block;
                    margin-bottom: 0.25rem;
                }

                .value-text {
                    font-weight: 600;
                    color: #334155;
                    font-size: 0.95rem;
                    word-break: break-all;
                    overflow-wrap: break-word;
                    display: block;
                    max-width: 100%;
                }

                .info-grid-item .d-flex {
                    min-width: 0;
                }

                .input-custom-profile {
                    width: 100%;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 0.75rem 1rem;
                    font-family: inherit;
                    font-weight: 600;
                    color: #334155;
                    transition: all 0.2s;
                }
                .input-custom-profile:focus {
                    outline: none;
                    border-color: #4f46e5;
                    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
                }

                .btn-save-profile {
                    background: #4f46e5;
                    color: white;
                    border: none;
                    padding: 0.75rem 2rem;
                    border-radius: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-save-profile:hover {
                    background: #4338ca;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2);
                }

                .password-badge-list {
                    padding: 0;
                    list-style: none;
                    margin-top: 1rem;
                }
                .password-badge-list li {
                    font-size: 0.85rem;
                    margin-bottom: 0.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-weight: 600;
                }

                .role-mini-card {
                    background: #f8fafc;
                    padding: 0.75rem 1.25rem;
                    border-radius: 14px;
                    border: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-weight: 700;
                    font-size: 0.95rem;
                    color: #4338ca;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: default;
                }
                .role-mini-card:hover {
                    background: white;
                    transform: translateY(-3px);
                    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
                    border-color: #4f46e5;
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .profile-header-card {
                        flex-direction: column;
                        text-align: center;
                    }
                }
            `}</style>

            {/* رأس التعريف */}
            <div className="profile-header-card animate__animated animate__fadeInDown">
                <div className="avatar-box">
                    <img
                        src={displayImage}
                        alt="profile"
                        className="profile-img-large"
                    />
                    <div className="camera-badge" onClick={() => !uploading && fileInputRef.current?.click()}>
                        {uploading ? <Loader2 size={18} className="fa-spin" /> : <Camera size={18} />}
                    </div>
                    <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageChange} />
                    {selectedImage && !uploading && (
                        <div className="position-absolute d-flex gap-2" style={{ top: '-15px', right: '50%', transform: 'translateX(50%)' }}>
                            <button className="btn btn-sm btn-success rounded-pill px-3 shadow" onClick={handleUpload}> <Check size={14} className="ms-1" /></button>
                            <button className="btn btn-sm btn-danger rounded-pill px-3 shadow" onClick={() => { setSelectedImage(null); setPreviewUrl(null); }}>  <X size={14} className="ms-1" /></button>
                        </div>
                    )}
                </div>
                <div>
                    <h2 className="fw-bold mb-1" style={{ fontSize: '2rem', color: '#0f172a' }}>{profileData?.firstName} {profileData?.lastName}</h2>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <AtSign size={18} className="text-primary" />
                        <span className="fw-bold text-secondary">{profileData?.userName}</span>
                    </div>
                    <div className="d-flex gap-2">
                        {profileData?.roles?.map((role: string, i: number) => (
                            <span key={i} className="badge rounded-pill px-3 py-2" style={{ backgroundColor: '#e0e7ff', color: '#4338ca', fontSize: '0.85rem' }}>{role}</span>
                        ))}
                    </div>
                </div>
            </div>

            <div className="row g-4 animate__animated animate__fadeInUp">
                {/* معلومات الحساب */}
                <div className="col-lg-7">
                    <div className="content-card-profile">
                        <div className="profile-section-title">
                            <User size={22} className="text-primary" />
                            المعطيات الشخصية
                            {!isEditing && (
                                <button className="btn btn-sm btn-light rounded-pill px-3 ms-auto fw-bold border" onClick={() => setIsEditing(true)}>
                                    تعديل المعلومات <Edit2 size={14} className="ms-1" />
                                </button>
                            )}
                        </div>

                        {isEditing ? (
                            <div className="row">
                                <div className="col-md-6 mb-4">
                                    <label className="label-text">الاسم الأول</label>
                                    <input
                                        type="text"
                                        className="input-custom-profile"
                                        value={editForm.firstName}
                                        onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                                    />
                                    {errors.firstName && <small className="text-danger fw-bold">{errors.firstName}</small>}
                                </div>
                                <div className="col-md-6 mb-4">
                                    <label className="label-text">الاسم العائلي</label>
                                    <input
                                        type="text"
                                        className="input-custom-profile"
                                        value={editForm.lastName}
                                        onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                                    />
                                    {errors.lastName && <small className="text-danger fw-bold">{errors.lastName}</small>}
                                </div>
                                <div className="col-12 mb-4">
                                    <label className="label-text">رقم الجوال</label>
                                    <input
                                        type="text"
                                        className="input-custom-profile text-end"
                                        dir="ltr"
                                        value={editForm.phoneNumber}
                                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                                    />
                                    {errors.phoneNumber && <small className="text-danger fw-bold">{errors.phoneNumber}</small>}
                                </div>
                                <div className="col-12 d-flex gap-2 pt-3 border-top">
                                    <button className="btn-save-profile" onClick={handleSaveInfo}>حفظ المعلومات</button>
                                    <button className="btn btn-light rounded-pill px-4 border" onClick={() => setIsEditing(false)}>تراجع</button>
                                </div>
                            </div>
                        ) : (
                            <div className="row">
                                <div className="col-12">
                                    <div className="info-grid-item">
                                        <span className="label-text">البريد الإلكتروني</span>
                                        <div className="d-flex align-items-center gap-2">
                                            <Mail size={16} className="text-secondary" />
                                            <span className="value-text">{profileData?.email}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="info-grid-item">
                                        <span className="label-text">رقم الهاتف</span>
                                        <div className="d-flex align-items-center gap-2">
                                            <Phone size={16} className="text-secondary" />
                                            <span className="value-text" dir="ltr">{profileData?.phoneNumber || "غير مسجل"}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="info-grid-item">
                                        <span className="label-text">تاريخ التسجيل</span>
                                        <div className="d-flex align-items-center gap-2">
                                            <Calendar size={16} className="text-secondary" />
                                            <span className="value-text">
                                                {profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : "-"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12 mt-2">
                                    <div className="pt-3 border-top">
                                        <h6 className="label-text mb-3" style={{ fontSize: '1rem', color: '#0f172a' }}>الرتب والصلاحيات الممنوحة</h6>
                                        <div className="d-flex flex-wrap gap-3">
                                            {profileData?.roles && profileData.roles.length > 0 ? (
                                                profileData.roles.map((role: string, idx: number) => (
                                                    <div key={idx} className="role-mini-card animate__animated animate__fadeIn">
                                                        <div className="p-1 rounded bg-white shadow-sm d-flex align-items-center justify-content-center">
                                                            <Shield size={16} className="text-primary" />
                                                        </div>
                                                        <span>{role}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="role-mini-card opacity-70">
                                                    <Shield size={16} />
                                                    <span>عضو (بدون رتب إضافية)</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* حماية الأمان */}
                <div className="col-lg-5">
                    <div className="content-card-profile d-flex flex-column h-100">
                        <div className="profile-section-title">
                            <Lock size={22} className="text-primary" />
                            حماية الحساب
                        </div>

                        {!showChangePassword ? (
                            <div className="text-center py-5">
                                <div className="p-3 rounded-circle bg-light d-inline-block mb-3 border">
                                    <Shield size={48} className="text-secondary opacity-5" />
                                </div>
                                <h6 className="fw-bold mb-2">كلمة السر</h6>
                                <p className="text-secondary small px-4 mb-4">يفضل تحديث كلمة السر دورياً لرفع مستوى أمان بياناتك</p>
                                <button className="btn btn-outline-primary rounded-pill w-100 py-2 fw-bold" onClick={() => setShowChangePassword(true)}>
                                    تغيير كلمة المرور
                                </button>
                            </div>
                        ) : (
                            <div className="animate__animated animate__fadeIn">
                                <div className="mb-4">
                                    <label className="label-text">كلمة المرور الحالية</label>
                                    <input
                                        type="password"
                                        className="input-custom-profile"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    />
                                    {passwordErrors.currentPassword && <small className="text-danger fw-bold">{passwordErrors.currentPassword}</small>}
                                </div>
                                <div className="mb-4">
                                    <label className="label-text">كلمة المرور الجديدة</label>
                                    <input
                                        type="password"
                                        className="input-custom-profile"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    />
                                    {passwordErrors.newPassword && <small className="text-danger fw-bold d-block mt-1">{passwordErrors.newPassword}</small>}

                                    {/* شروط الفاليديشن الأصلية */}
                                    {passwordForm.newPassword && (
                                        <ul className="password-badge-list">
                                            <li className={/.{8,}/.test(passwordForm.newPassword) ? 'text-success' : 'text-danger'}>
                                                <Check size={14} /> 8 أحرف على الأقل
                                            </li>
                                            <li className={/[A-Z]/.test(passwordForm.newPassword) ? 'text-success' : 'text-danger'}>
                                                <Check size={14} /> حرف كبير (A)
                                            </li>
                                            <li className={/[a-z]/.test(passwordForm.newPassword) ? 'text-success' : 'text-danger'}>
                                                <Check size={14} /> حرف صغير (a)
                                            </li>
                                            <li className={/\d/.test(passwordForm.newPassword) ? 'text-success' : 'text-danger'}>
                                                <Check size={14} /> رقم (1-9)
                                            </li>
                                            <li className={/[\W_]/.test(passwordForm.newPassword) ? 'text-success' : 'text-danger'}>
                                                <Check size={14} /> رمز خاص (@, #)
                                            </li>
                                        </ul>
                                    )}
                                </div>
                                <div className="mb-4">
                                    <label className="label-text">تأكيد كلمة المرور</label>
                                    <input
                                        type="password"
                                        className="input-custom-profile"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    />
                                    {passwordErrors.confirmPassword && <small className="text-danger fw-bold">{passwordErrors.confirmPassword}</small>}
                                </div>
                                <div className="d-flex gap-2">
                                    <button className="btn-save-profile flex-grow-1" onClick={handleChangePassword} disabled={changingPassword}>
                                        {changingPassword ? <Loader2 size={18} className="fa-spin" /> : 'تحديث الحماية'}
                                    </button>
                                    <button className="btn btn-light rounded-pill border px-4" onClick={() => setShowChangePassword(false)}>إلغاء</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;