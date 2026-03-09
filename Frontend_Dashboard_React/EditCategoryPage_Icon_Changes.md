# تعديلات صفحة EditCategoryPage - دعم الأيقونات

## ✅ تم إنجازه:
1. ✅ إضافة imports للـ IconPicker و MainCategoryIconPicker
2. ✅ إضافة حقل icon في interfaces (SubCategory & Category)
3. ✅ إضافة حقل icon في schemas (mainCategorySchema & subCategorySchema)
4. ✅ إضافة state management للأيقونات

## 📋 التعديلات المطلوبة في الكود:

### 1. في `fetchCategory` (حوالي السطر 165-178):
```tsx
// إضافة الأيقونات عند جلب البيانات
const categoryData: Category = {
    id: fetchedData.id,
    name: fetchedData.name || '',
    icon: fetchedData.icon || '', // ✨ إضافة الأيقونة
    isActive: fetchedData.isActive ?? true,
    subCategories: Array.isArray(fetchedData.subCategories)
        ? fetchedData.subCategories.map((sub: any) => ({
            ...sub,
            icon: sub.icon || '' // ✨ إضافة أيقونة كل فئة فرعية
          }))
        : []
}
setCategory(categoryData)
setMainCategoryIcon(categoryData.icon || '') // ✨ تعيين أيقونة الفئة الرئيسية

// ✨ تعيين أيقونات الفئات الفرعية
const icons: Record<number, string> = {}
categoryData.subCategories.forEach((sub, idx) => {
    if (sub.icon) icons[idx] = sub.icon
})
setSubCategoryIcons(icons)

// Reset main form values
mainForm.reset({
    name: categoryData.name,
    icon: categoryData.icon, // ✨ إضافة الأيقونة
    isActive: categoryData.isActive
});
```

### 2. في `handleUpdateMainCategory` (حوالي السطر 207-234):
```tsx
const handleUpdateMainCategory = async (values: MainCategoryFormValues) => {
    try {
        await AxiosConfig.post(`/MainCategory`, {
            id: id,
            name: values.name,
            icon: mainCategoryIcon || undefined, // ✨ إرسال الأيقونة
            isActive: values.isActive,
            subCategories: category?.subCategories || []
        })

        setCategory(prev => prev ? { 
            ...prev, 
            name: values.name, 
            icon: mainCategoryIcon, // ✨ تحديث الأيقونة
            isActive: values.isActive 
        } : null)
        setIsEditingMain(false)

        Swal.fire({
            title: "تم التحديث بنجاح",
            text: "تم تحديث بيانات الفئة الرئيسية في قاعدة البيانات.",
            icon: "success",
            confirmButtonText: "حسناً",
        });

    } catch (error: any) {
        Swal.fire({
            title: 'خطأ!',
            text: error?.response?.data?.message || 'حدث خطأ أثناء التحديث',
            icon: 'error',
            confirmButtonText: 'موافق',
        })
    }
}
```

### 3. في `handleUpdateSubCategory` (حوالي السطر 239-269):
```tsx
const handleUpdateSubCategory = async (values: SubCategoryFormValues, index: number) => {
    try {
        const updatedSubs = [...(category?.subCategories || [])]
        updatedSubs[index] = { 
            ...updatedSubs[index], 
            name: values.name, 
            icon: subCategoryIcons[index] || undefined, // ✨ إضافة الأيقونة
            isActive: values.isActive 
        }

        await AxiosConfig.post(`/SupCategory`, {
            mainCategoryID: id,
            id: values.id,
            name: values.name,
            icon: subCategoryIcons[index] || undefined, // ✨ إرسال الأيقونة
            isActive: values.isActive,
        })

        setCategory(prev => prev ? { ...prev, subCategories: updatedSubs } : null)
        setEditingSubIndex(null)

        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        })
        Toast.fire({ icon: 'success', title: 'تم تحديث الفئة الفرعية بنجاح' })
    } catch (error: any) {
        Swal.fire({
            title: 'خطأ!',
            text: error?.response?.data?.message || 'حدث خطأ أثناء التحديث',
            icon: 'error',
        })
    }
}
```

### 4. في `handleAddSubCategory` (حوالي السطر 274-313):
```tsx
const handleAddSubCategory = async (values: SubCategoryFormValues) => {
    try {
        const newSub: SubCategory = {
            name: values.name,
            icon: newSubIcon || undefined, // ✨ إضافة الأيقونة
            isActive: values.isActive
        }

        const updatedSubs = [...(category?.subCategories || []), newSub]

        await AxiosConfig.post(`/SupCategory`, {
            mainCategoryID: id,
            name: values.name,
            icon: newSubIcon || undefined, // ✨ إرسال الأيقونة
            isActive: values.isActive,
        })

        setCategory(prev => prev ? { ...prev, subCategories: updatedSubs } : null)
        setShowAddSubForm(false)
        setNewSubIcon('') // ✨ إعادة تعيين الأيقونة
        addSubForm.reset();

        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        })
        Toast.fire({ icon: 'success', title: 'تم إضافة الفئة الفرعية بنجاح' })

    } catch (error: any) {
        Swal.fire({
            title: 'خطأ!',
            text: error?.response?.data?.message || 'حدث خطأ أثناء الإضافة',
            icon: 'error',
        })
    }
}
```

### 5. في UI - عرض الفئة الرئيسية (حوالي السطر 457-586):

#### أ. في وضع التعديل (isEditingMain = true):
```tsx
{isEditingMain ? (
    <form onSubmit={mainForm.handleSubmit(handleUpdateMainCategory)}>
        <div className="row">
            <div className="col-md-8">
                <div className="form-group">
                    <label className="form-control-label font-weight-bold">
                        اسم الفئة <span className="text-danger">*</span>
                    </label>
                    <input
                        type="text"
                        className={`form-control form-control-lg ${mainForm.formState.errors.name ? 'is-invalid' : ''}`}
                        placeholder="أدخل اسم الفئة الرئيسية"
                        {...mainForm.register('name')}
                    />
                    {mainForm.formState.errors.name && (
                        <small className="text-danger d-block mt-1">
                            <i className="fa fa-exclamation-circle me-1"></i>
                            {mainForm.formState.errors.name.message}
                        </small>
                    )}
                </div>
                
                {/* ✨ إضافة MainCategoryIconPicker */}
                <div className="form-group mt-3">
                    <label className="form-control-label font-weight-bold">
                        أيقونة الفئة الرئيسية
                    </label>
                    <MainCategoryIconPicker 
                        selectedIcon={mainCategoryIcon} 
                        onSelectIcon={setMainCategoryIcon} 
                    />
                </div>
            </div>
            <div className="col-md-4">
                {/* ... حالة الفئة ... */}
            </div>
        </div>
        {/* ... أزرار الحفظ والإلغاء ... */}
    </form>
) : (
    {/* ✨ في وضع العرض - إضافة عرض الأيقونة */}
    <div className="row">
        <div className="col-md-8">
            <div className="info-item">
                <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-2">
                    اسم الفئة
                    <i className="fa fa-font me-1"></i>
                </label>
                <div className="d-flex align-items-center gap-2">
                    {category.icon && (
                        <span style={{ fontSize: '2rem' }}>{category.icon}</span>
                    )}
                    <h5 className="mb-0 font-weight-bold">{category.name}</h5>
                </div>
            </div>
        </div>
        {/* ... باقي العرض ... */}
    </div>
)}
```

### 6. في UI - الفئات الفرعية:

#### أ. في `SubCategoryEditForm` component (حوالي السطر 46-123):
```tsx
const SubCategoryEditForm = ({
    sub,
    index, // ✨ إضافة index
    onSave,
    onCancel,
    subIcon,
    onIconChange
}: {
    sub: SubCategory;
    index: number; // ✨ إضافة index
    onSave: (values: SubCategoryFormValues) => Promise<void>;
    onCancel: () => void;
    subIcon: string;
    onIconChange: (icon: string) => void;
}) => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<SubCategoryFormValues>({
        resolver: zodResolver(subCategorySchema),
        defaultValues: {
            id: sub.id,
            name: sub.name,
            icon: sub.icon,
            isActive: sub.isActive
        }
    });

    return (
        <>
            <td className="ps-3">
                <span className="badge badge-sm bg-gradient-info">#</span>
            </td>
            <td>
                <div className="d-flex align-items-center">
                    <input
                        type="text"
                        className={`form-control form-control-sm ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="اسم الفئة الفرعية"
                        {...register('name')}
                    />
                </div>
                {errors.name && (
                    <small className="text-danger d-block mt-1">
                        <i className="fa fa-exclamation-circle me-1"></i>
                        {errors.name.message}
                    </small>
                )}
                
                {/* ✨ إضافة IconPicker */}
                <div className="mt-2">
                    <IconPicker 
                        selectedIcon={subIcon} 
                        onSelectIcon={onIconChange} 
                    />
                </div>
            </td>
            <td className="align-middle text-center">
                <div className="form-check form-switch d-flex justify-content-center align-items-center" style={{ minHeight: '40px' }}>
                    <input
                        type="checkbox"
                        className="form-check-input"
                        style={{ marginLeft: '0.5rem', marginRight: '0.5rem' }}
                        {...register('isActive')}
                    />
                </div>
            </td>
            <td className="align-middle text-center">
                <button
                    type="button"
                    className="btn btn-link text-success text-sm mb-0 px-3 font-weight-bold"
                    onClick={handleSubmit(onSave)}
                    disabled={isSubmitting}
                    title="حفظ"
                >
                    {isSubmitting ? 'جاري الحفظ...' : 'حفظ'}
                    <i className="fa fa-check me-1"></i>
                </button>
                <button
                    type="button"
                    className="btn btn-link text-secondary text-sm mb-0 px-3 font-weight-bold"
                    onClick={onCancel}
                    title="إلغاء"
                >
                    إلغاء
                    <i className="fa fa-times me-1"></i>
                </button>
            </td>
        </>
    );
};
```

#### ب. في استخدام SubCategoryEditForm (حوالي السطر 750-756):
```tsx
{editingSubIndex === index ? (
    <SubCategoryEditForm
        sub={sub}
        index={index} // ✨ إضافة index
        onSave={(values) => handleUpdateSubCategory(values, index)}
        onCancel={() => setEditingSubIndex(null)}
        subIcon={subCategoryIcons[index] || ''}
        onIconChange={(icon) => {
            setSubCategoryIcons(prev => ({ ...prev, [index]: icon }));
        }}
    />
) : (
    <>
        <td className="ps-3">
            <span className="badge badge-sm bg-gradient-secondary">{index + 1}</span>
        </td>
        <td>
            <div className="d-flex align-items-center gap-2">
                {/* ✨ عرض الأيقونة */}
                {sub.icon && (
                    <span style={{ fontSize: '1.5rem' }}>{sub.icon}</span>
                )}
                <h6 className="mb-0 text-sm font-weight-bold">{sub.name}</h6>
            </div>
        </td>
        {/* ... باقي الأعمدة ... */}
    </>
)}
```

#### ج. في نموذج إضافة فئة فرعية (حوالي السطر 650-698):
```tsx
<div className="modal-body modal-body-professional">
    <div className="row">
        {/* حقل اسم الفئة الفرعية */}
        <div className="col-md-7">
            <div className="form-group mb-0">
                <label className="form-control-label font-weight-bold mb-2">
                    اسم الفئة الفرعية <span className="text-danger">*</span>
                </label>
                <input
                    type="text"
                    className={`form-control ${addSubForm.formState.errors.name ? 'is-invalid' : ''}`}
                    placeholder="أدخل اسم الفئة الفرعية"
                    {...addSubForm.register('name')}
                />
                {addSubForm.formState.errors.name && (
                    <small className="text-danger d-block mt-1">{addSubForm.formState.errors.name.message}</small>
                )}
            </div>
            
            {/* ✨ إضافة IconPicker */}
            <div className="form-group mt-3">
                <label className="form-control-label font-weight-bold mb-2">
                    أيقونة الفئة الفرعية
                </label>
                <IconPicker 
                    selectedIcon={newSubIcon} 
                    onSelectIcon={setNewSubIcon} 
                />
            </div>
        </div>

        {/* حقل حالة التفعيل */}
        <div className="col-md-5">
            {/* ... حالة التفعيل ... */}
        </div>
    </div>
</div>
```

---

## 🎯 ملخص التعديلات:

1. ✅ **Imports & Interfaces**: تم
2. ⏳ **fetchCategory**: يحتاج تعديل لجلب وتعيين الأيقونات
3. ⏳ **handleUpdateMainCategory**: يحتاج تعديل لإرسال أيقونة الفئة الرئيسية
4. ⏳ **handleUpdateSubCategory**: يحتاج تعديل لإرسال أيقونة الفئة الفرعية
5. ⏳ **handleAddSubCategory**: يحتاج تعديل لإرسال أيقونة الفئة الفرعية الجديدة
6. ⏳ **UI - Main Category**: يحتاج إضافة MainCategoryIconPicker
7. ⏳ **UI - SubCategoryEditForm**: يحتاج تعديل لإضافة IconPicker
8. ⏳ **UI - Add SubCategory Modal**: يحتاج إضافة IconPicker
9. ⏳ **UI - Display Icons**: يحتاج عرض الأيقونات في وضع القراءة

---

**ملاحظة**: الملف كبير جداً (820 سطر)، لذلك يُفضل تطبيق التعديلات بشكل تدريجي ومنظم.
