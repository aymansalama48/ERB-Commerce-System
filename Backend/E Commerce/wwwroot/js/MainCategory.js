


let MainCategory =
{
     Count: 0,



    AddNewSupCategory()
    {
        let Elem = document.getElementById("subcategories-container")

        Elem.insertAdjacentHTML("beforeend", `


          <div id="subelem${this.Count}" class="subcategory-group mb-3">
                            <div class="input-icon-group">
                                <input name="subCategoryName" class="form-control subcategory-input" placeholder="اسم الفئة الفرعية" />

                                <button class="btn-close-style remove-subcategory-btn" onclick="document.getElementById('subelem${this.Count}').remove()" type="button" title="حذف">
                                    &times;
                                </button>
                            </div>

                             <div class="form-group mt-2 d-flex align-items-center gap-2">
                                <input type="checkbox" name="Catis" class="subcategory-active  mr-2">
                                <label class="mb-0">تفعيل علي الصفحة الرئيسية</label>
                            </div>

                            <span class="text-danger d-block mt-1"></span>
                   
                        </div>


        `)


        this.Count++; 
    },
    GetData()
    {
        let MainCategoryName = document.getElementById("main-category-name")
        let _IsActive = document.getElementById("main-category-active")

        let model = {

            Name: MainCategoryName.value,
            IsActive: _IsActive.checked,
            IsDeleted: false,
            SubCategories:[]
        }
        let subcatigories = document.querySelectorAll(".subcategory-group")
        subcatigories.forEach((val, i) => {

            let subCategoryName = val.querySelector(`[name="subCategoryName"]`)
            let IsActive = val.querySelector(`[name="Catis"]`)
            
            let SubCategories = {

                Name: subCategoryName.value,
                IsActive: IsActive.checked,
                IsDeleted: false,
            }
                
            model.SubCategories.push(SubCategories)

        })
        console.log(model)
        return model
    },
  async saveData() {
    let data = this.GetData();

    // إرسال البيانات إلى السيرفر
    let result = await apiHelper.post("MainCategory", data);

    if ( result.success) { // تأكد أن العملية نجحت
        // تفريغ الحقول
        document.getElementById("main-category-name").value = "";
        document.getElementById("main-category-active").checked = false;
        document.getElementById("subcategories-container").innerHTML = "";
        this.Count = 0;

        // ✅ تحديث الجدول بعد الإضافة مباشرة
        await this.ShowData();

        // ✅ رسالة نجاح بسيطة
        alert("✅ تم حفظ الفئة بنجاح!");
    } else {
        alert("❌ حدث خطأ أثناء الحفظ.");
    }
}
,
    async ShowData()
    {
        try {
            let data = await apiHelper.get("MainCategory");
            console.log(data);

            let tab = document.getElementById("ttable");
            tab.innerHTML = "";

            if (!data || data.length === 0) {
                tab.innerHTML = `<tr>
                <td colspan="5" class="text-center">لا توجد بيانات لعرضها.</td>
            </tr>`;
                return;
            }

            data.forEach((category, i) => {
                tab.insertAdjacentHTML("beforeend", `
                <tr>
                    <th scope="row">${i + 1}</th>
                    <td>${category.name}</td>
                    <td>
                        ${category.isActive
                        ? `<span class="badge bg-success">مفعل</span>`
                        : `<span class="badge bg-danger">غير مفعل</span>`}
                    </td>
                    <td>${new Date(category.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td>
                        <a href="/Categories/Edit/${category.id}" 
                           class="btn btn-info btn-sm" 
                           data-link 
                           title="تعديل">
                           <i class="fa fa-edit"></i>
                        </a>
                        <button type="button" 
                                class="btn btn-danger btn-sm" 
                                title="حذف" 
                                onclick="deleteCategory(${category.id})">
                            <i class="fa fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `);
            });

            // ✅ بعد تحميل البيانات، لو عندك DataTables فعّلها من جديد
            if ($ && $.fn.DataTable) {
                $('#categories-table').DataTable({
                    destroy: true,
                    language: { url: "//cdn.datatables.net/plug-ins/1.10.21/i18n/Arabic.json" },
                    pageLength: 10
                });
            }

        } catch (err) {
            console.error("❌ خطأ أثناء تحميل البيانات:", err);
        }

    },









}
MainCategory.ShowData()