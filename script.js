document.addEventListener('DOMContentLoaded', () => {

    // ===== إعدادات عامة =====
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn?.querySelector('.btn-text');
    const btnLoader = submitBtn?.querySelector('.btn-loader');
    const formMessage = document.getElementById('formMessage');
    const printableArea = document.getElementById('printableArea');
    const printableContent = document.getElementById('printableContent');

    // ===== إخفاء شاشة التحميل =====
    window.addEventListener('load', () => {
        const loaderWrapper = document.querySelector('.loader-wrapper');
        if (loaderWrapper) {
            loaderWrapper.classList.add('fade-out');
        }
    });

    // ===== تأثير Fade In عند التمرير =====
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    // ===== معالجة النموذج (توجد فقط في صفحة application.html) =====
    if (form) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            submitBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'inline';
            hideMessage();

            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            const telegramMessage = `🎓 **تسجيل طالب جديد - School Master**\n\n👤 **الطالب:** ${data.fullName}\n🆔 **الرقم القومي:** ${data.nationalId}\n📅 **تاريخ الميلاد:** ${data.birthDate}\n🎓 **المرحلة:** ${data.applyingForGrade}\n\n👨‍👩‍👧‍👦 **ولي الأمر:** ${data.parentName}\n📞 **الهاتف:** ${data.parentPhone}`;

            try {
                // الآن نرسل البيانات إلى رابط في موقعنا الخاص، وليس إلى تيليجرام مباشرة
                const response = await fetch('/api/send-telegram', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: telegramMessage }), // نرسل الرسالة فقط
                });

                const result = await response.json();

                if (result.success) {
                    const printableHTML = `
                        <strong>اسم الطالب الكامل:</strong> ${data.fullName}<br>
                        <strong>الرقم القومي:</strong> ${data.nationalId}<br>
                        <strong>تاريخ الميلاد:</strong> ${data.birthDate}<br>
                        <strong>الجنسية:</strong> ${data.nationality}<br>
                        <strong>الجنس:</strong> ${data.gender}<br>
                        <strong>المرحلة الدراسية المُقدَّم عليها:</strong> ${data.applyingForGrade}<br><hr>
                        <strong>اسم ولي الأمر:</strong> ${data.parentName}<br>
                        <strong>رقم هاتف ولي الأمر:</strong> ${data.parentPhone}<br>
                        <strong>البريد الإلكتروني:</strong> ${data.email}<br>
                        <strong>العنوان:</strong> ${data.address}<br><hr>
                        <strong>مدرسة سابقة:</strong> ${data.previousSchool || 'لا يوجد'}<br>
                        <strong>معلومات طبية:</strong> ${data.medicalInfo || 'لا يوجد'}
                    `;
                    printableContent.innerHTML = printableHTML;
                    form.style.display = 'none';
                    printableArea.style.display = 'block';
                    window.scrollTo({ top: printableArea.offsetTop - 100, behavior: 'smooth' });
                } else {
                    throw new Error(result.error || 'حدث خطأ غير معروف من الخادم.');
                }
            } catch (error) {
                console.error('Error:', error);
                showMessage(`فشل الإرسال: ${error.message}.`, 'error');
            } finally {
                submitBtn.disabled = false;
                btnText.style.display = 'inline';
                btnLoader.style.display = 'none';
            }
        });

        function showMessage(text, type) {
            formMessage.textContent = text;
            formMessage.className = type;
        }
        function hideMessage() {
            formMessage.className = '';
        }
    }
});