// متغيرات عامة
let currentNewsId = null;
const API_BASE_URL = 'http://localhost:3000/api';

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', function() {
    loadNews();
    setupEventListeners();
});

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // نموذج إضافة خبر جديد
    document.getElementById('addNewsForm').addEventListener('submit', handleAddNews);
    
    // نموذج تعديل خبر
    document.getElementById('editNewsForm').addEventListener('submit', handleEditNews);
    
    // تأكيد الحذف
    document.getElementById('confirmDelete').addEventListener('click', handleDeleteNews);
}

// تحميل الأخبار
async function loadNews() {
    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        const news = await response.json();
        displayNews(news);
    } catch (error) {
        showAlert('خطأ في تحميل الأخبار', 'danger');
    }
}

// عرض الأخبار في الجدول
function displayNews(news) {
    const tableBody = document.getElementById('newsTableBody');
    tableBody.innerHTML = '';

    if (news.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    لا توجد أخبار متاحة
                </td>
            </tr>
        `;
        return;
    }

    news.forEach((item, index) => {
        const row = document.createElement('tr');
        const date = new Date(item.createdAt).toLocaleDateString('ar-EG');
        
        // تحديد مكان الخبر
        const positionText = {
            'main': 'الوسط',
            'right': 'اليمين',
            'left': 'اليسار'
        }[item.position] || 'غير محدد';
        
        // تحديد نوع المحتوى
        const categoryText = {
            'news': 'خبر',
            'video': 'فيديو',
            'trending': 'متداول'
        }[item.category] || 'غير محدد';
        
        // عرض الصورة أو الفيديو
        let mediaHtml = '<span class="text-muted">لا يوجد</span>';
        if (item.imageUrl) {
            mediaHtml = `<img src="${item.imageUrl}" alt="صورة الخبر" class="news-image">`;
        } else if (item.videoUrl) {
            mediaHtml = `<video src="${item.videoUrl}" class="news-image" controls></video>`;
        }
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${mediaHtml}</td>
            <td>
                <div class="fw-bold">${item.title || 'خبر بدون عنوان'}</div>
                <small class="text-muted">${item.content ? item.content.substring(0, 100) + '...' : 'لا يوجد محتوى'}</small>
            </td>
            <td><span class="badge" style="background-color: #fec107; color: #000;">${positionText}</span></td>
            <td><span class="badge bg-secondary">${categoryText}</span></td>
            <td>${date}</td>
            <td>
            <button class="btn btn-sm btn-outline-warning me-1" onclick="editNews('${item._id}')">
                 <i class="bi bi-pencil"></i> تعديل
              </button>

                <button class="btn btn-sm btn-outline-danger" onclick="deleteNews('${item._id}', '${item.title}')">
                    <i class="bi bi-trash"></i> حذف
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// إضافة خبر جديد
async function handleAddNews(e) {
    e.preventDefault();
    
    const formData = new FormData();
    const title = document.getElementById('newsTitle').value || '';
    const content = document.getElementById('newsContent').value || '';
    
    formData.append('title', title);
    formData.append('content', content);
    formData.append('position', document.getElementById('newsPosition').value);
    formData.append('category', document.getElementById('newsCategory').value);
    
    const imageFile = document.getElementById('newsImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    const videoFile = document.getElementById('newsVideo').files[0];
    if (videoFile) {
        formData.append('video', videoFile);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/news`, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            showAlert('تم إضافة الخبر بنجاح', 'success');
            document.getElementById('addNewsForm').reset();
            bootstrap.Modal.getInstance(document.getElementById('addNewsModal')).hide();
            loadNews();
        } else {
            const error = await response.json();
            showAlert(error.error || 'خطأ في إضافة الخبر', 'danger');
        }
    } catch (error) {
        showAlert('خطأ في الاتصال بالخادم', 'danger');
    }
}

// تحميل خبر للتعديل
async function editNews(newsId) {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${newsId}`);
        const news = await response.json();
        
        document.getElementById('editNewsId').value = news._id;
        document.getElementById('editNewsTitle').value = news.title;
        document.getElementById('editNewsContent').value = news.content;
        document.getElementById('editNewsPosition').value = news.position || 'main';
        document.getElementById('editNewsCategory').value = news.category || 'news';
        
        currentNewsId = newsId;
        
        const editModal = new bootstrap.Modal(document.getElementById('editNewsModal'));
        editModal.show();
    } catch (error) {
        showAlert('خطأ في تحميل بيانات الخبر', 'danger');
    }
}

// تعديل خبر
async function handleEditNews(e) {
    e.preventDefault();
    
    const formData = new FormData();
    const title = document.getElementById('editNewsTitle').value || '';
    const content = document.getElementById('editNewsContent').value || '';
    
    formData.append('title', title);
    formData.append('content', content);
    formData.append('position', document.getElementById('editNewsPosition').value);
    formData.append('category', document.getElementById('editNewsCategory').value);
    
    const imageFile = document.getElementById('editNewsImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    const videoFile = document.getElementById('editNewsVideo').files[0];
    if (videoFile) {
        formData.append('video', videoFile);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/news/${currentNewsId}`, {
            method: 'PUT',
            body: formData
        });

        if (response.ok) {
            showAlert('تم تحديث الخبر بنجاح', 'success');
            bootstrap.Modal.getInstance(document.getElementById('editNewsModal')).hide();
            loadNews();
        } else {
            const error = await response.json();
            showAlert(error.error || 'خطأ في تحديث الخبر', 'danger');
        }
    } catch (error) {
        showAlert('خطأ في الاتصال بالخادم', 'danger');
    }
}

// حذف خبر
function deleteNews(newsId, title) {
    currentNewsId = newsId;
    document.getElementById('deleteNewsTitle').textContent = title;
    
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteNewsModal'));
    deleteModal.show();
}

// تأكيد الحذف
async function handleDeleteNews() {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${currentNewsId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('تم حذف الخبر بنجاح', 'success');
            bootstrap.Modal.getInstance(document.getElementById('deleteNewsModal')).hide();
            loadNews();
        } else {
            const error = await response.json();
            showAlert(error.error || 'خطأ في حذف الخبر', 'danger');
        }
    } catch (error) {
        showAlert('خطأ في الاتصال بالخادم', 'danger');
    }
}

// عرض رسائل التنبيه
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    const alertId = 'alert-' + Date.now();
    
    const alertHtml = `
        <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    alertContainer.innerHTML = alertHtml;
    
    // إزالة التنبيه تلقائياً بعد 5 ثواني
    setTimeout(() => {
        const alert = document.getElementById(alertId);
        if (alert) {
            alert.remove();
        }
    }, 5000);
} 