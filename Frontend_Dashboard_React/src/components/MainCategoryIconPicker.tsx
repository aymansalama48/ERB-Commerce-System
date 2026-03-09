import React, { useState } from 'react';
import { X } from 'lucide-react';

interface MainCategoryIconPickerProps {
    selectedIcon: string;
    onSelectIcon: (icon: string) => void;
}

const MainCategoryIconPicker: React.FC<MainCategoryIconPickerProps> = ({ selectedIcon, onSelectIcon }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // أيقونات الفئات الرئيسية - أيقونات عامة وشاملة
    const mainCategoryIcons = [
        { emoji: '📱', name: 'إلكترونيات', keywords: 'الكترونيات موبايل تكنولوجيا' },
        { emoji: '👕', name: 'ملابس', keywords: 'ملابس أزياء موضة' },
        { emoji: '👟', name: 'أحذية', keywords: 'أحذية جزم' },
        { emoji: '💍', name: 'إكسسوارات', keywords: 'اكسسوارات مجوهرات حلي' },
        { emoji: '⚽', name: 'رياضة', keywords: 'رياضة لياقة تمارين' },
        { emoji: '🏠', name: 'منزل وديكور', keywords: 'منزل ديكور أثاث' },
        { emoji: '🍔', name: 'طعام ومشروبات', keywords: 'طعام مشروبات أكل' },
        { emoji: '📚', name: 'كتب وتعليم', keywords: 'كتب تعليم دراسة' },
        { emoji: '🎮', name: 'ألعاب وترفيه', keywords: 'العاب ترفيه تسلية' },
        { emoji: '🚗', name: 'سيارات ومواصلات', keywords: 'سيارات مواصلات نقل' },
        { emoji: '💊', name: 'صحة وجمال', keywords: 'صحة جمال عناية' },
        { emoji: '🌸', name: 'حدائق ونباتات', keywords: 'حدائق نباتات زراعة' },
        { emoji: '🐶', name: 'حيوانات أليفة', keywords: 'حيوانات اليفة قطط كلاب' },
        { emoji: '🎁', name: 'هدايا ومناسبات', keywords: 'هدايا مناسبات احتفالات' },
        { emoji: '🎨', name: 'فنون وحرف', keywords: 'فنون حرف ابداع' },
        { emoji: '🔧', name: 'أدوات وصيانة', keywords: 'أدوات صيانة تصليح' },
        { emoji: '💼', name: 'مكتب وأعمال', keywords: 'مكتب اعمال شركات' },
        { emoji: '👶', name: 'أطفال ورضع', keywords: 'اطفال رضع بيبي' },
        { emoji: '🎵', name: 'موسيقى وآلات', keywords: 'موسيقى الات غناء' },
        { emoji: '📷', name: 'تصوير وفيديو', keywords: 'تصوير فيديو كاميرا' },
        { emoji: '💻', name: 'كمبيوتر وبرمجة', keywords: 'كمبيوتر برمجة تقنية' },
        { emoji: '🎓', name: 'تعليم ودورات', keywords: 'تعليم دورات تدريب' },
        { emoji: '✈️', name: 'سفر وسياحة', keywords: 'سفر سياحة رحلات' },
        { emoji: '🏋️', name: 'لياقة وجيم', keywords: 'لياقة جيم رياضة' },
        { emoji: '🎬', name: 'سينما وأفلام', keywords: 'سينما افلام ترفيه' },
        { emoji: '🍕', name: 'مطاعم ومقاهي', keywords: 'مطاعم مقاهي كافيهات' },
        { emoji: '🛋️', name: 'أثاث ومفروشات', keywords: 'اثاث مفروشات عفش' },
        { emoji: '🔌', name: 'كهرباء وإلكترونيات', keywords: 'كهرباء الكترونيات' },
        { emoji: '🎪', name: 'فعاليات ومعارض', keywords: 'فعاليات معارض مؤتمرات' },
        { emoji: '📖', name: 'مكتبات وقرطاسية', keywords: 'مكتبات قرطاسية ادوات' },
        { emoji: '🏥', name: 'طب ومستشفيات', keywords: 'طب مستشفيات علاج' },
        { emoji: '🎤', name: 'صوتيات وميديا', keywords: 'صوتيات ميديا اعلام' },
        { emoji: '🌍', name: 'عالمي ودولي', keywords: 'عالمي دولي استيراد' },
        { emoji: '🏪', name: 'متاجر ومحلات', keywords: 'متاجر محلات تسوق' },
        { emoji: '🎯', name: 'رياضات دقة', keywords: 'رياضات دقة تصويب' },
        { emoji: '🧸', name: 'ألعاب أطفال', keywords: 'العاب اطفال لعب' },
        { emoji: '👗', name: 'أزياء نسائية', keywords: 'ازياء نسائية حريمي' },
        { emoji: '👔', name: 'أزياء رجالية', keywords: 'ازياء رجالية رجالي' },
        { emoji: '⌚', name: 'ساعات ووقت', keywords: 'ساعات وقت' },
        { emoji: '🎒', name: 'حقائب وشنط', keywords: 'حقائب شنط' },
        { emoji: '🕶️', name: 'نظارات', keywords: 'نظارات شمسية طبية' },
        { emoji: '🧴', name: 'عناية شخصية', keywords: 'عناية شخصية نظافة' },
        { emoji: '💄', name: 'مكياج وتجميل', keywords: 'مكياج تجميل' },
        { emoji: '🛁', name: 'حمامات وصحية', keywords: 'حمامات صحية' },
        { emoji: '🔑', name: 'عقارات وإيجار', keywords: 'عقارات ايجار شقق' },
        { emoji: '🌡️', name: 'تكييف وتدفئة', keywords: 'تكييف تدفئة' },
        { emoji: '🔦', name: 'إضاءة وكشافات', keywords: 'اضاءة كشافات' },
        { emoji: '🎹', name: 'آلات موسيقية', keywords: 'الات موسيقية بيانو' },
        { emoji: '🏆', name: 'جوائز وكؤوس', keywords: 'جوائز كؤوس تكريم' },
        { emoji: '🎊', name: 'احتفالات وزينة', keywords: 'احتفالات زينة' },
    ];

    // تصفية الأيقونات بناءً على البحث
    const filteredIcons = mainCategoryIcons.filter(icon =>
        icon.name.includes(searchTerm) || icon.keywords.includes(searchTerm)
    );

    return (
        <div className="main-category-icon-picker" style={{ direction: 'rtl' }}>
            <style>{`
        .main-category-icon-picker {
          position: relative;
        }
        
        .main-icon-trigger {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }
        
        .main-icon-trigger:hover {
          transform: translateY(-2px);
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .main-icon-display {
          font-size: 2.5rem;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }
        
        .main-icon-text {
          color: #1e293b;
          flex: 1;
        }
        
        .main-icon-title {
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
          color: #0f172a;
        }
        
        .main-icon-subtitle {
          font-size: 0.85rem;
          color: #64748b;
        }
        
        .main-icon-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.2s ease;
          backdrop-filter: blur(5px);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .main-icon-content {
          background: white;
          border-radius: 24px;
          width: 90%;
          max-width: 800px;
          max-height: 85vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: slideUp 0.3s ease;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        @keyframes slideUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        .main-icon-header {
          padding: 2rem;
          background: white;
          border-bottom: 2px solid #e2e8f0;
          color: #0f172a;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .main-icon-header h5 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
          color: #0f172a;
        }
        
        .main-icon-header p {
          margin: 0.5rem 0 0 0;
          color: #64748b;
          font-size: 0.9rem;
        }
        
        .main-close-btn {
          background: #fee2e2;
          color: #dc2626;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .main-close-btn:hover {
          background: #fecaca;
          transform: scale(1.05);
        }
        
        .main-icon-search {
          padding: 1.5rem 2rem;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        
        .main-search-input {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          font-size: 1rem;
          transition: all 0.2s ease;
          background: white;
        }
        
        .main-search-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }
        
        .main-icon-body {
          padding: 2rem;
          overflow-y: auto;
          flex: 1;
        }
        
        .main-icons-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 1rem;
        }
        
        .main-icon-item {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .main-icon-item:hover {
          background: #eff6ff;
          border-color: #3b82f6;
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.2);
        }
        
        .main-icon-item.selected {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          border-color: #3b82f6;
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }
        
        .main-icon-item.selected .main-icon-emoji {
          transform: scale(1.2);
        }
        
        .main-icon-item.selected .main-icon-name {
          color: white;
          font-weight: 700;
        }
        
        .main-icon-emoji {
          font-size: 2.5rem;
          transition: transform 0.3s ease;
        }
        
        .main-icon-name {
          font-size: 0.75rem;
          color: #64748b;
          text-align: center;
          font-weight: 600;
          line-height: 1.2;
        }
        
        .main-empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #94a3b8;
        }
        
        .main-empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }
      `}</style>

            {/* زر فتح منتقي الأيقونات */}
            <div className="main-icon-trigger" onClick={() => setIsOpen(true)}>
                <div className="main-icon-display">
                    {selectedIcon || '❓'}
                </div>
                <div className="main-icon-text">
                    <div className="main-icon-title">
                        أيقونة الفئة الرئيسية
                    </div>
                    <div className="main-icon-subtitle">
                        {selectedIcon ? 'انقر لتغيير الأيقونة' : 'انقر لاختيار أيقونة مميزة'}
                    </div>
                </div>
            </div>

            {/* نافذة منتقي الأيقونات */}
            {isOpen && (
                <div className="main-icon-modal" onClick={() => setIsOpen(false)}>
                    <div className="main-icon-content" onClick={(e) => e.stopPropagation()}>
                        {/* الهيدر */}
                        <div className="main-icon-header">
                            <div>
                                <h5>اختر أيقونة الفئة الرئيسية</h5>
                                <p>اختر أيقونة تمثل الفئة بشكل عام وشامل</p>
                            </div>
                            <button className="main-close-btn" onClick={() => setIsOpen(false)}>
                                <X size={22} />
                            </button>
                        </div>

                        {/* البحث */}
                        <div className="main-icon-search">
                            <input
                                type="text"
                                className="main-search-input"
                                placeholder="ابحث عن فئة... (مثال: إلكترونيات، ملابس، طعام)"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* الأيقونات */}
                        <div className="main-icon-body">
                            {filteredIcons.length === 0 ? (
                                <div className="main-empty-state">
                                    <div className="main-empty-icon">🔍</div>
                                    <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                                        لا توجد نتائج
                                    </div>
                                    <div style={{ fontSize: '0.9rem' }}>
                                        جرب البحث بكلمات أخرى
                                    </div>
                                </div>
                            ) : (
                                <div className="main-icons-grid">
                                    {filteredIcons.map((icon) => (
                                        <div
                                            key={icon.emoji}
                                            className={`main-icon-item ${selectedIcon === icon.emoji ? 'selected' : ''}`}
                                            onClick={() => {
                                                onSelectIcon(icon.emoji);
                                                setIsOpen(false);
                                            }}
                                            title={icon.name}
                                        >
                                            <span className="main-icon-emoji">{icon.emoji}</span>
                                            <span className="main-icon-name">{icon.name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MainCategoryIconPicker;
