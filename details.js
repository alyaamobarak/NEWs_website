// متغيرات عامة
let currentNews = null;
let allNews = [];
const API_BASE_URL = 'http://localhost:3000/api';

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', function() {
    loadNewsDetails();
});

// تحميل تفاصيل الخبر
async function loadNewsDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const newsId = urlParams.get('id');
    
    if (!newsId) {
        showError();
        return;
    }

    try {
        // تحميل الخبر المطلوب
        const response = await fetch(`${API_BASE_URL}/news/${newsId}`);
        if (!response.ok) {
            throw new Error('الخبر غير موجود');
        }
        
        currentNews = await response.json();
        
        // تحميل جميع الأخبار للعرض في القسم المتعلق
        const allNewsResponse = await fetch(`${API_BASE_URL}/news`);
        allNews = await allNewsResponse.json();
        
        displayNewsDetails();
        loadRelatedNews();
        
    } catch (error) {
        console.error('خطأ في تحميل الخبر:', error);
        showError();
    }
}

// عرض تفاصيل الخبر
function displayNewsDetails() {
    if (!currentNews) return;

    // إخفاء حالة التحميل
    document.getElementById('loadingState').style.display = 'none';
    
    // عرض المحتوى
    document.getElementById('newsContent').style.display = 'block';
    
    // تعيين العنوان
    document.getElementById('newsTitle').textContent = currentNews.title || 'خبر بدون عنوان';
    
    // تعيين التاريخ
    const date = new Date(currentNews.createdAt);
    const formattedDate = date.toLocaleDateString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('newsDate').textContent = formattedDate;
    
    // عرض الصورة أو الفيديو إذا كان موجوداً
    const newsImage = document.getElementById('newsImage');
    const newsVideo = document.getElementById('newsVideo');
    
    if (currentNews.videoUrl && currentNews.videoUrl !== '') {
        newsVideo.src = currentNews.videoUrl;
        newsVideo.style.display = 'block';
        newsImage.style.display = 'none';
    } else if (currentNews.imageUrl && currentNews.imageUrl !== '') {
        newsImage.src = currentNews.imageUrl;
        newsImage.style.display = 'block';
        newsVideo.style.display = 'none';
    } else {
        newsImage.style.display = 'none';
        newsVideo.style.display = 'none';
    }
    
    // عرض المحتوى
    const contentText = document.getElementById('newsContentText');
    if (currentNews.content && currentNews.content.trim() !== '') {
        contentText.innerHTML = formatContent(currentNews.content);
    } else {
        contentText.innerHTML = '<p style="text-align: center; color: #666;">لا يوجد محتوى لهذا الخبر</p>';
    }
    
    // تحديث عنوان الصفحة
    document.title = `${currentNews.title || 'خبر بدون عنوان'} | هذا اليوم`;
}

// تنسيق المحتوى
function formatContent(content) {
    if (!content || content.trim() === '') {
        return '<p style="text-align: center; color: #666;">لا يوجد محتوى لهذا الخبر</p>';
    }
    
    // تقسيم المحتوى إلى فقرات
    const paragraphs = content.split('\n').filter(p => p.trim() !== '');
    
    if (paragraphs.length === 0) {
        return '<p style="text-align: center; color: #666;">لا يوجد محتوى لهذا الخبر</p>';
    }
    
    let html = '';
    paragraphs.forEach((paragraph, index) => {
        if (index === 0) {
            // الفقرة الأولى تكون بخط عريض
            html += `<p style="text-align: justify; color: #000;"><strong>${paragraph}</strong></p>`;
        } else {
            html += `<p style="text-align: justify;">${paragraph}</p>`;
        }
    });
    
    return html;
}

// تحميل الأخبار المتعلقة
function loadRelatedNews() {
    const relatedNewsContainer = document.getElementById('relatedNews');
    
    if (allNews.length <= 1) {
        relatedNewsContainer.innerHTML = '<div class="col-12 text-center text-muted">لا توجد أخبار متعلقة</div>';
        return;
    }

    // استبعاد الخبر الحالي واختيار 3 أخبار أخرى
    const otherNews = allNews.filter(news => news._id !== currentNews._id).slice(0, 3);
    
    let html = '';
    otherNews.forEach((news, index) => {
        const date = new Date(news.createdAt).toLocaleDateString('ar-EG');
        const imageSrc = news.imageUrl || `imgs/0 (${(index % 6) + 2}).jpg`;
        
        html += `
            <div class="col-md-4">
                <div style="padding:0 0 12px 0;">
                    <img src="${imageSrc}" style="width:280px;height:220px;object-fit:cover;">
                    <div style="font-weight:bold; color:#000; font-size:1.07rem; margin:10px 0 4px 0; padding:0 10px;">
                        <a href="details.html?id=${news._id}" class="text-decoration-none text-dark">
                            ${news.title}
                        </a>
                    </div>
                    <div style="color:#888; font-size:0.97rem; padding:0 10px;">${date}</div>
                </div>
            </div>
        `;
    });
    
    relatedNewsContainer.innerHTML = html;
}

// عرض حالة الخطأ
function showError() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
}

// مشاركة على فيسبوك
function shareOnFacebook() {
    if (currentNews) {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(currentNews.title);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    }
}

// مشاركة على تويتر
function shareOnTwitter() {
    if (currentNews) {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(currentNews.title);
        window.open(`https://twitter.com/intent/tweet?url=${url}&text=${title}`, '_blank');
    }
}

// مشاركة على لينكدإن
function shareOnLinkedIn() {
    if (currentNews) {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(currentNews.title);
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
    }
}

// إعجاب بالخبر
function likeNews() {
    if (currentNews) {
        showSuccess('شكراً لك! تم تسجيل إعجابك بالخبر');
        // هنا يمكن إضافة منطق لحفظ الإعجاب في قاعدة البيانات
    }
}

// عدم إعجاب بالخبر
function dislikeNews() {
    if (currentNews) {
        showSuccess('شكراً لك! تم تسجيل ملاحظتك');
        // هنا يمكن إضافة منطق لحفظ الملاحظة في قاعدة البيانات
    }
}

// عرض رسالة نجاح
function showSuccess(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success alert-dismissible fade show position-fixed';
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
} 