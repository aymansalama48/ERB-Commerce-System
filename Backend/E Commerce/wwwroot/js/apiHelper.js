// مكتبة بسيطة للتعامل مع الـ API
const apiHelper = {
    baseUrl: "https://localhost:7081/api/", // 🔹 غيّر الرابط حسب السيرفر بتاعك

    // 🟢 دالة GET → لجلب البيانات
    async get(endpoint) {
        const response = await fetch(this.baseUrl + endpoint);
        if (!response.ok) throw new Error("فشل في جلب البيانات");
        return await response.json();
    },

    // 🟡 دالة POST → لإرسال بيانات جديدة
    async post(url, data) {
        try {
            let response = await fetch(`/api/${url}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!response.ok) return null;
            return await response.json();
        } catch (err) {
            console.error("❌ Error in POST:", err);
            return null;
        }
    }
,

    // 🔵 دالة PUT → لتحديث بيانات موجودة
    async put(endpoint, data) {
        const response = await fetch(this.baseUrl + endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error("فشل في التحديث");
        return await response.json();
    },

    // 🔴 دالة DELETE → لحذف عنصر (حتى لو الـ API عندك بيستخدم POST)
    async del(endpoint, id) {
        const response = await fetch(this.baseUrl + endpoint, {
            method: "POST", // لو الـ API عندك DELETE فعلاً، غيّرها لـ "DELETE"
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(id)
        });
        if (!response.ok) throw new Error("فشل في الحذف");
        return await response.json();
    }
};
