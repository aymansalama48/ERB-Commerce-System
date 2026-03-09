import React, { useState } from 'react';
import { X } from 'lucide-react';

interface IconPickerProps {
    selectedIcon: string;
    onSelectIcon: (icon: string) => void;
}

const IconPicker: React.FC<IconPickerProps> = ({ selectedIcon, onSelectIcon }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // مجموعة الأيقونات المتاحة مع أسمائها
    const availableIcons = [
        { emoji: '📱', name: 'موبايل', category: 'إلكترونيات' },
        { emoji: '💻', name: 'لابتوب', category: 'إلكترونيات' },
        { emoji: '⌚', name: 'ساعة', category: 'إلكترونيات' },
        { emoji: '🎧', name: 'سماعات', category: 'إلكترونيات' },
        { emoji: '📷', name: 'كاميرا', category: 'إلكترونيات' },
        { emoji: '🖥️', name: 'كمبيوتر', category: 'إلكترونيات' },
        { emoji: '⌨️', name: 'كيبورد', category: 'إلكترونيات' },
        { emoji: '🖱️', name: 'ماوس', category: 'إلكترونيات' },

        { emoji: '👕', name: 'تيشيرت', category: 'ملابس' },
        { emoji: '👔', name: 'كرافتة', category: 'ملابس' },
        { emoji: '👗', name: 'فستان', category: 'ملابس' },
        { emoji: '👖', name: 'بنطلون', category: 'ملابس' },
        { emoji: '🧥', name: 'جاكيت', category: 'ملابس' },
        { emoji: '👚', name: 'بلوزة', category: 'ملابس' },
        { emoji: '🩳', name: 'شورت', category: 'ملابس' },
        { emoji: '🎽', name: 'فانلة', category: 'ملابس' },
        { emoji: '🧦', name: 'شرابات', category: 'ملابس' },

        { emoji: '👟', name: 'حذاء رياضي', category: 'أحذية' },
        { emoji: '👞', name: 'حذاء رسمي', category: 'أحذية' },
        { emoji: '👠', name: 'كعب عالي', category: 'أحذية' },
        { emoji: '🥾', name: 'بوت', category: 'أحذية' },
        { emoji: '👡', name: 'صندل', category: 'أحذية' },
        { emoji: '🩴', name: 'شبشب', category: 'أحذية' },

        { emoji: '💍', name: 'خاتم', category: 'إكسسوارات' },
        { emoji: '👑', name: 'تاج', category: 'إكسسوارات' },
        { emoji: '💎', name: 'ماس', category: 'إكسسوارات' },
        { emoji: '🎒', name: 'شنطة ظهر', category: 'إكسسوارات' },
        { emoji: '👜', name: 'حقيبة', category: 'إكسسوارات' },
        { emoji: '🕶️', name: 'نظارة شمس', category: 'إكسسوارات' },
        { emoji: '👓', name: 'نظارة', category: 'إكسسوارات' },
        { emoji: '🧢', name: 'كاب', category: 'إكسسوارات' },

        { emoji: '⚽', name: 'كرة قدم', category: 'رياضة' },
        { emoji: '🏀', name: 'كرة سلة', category: 'رياضة' },
        { emoji: '🎾', name: 'تنس', category: 'رياضة' },
        { emoji: '🏐', name: 'كرة طائرة', category: 'رياضة' },
        { emoji: '🏋️', name: 'رفع أثقال', category: 'رياضة' },
        { emoji: '🤸', name: 'جمباز', category: 'رياضة' },
        { emoji: '🧘', name: 'يوجا', category: 'رياضة' },
        { emoji: '🚴', name: 'دراجة', category: 'رياضة' },

        { emoji: '🏠', name: 'منزل', category: 'منزل' },
        { emoji: '🛋️', name: 'كنبة', category: 'منزل' },
        { emoji: '🛏️', name: 'سرير', category: 'منزل' },
        { emoji: '🪑', name: 'كرسي', category: 'منزل' },
        { emoji: '🚪', name: 'باب', category: 'منزل' },
        { emoji: '🪟', name: 'شباك', category: 'منزل' },
        { emoji: '💡', name: 'لمبة', category: 'منزل' },
        { emoji: '🕯️', name: 'شمعة', category: 'منزل' },

        { emoji: '🍔', name: 'برجر', category: 'طعام' },
        { emoji: '🍕', name: 'بيتزا', category: 'طعام' },
        { emoji: '🍰', name: 'كيك', category: 'طعام' },
        { emoji: '🍪', name: 'كوكيز', category: 'طعام' },
        { emoji: '☕', name: 'قهوة', category: 'طعام' },
        { emoji: '🍎', name: 'تفاح', category: 'طعام' },
        { emoji: '🥗', name: 'سلطة', category: 'طعام' },
        { emoji: '🍜', name: 'شوربة', category: 'طعام' },

        { emoji: '📚', name: 'كتب', category: 'تعليم' },
        { emoji: '✏️', name: 'قلم', category: 'تعليم' },
        { emoji: '📝', name: 'دفتر', category: 'تعليم' },
        { emoji: '🎓', name: 'تخرج', category: 'تعليم' },
        { emoji: '🖊️', name: 'قلم حبر', category: 'تعليم' },
        { emoji: '📐', name: 'مسطرة', category: 'تعليم' },

        { emoji: '🎮', name: 'ألعاب', category: 'ترفيه' },
        { emoji: '🎬', name: 'سينما', category: 'ترفيه' },
        { emoji: '🎵', name: 'موسيقى', category: 'ترفيه' },
        { emoji: '🎨', name: 'فن', category: 'ترفيه' },
        { emoji: '🎭', name: 'مسرح', category: 'ترفيه' },
        { emoji: '🎪', name: 'سيرك', category: 'ترفيه' },

        { emoji: '🚗', name: 'سيارة', category: 'مواصلات' },
        { emoji: '🏍️', name: 'موتوسيكل', category: 'مواصلات' },
        { emoji: '🚲', name: 'عجلة', category: 'مواصلات' },
        { emoji: '✈️', name: 'طيارة', category: 'مواصلات' },
        { emoji: '🚀', name: 'صاروخ', category: 'مواصلات' },

        { emoji: '💊', name: 'دواء', category: 'صحة' },
        { emoji: '💉', name: 'حقنة', category: 'صحة' },
        { emoji: '🩺', name: 'سماعة طبيب', category: 'صحة' },
        { emoji: '🧴', name: 'كريم', category: 'صحة' },
        { emoji: '🧼', name: 'صابون', category: 'صحة' },

        { emoji: '🌸', name: 'زهرة', category: 'طبيعة' },
        { emoji: '🌺', name: 'وردة', category: 'طبيعة' },
        { emoji: '🌻', name: 'عباد الشمس', category: 'طبيعة' },
        { emoji: '🌲', name: 'شجرة', category: 'طبيعة' },
        { emoji: '🌿', name: 'نبات', category: 'طبيعة' },

        { emoji: '🐶', name: 'كلب', category: 'حيوانات' },
        { emoji: '🐱', name: 'قطة', category: 'حيوانات' },
        { emoji: '🐭', name: 'فأر', category: 'حيوانات' },
        { emoji: '🐰', name: 'أرنب', category: 'حيوانات' },
        { emoji: '🦁', name: 'أسد', category: 'حيوانات' },

        { emoji: '🎁', name: 'هدية', category: 'أخرى' },
        { emoji: '🎈', name: 'بالون', category: 'أخرى' },
        { emoji: '🎉', name: 'احتفال', category: 'أخرى' },
        { emoji: '⭐', name: 'نجمة', category: 'أخرى' },
        { emoji: '❤️', name: 'قلب', category: 'أخرى' },
        { emoji: '🔥', name: 'نار', category: 'أخرى' },
        { emoji: '💰', name: 'فلوس', category: 'أخرى' },
        { emoji: '📦', name: 'صندوق', category: 'أخرى' },
    ];

    // تصفية الأيقونات بناءً على البحث
    const filteredIcons = availableIcons.filter(icon =>
        icon.name.includes(searchTerm) || icon.category.includes(searchTerm)
    );

    // تجميع الأيقونات حسب الفئة
    const groupedIcons = filteredIcons.reduce((acc, icon) => {
        if (!acc[icon.category]) {
            acc[icon.category] = [];
        }
        acc[icon.category].push(icon);
        return acc;
    }, {} as Record<string, typeof availableIcons>);

    return (
        <div className="icon-picker-container" style={{ direction: 'rtl' }}>
            <style>{`
        .icon-picker-container {
          position: relative;
        }
        
        .icon-picker-trigger {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .icon-picker-trigger:hover {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .icon-display {
          font-size: 2rem;
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8fafc;
          border-radius: 10px;
        }
        
        .icon-picker-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.2s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .icon-picker-content {
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 700px;
          max-height: 80vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: slideUp 0.3s ease;
        }
        
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        .icon-picker-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .icon-picker-search {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .search-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.2s ease;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .icon-picker-body {
          padding: 1.5rem;
          overflow-y: auto;
          flex: 1;
        }
        
        .icon-category {
          margin-bottom: 2rem;
        }
        
        .category-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: #64748b;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #f1f5f9;
        }
        
        .icons-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
          gap: 0.75rem;
        }
        
        .icon-item {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          padding: 0.75rem;
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .icon-item:hover {
          background: #eff6ff;
          border-color: #3b82f6;
          transform: translateY(-2px);
        }
        
        .icon-item.selected {
          background: #dbeafe;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }
        
        .icon-emoji {
          font-size: 2rem;
        }
        
        .icon-name {
          font-size: 0.65rem;
          color: #64748b;
          text-align: center;
          font-weight: 600;
        }
        
        .close-btn {
          background: #fee2e2;
          color: #dc2626;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .close-btn:hover {
          background: #fecaca;
          transform: scale(1.05);
        }
      `}</style>

            {/* زر فتح منتقي الأيقونات */}
            <div className="icon-picker-trigger" onClick={() => setIsOpen(true)}>
                <div className="icon-display">
                    {selectedIcon || '❓'}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: '0.25rem' }}>
                        اختر أيقونة الفئة
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {selectedIcon ? 'انقر لتغيير الأيقونة' : 'انقر لاختيار أيقونة'}
                    </div>
                </div>
            </div>

            {/* نافذة منتقي الأيقونات */}
            {isOpen && (
                <div className="icon-picker-modal" onClick={() => setIsOpen(false)}>
                    <div className="icon-picker-content" onClick={(e) => e.stopPropagation()}>
                        {/* الهيدر */}
                        <div className="icon-picker-header">
                            <h5 className="fw-bold mb-0" style={{ color: '#1e293b' }}>
                                اختر أيقونة مناسبة
                            </h5>
                            <button className="close-btn" onClick={() => setIsOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* البحث */}
                        <div className="icon-picker-search">
                            <input
                                type="text"
                                className="search-input"
                                placeholder="ابحث عن أيقونة... (مثال: موبايل، ملابس، رياضة)"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* الأيقونات */}
                        <div className="icon-picker-body">
                            {Object.keys(groupedIcons).length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                                    <div style={{ fontWeight: 600 }}>لا توجد نتائج</div>
                                    <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                        جرب البحث بكلمات أخرى
                                    </div>
                                </div>
                            ) : (
                                Object.entries(groupedIcons).map(([category, icons]) => (
                                    <div key={category} className="icon-category">
                                        <div className="category-title">{category}</div>
                                        <div className="icons-grid">
                                            {icons.map((icon) => (
                                                <div
                                                    key={icon.emoji}
                                                    className={`icon-item ${selectedIcon === icon.emoji ? 'selected' : ''}`}
                                                    onClick={() => {
                                                        onSelectIcon(icon.emoji);
                                                        setIsOpen(false);
                                                    }}
                                                    title={icon.name}
                                                >
                                                    <span className="icon-emoji">{icon.emoji}</span>
                                                    <span className="icon-name">{icon.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IconPicker;
