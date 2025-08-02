// متغيرات عامة
let currentPage = 0;
let allNews = [];
const API_BASE_URL = 'http://localhost:3000/api';

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', function() {
    loadNews();
    setupBreakingNews();
    startTimeUpdates();
});

// إعداد الأخبار العاجلة
function setupBreakingNews() {
    const breakingNews = [
        'انفجار يهز وسط بغداد قبل قليل',
        'الحكومة تعلن عن إجراءات جديدة لمواجهة الأزمة',
        'ارتفاع أسعار النفط في الأسواق العالمية',
        'عودة خدمة الإنترنت بعد انقطاع دام ساعات',
        'نتائج الانتخابات البرلمانية ستعلن مساء اليوم'
    ];
    let breakingIndex = 0;
    let blink = true;
    
    function showBreakingNews() {
        document.getElementById('breakingNewsText').textContent = breakingNews[breakingIndex];
        breakingIndex = (breakingIndex + 1) % breakingNews.length;
    }
    
    function blinkBreakingLabel() {
        const label = document.getElementById('breakingLabel');
        if (label) {
            if (blink) {
                label.style.visibility = 'hidden';
            } else {
                label.style.visibility = 'visible';
            }
            blink = !blink;
        }
    }
    
    showBreakingNews();
    setInterval(showBreakingNews, 5000);
    setInterval(blinkBreakingLabel, 2000);
}

// تحميل الأخبار
async function loadNews() {
    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        allNews = await response.json();
        
        displayMainNews();
        displayTrendingNews();
        displayVideos();
    } catch (error) {
        console.error('خطأ في تحميل الأخبار:', error);
        showError('خطأ في تحميل الأخبار');
    }
}

// عرض الأخبار الرئيسية
function displayMainNews() {
    const container = document.getElementById('mainNewsContainer');
    
    // تصفية الأخبار الرئيسية (position = main)
    const mainNews = allNews.filter(news => news.position === 'main');
    
    if (mainNews.length === 0) {
        container.innerHTML = '';
        return;
    }

    const newsToShow = mainNews.slice(currentPage * 10, (currentPage + 1) * 10);
    
    let html = '<ul class="list-unstyled main-news-list">';
    
    newsToShow.forEach((news, index) => {
        const timeAgo = getTimeAgo(news.createdAt);
        const newsId = news._id;
        
        html += `
            <li>
                <span class="main-news-time" data-created="${news.createdAt}">${timeAgo}</span>
                <span class="main-news-share">
                    <i class="bi bi-share-fill" onclick="shareNews('${newsId}')"></i>
                </span>
                <a href="details.html?id=${newsId}" class="news-link">${news.title || 'خبر بدون عنوان'}</a>
            </li>
        `;
    });
    
    html += '</ul>';
    container.innerHTML = html;
}

// عرض الأخبار المتداولة
function displayTrendingNews() {
    const container = document.getElementById('trendingNews');
    
    // تصفية الأخبار المتداولة (position = right أو category = trending)
    const trendingNews = allNews.filter(news => 
        news.position === 'right' || news.category === 'trending'
    ).slice(0, 10);
    
    if (trendingNews.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    trendingNews.forEach((news, index) => {
        const newsId = news._id;
        const imageHtml = news.imageUrl ? 
            `<img src="${news.imageUrl}" alt="خبر" class="rounded ms-2" width="36" height="36">` : 
            `<img src="imgs/0 (${(index % 6) + 2}).jpg" alt="خبر" class="rounded ms-2" width="36" height="36">`;
        
        html += `
            <li class="mb-2">
                ${imageHtml}
                <a href="details.html?id=${newsId}" class="text-decoration-none text-dark">
                    ${news.title || 'خبر بدون عنوان'}
                </a>
            </li>
        `;
    });
    
    container.innerHTML = html;
}

// تحميل المزيد من الأخبار
function loadMoreNews() {
    const maxPages = Math.ceil(allNews.length / 10);
    if (currentPage < maxPages - 1) {
        currentPage++;
        displayMainNews();
    }
}

// تحميل الصفحة التالية
function loadNextPage() {
    loadMoreNews();
}

// حساب الوقت المنقضي
function getTimeAgo(dateString) {
    const now = new Date();
    const newsDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - newsDate) / (1000 * 60));
    
    if (diffInMinutes < 60) {
        return `منذ ${diffInMinutes} دقيقة`;
    } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `منذ ${hours} ساعة`;
    } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `منذ ${days} يوم`;
    }
}

// مشاركة الخبر
function shareNews(newsId) {
    const news = allNews.find(n => n._id === newsId);
    if (news) {
        const shareText = `${news.title}\n\nاقرأ المزيد على: ${window.location.origin}/details.html?id=${newsId}`;
        
        if (navigator.share) {
            navigator.share({
                title: news.title,
                text: news.title,
                url: `${window.location.origin}/details.html?id=${newsId}`
            });
        } else {
            // نسخ إلى الحافظة
            navigator.clipboard.writeText(shareText).then(() => {
                showSuccess('تم نسخ الخبر إلى الحافظة');
            });
        }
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

// عرض الفيديوهات
function displayVideos() {
    const container = document.getElementById('videosContainer');
    
    // تصفية الفيديوهات (position = left أو category = video)
    const videos = allNews.filter(news => 
        news.position === 'left' || news.category === 'video'
    ).slice(0, 5);
    
    if (videos.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    videos.forEach((video, index) => {
        const videoId = video._id;
        
        if (video.videoUrl) {
            // فيديو مرفوع
            html += `
                <div class="mb-3 video-thumb">
                    <video src="${video.videoUrl}" controls style="width: 100%; height: 200px; object-fit: cover;">
                        متصفحك لا يدعم تشغيل الفيديو
                    </video>
                    <div class="video-title">
                        <a href="details.html?id=${videoId}" class="text-decoration-none text-dark">
                            ${video.title || 'فيديو بدون عنوان'}
                        </a>
                    </div>
                </div>
            `;
        } else if (video.imageUrl) {
            // صورة مع رابط للتفاصيل
            html += `
                <div class="mb-3 video-thumb">
                    <img src="${video.imageUrl}" alt="فيديو" style="width: 100%; height: 200px; object-fit: cover;">
                    <div class="video-title">
                        <a href="details.html?id=${videoId}" class="text-decoration-none text-dark">
                            ${video.title || 'فيديو بدون عنوان'}
                        </a>
                    </div>
                </div>
            `;
        } else {
            // صورة افتراضية
            html += `
                <div class="mb-3 video-thumb">
                    <img src="imgs/0 (${(index % 6) + 2}).jpg" alt="فيديو" style="width: 100%; height: 200px; object-fit: cover;">
                    <div class="video-title">
                        <a href="details.html?id=${videoId}" class="text-decoration-none text-dark">
                            ${video.title || 'فيديو بدون عنوان'}
                        </a>
                    </div>
                </div>
            `;
        }
    });
    
    container.innerHTML = html;
}

// تحديث الوقت تلقائياً
function startTimeUpdates() {
    // تحديث كل دقيقة
    setInterval(updateAllTimes, 60000);
}

// تحديث جميع الأوقات في الصفحة
function updateAllTimes() {
    const timeElements = document.querySelectorAll('.main-news-time[data-created]');
    timeElements.forEach(element => {
        const createdAt = element.getAttribute('data-created');
        if (createdAt) {
            element.textContent = getTimeAgo(createdAt);
        }
    });
}

// تحديث الوقت تلقائياً
function startTimeUpdates() {
    // تحديث كل دقيقة
    setInterval(updateAllTimes, 60000);
}

// تحديث جميع الأوقات في الصفحة
function updateAllTimes() {
    const timeElements = document.querySelectorAll('.main-news-time[data-created]');
    timeElements.forEach(element => {
        const createdAt = element.getAttribute('data-created');
        if (createdAt) {
            element.textContent = getTimeAgo(createdAt);
        }
    });
}

// عرض رسالة خطأ
function showError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger alert-dismissible fade show position-fixed';
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
} 