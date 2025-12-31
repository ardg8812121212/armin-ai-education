# 1. شروع گیت در پروژه
git init

# 2. اضافه کردن تمام فایل‌ها به لیست انتظار
git add .

# 3. ثبت تغییرات (کامیت کردن)
git commit -m "Initial commit - Armin AI Project"

# 4. تغییر نام شاخه اصلی به main (استاندارد جدید)
git branch -M main

# 5. متصل کردن به گیت‌هاب (لینک زیر را از صفحه مخزن خود در گیت‌هاب کپی کنید)
# مثال: git remote add origin https://github.com/YOUR_USERNAME/armin-ai.git
git remote add origin لینک_مخزن_شما_در_گیت_هاب

# 6. آپلود نهایی
git push -u origin main