# CourtBook — نسخة مستقلة (Supabase + Render)

موقع ثابت (HTML/JS) بيحفظ البيانات في **Supabase** وبيتنشر على **Render**. مفيش أي اعتماد على Claude.

## 1) Supabase
1. اعمل مشروع جديد على supabase.com.
2. من SQL Editor شغّل محتوى `supabase/schema.sql` كامل (بيعمل الجداول والصلاحيات وبوكسات الصور).
3. Authentication → Providers: فعّل **Email**. لو عايز تأكيد الإيميل سيب "Confirm email" شغال، ولو عايز دخول فوري اقفله.
4. Authentication → URL Configuration: حط رابط موقعك على Render في **Site URL** وفي **Redirect URLs** (مهم لتأكيد الإيميل ونسيت الباسورد وجوجل).
5. (اختياري) Google: فعّله من Providers. الموبايل OTP: محتاج مزوّد SMS (Twilio مثلًا).
6. من Project Settings → API خد `Project URL` و `anon public key` (ممنوع تحط `service_role` في الموقع).

## 2) تعمل نفسك أدمن
سجّل حساب من الموقع الأول، وبعدين في SQL Editor:
```sql
insert into public.admins (user_id) select id from auth.users where email='your@email.com';
```
بعدها اضغط على اللوجو 5 مرات واكتب باسورد الأدمن. الباسورد ده بوابة في الواجهة بس؛ الحماية الحقيقية هي جدول `admins`.
(تغيير الباسورد: غيّر قيمة `ADMIN_HASH` في `public/index.html` بـ SHA-256 للباسورد الجديد.)

## 3) Render
1. ارفع المجلد ده على GitHub.
2. في Render: New → Blueprint واختار الريبو (هيقرأ `render.yaml`)، أو Static Site بـ Build Command: `node build.js` و Publish Directory: `public`.
3. Environment: `SUPABASE_URL` و `SUPABASE_ANON_KEY`، واختياريًا `ENABLE_GOOGLE=true` و `ENABLE_PHONE_OTP=true`.
4. بعد النشر حط الرابط في Supabase (خطوة 1.4).

للتجربة محليًا: عدّل `public/config.js` بقيم مشروعك وافتح `public/` بأي سيرفر ثابت.

## 4) تحليل الشهادات بالذكاء الاصطناعي (اختياري)
```
supabase functions deploy analyze-cert
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```
من غيره الباقي شغال عادي، وزرار التحليل بيقول إن الخدمة مش متفعلة.

## ملاحظات وحدود
- مفيش شات خاص بين المستخدمين.
- أقصى 1000 سجل لكل نوع بيانات في العرض (حد Supabase الافتراضي).
- "حذف الحساب" بيمسح بياناته (البروفايل والملاعب)، لكن مستخدم الدخول نفسه بيفضل في Supabase (مينفعش يتمسح من المتصفح) — امسحه من لوحة Supabase لو لزم.
- منع الحجز المزدوج والصلاحيات متنفذة في قاعدة البيانات نفسها (triggers + RLS).

- الألوان (أبيض / كحلي غامق / أزرق كهربائي / عنابي) متعرّفة في أول CSS في `public/index.html` (`:root`).
