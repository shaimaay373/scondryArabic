# بوابة قسم العربي — المرحلة الثانوية بنين — مدارس سيتي الخاصة

- **الواجهة:** React + Vite
- **الباك إند:** Vercel Functions (فولدر `api/`) + **MongoDB Atlas** (الداتابيز) + **Cloudinary** (الصور)
- كله على خطط مجانية، والموقع والـ API بيترفعوا مع بعض على Vercel.

| الرابط | مين يستخدمه |
|---|---|
| `/` | البوابة — للمعلمين وأي حد (من غير دخول) |
| `/#admin` | لوحة التحكم — للوكيل ومسؤولة البوابة بالرقم السري |

## الـ API
| Method | Route | الوظيفة | محتاج دخول؟ |
|---|---|---|---|
| GET | `/api/data` | كل المحتوى (أنشطة، مواعيد، تنبيهات، أخبار، أوامر إدارية) | لأ |
| POST | `/api/login` | `{ pin }` ← توكن صالح 7 أيام | لأ |
| POST | `/api/items` | `{ collection, item }` إضافة/تعديل | أيوه |
| DELETE | `/api/items?collection=&id=` | حذف | أيوه |
| POST | `/api/sign` | توقيع رفع صورة على Cloudinary | أيوه |

---

## الإعداد (مرة واحدة)

### 1) MongoDB Atlas — الداتابيز
1. ادخلي **mongodb.com/cloud/atlas/register** واعملي حساب.
2. **Create** ← اختاري الخطة المجانية **M0 / Free** ← Create Deployment.
3. هيطلب **Username** و **Password** لمستخدم الداتابيز ← اكتبيهم واحفظيهم ← **Create Database User**.
4. **Network Access** (من القائمة) ← **Add IP Address** ← **Allow Access from Anywhere** (`0.0.0.0/0`) ← Confirm.
   (لازم كده لأن Vercel بيشتغل من عناوين كتير متغيرة)
5. **Database ← Connect ← Drivers** ← انسخي الرابط اللي شبه:
   `mongodb+srv://USER:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   وحطي الباسورد مكان `<db_password>`. ده الـ **MONGODB_URI**.

### 2) Cloudinary — الصور
1. ادخلي **cloudinary.com** ← Sign up for free.
2. من **Dashboard** (أو Settings ← API Keys) انسخي:
   **Cloud name** و **API Key** و **API Secret**.

### 3) Vercel — المتغيرات
1. افتحي المشروع على Vercel ← **Settings ← Environment Variables**.
2. ضيفي المتغيرات دي (Environment: Production + Preview):

   | Name | Value |
   |---|---|
   | `MONGODB_URI` | الرابط من خطوة 1 |
   | `ADMIN_PINS` | `شيماء ياسر:482913,وكيل المرحلة:735160` ← (الاسم:الرقم السري — اختاري أرقامكم 6 خانات) |
   | `TOKEN_SECRET` | أي كلام عشوائي طويل (32 حرف أو أكتر) |
   | `CLOUDINARY_CLOUD_NAME` | من خطوة 2 |
   | `CLOUDINARY_API_KEY` | من خطوة 2 |
   | `CLOUDINARY_API_SECRET` | من خطوة 2 |
3. **Deployments** ← آخر deployment ← ⋯ ← **Redeploy** (عشان المتغيرات تشتغل).
4. افتحي `رابط-موقعك/#admin` وادخلي بالرقم السري بتاعك. ✅

---

## الاستخدام
- **إضافة نشاط:** الاسم، التاريخ، النوع، المكان، الوصف، وصور (بتتصغّر وتترفع على Cloudinary).
- **إضافة موعد:** التاريخ والنوع (امتحان / اجتماع / نشاط / تسليم / إجازة) — كل نوع له لون في التقويم.
- **التنبيهات / شريط الأخبار / الأوامر الإدارية** (صوّري الورقة من الموبايل وارفعيها).
- كل إضافة بتتسجّل باسم اللي ضافها، وبتظهر في البوابة للكل على طول.

## المحتوى الثابت: `src/content.js`
بيانات المدرسة والشعار، الروابط السريعة، إدارة المرحلة، مسيرة المرحلة، لوحات العمل (لينكات الجداول والشيتات)، التدريبات، المواقع، الألبومات.

## التشغيل على جهازك
```bash
npm install
npm run dev          # الواجهة بس — «وضع تجريبي» (الرقم السري 1234 أو 5678)
npx vercel dev       # الواجهة + الـ API (محتاج ملف .env.local — انسخي .env.example)
```

## التحديث
أي `git push` على فرع `main` ← Vercel بيبني وينشر لوحده.

## الأمان
- الأرقام السرية في متغيرات Vercel (مش في الكود)، والتحقق على السيرفر، وأي رقم غلط بيتأخر ثانية.
- التوكن موقّع بـ `TOKEN_SECRET` وبينتهي بعد 7 أيام.
- السيرفر بيقبل الحقول المسموحة بس، والروابط `https` بس.
- متحطيش بيانات طلاب أو أرقام قومية في البوابة — هي متاحة لأي حد معاه اللينك.
- متشاركيش `.env.local` ولا ترفعيه على GitHub (موجود في `.gitignore`).
