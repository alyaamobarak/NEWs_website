const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
// mongoose.connect('mongodb://127.0.0.1:27017/News', {
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'خطأ في الاتصال بقاعدة البيانات:'));
db.once('open', () => {
  console.log('DB connected sucsussfly...');
});

// إنشاء مجلد uploads إذا لم يكن موجوداً
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

//  Multer لرفع الصور
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('يسمح فقط بملفات الصور والفيديوهات'), false);
    }
  }
});

// schema and model for News
const newsSchema = new mongoose.Schema({
  title: {
    type: String,
    default: '',
    trim: true
  },
  content: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  },
  videoUrl: {
    type: String,
    default: ''
  },
  position: {
    type: String,
    enum: ['main', 'right', 'left'],
    default: 'main'
  },
  category: {
    type: String,
    enum: ['news', 'video', 'trending'],
    default: 'news'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const News = mongoose.model('News', newsSchema);

// Routes

// الحصول على جميع الأخبار
app.get('/api/news', async (req, res) => {
  try {
    const news = await News.find().sort({ createdAt: -1 });
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: 'خطأ في جلب الأخبار' });
  }
});

// الحصول على خبر واحد
app.get('/api/news/:id', async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ error: 'الخبر غير موجود' });
    }
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: 'خطأ في جلب الخبر' });
  }
});

// إضافة خبر جديد
app.post('/api/news', upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, content, position, category } = req.body;
    const imageUrl = req.files.image ? `/uploads/${req.files.image[0].filename}` : '';
    const videoUrl = req.files.video ? `/uploads/${req.files.video[0].filename}` : '';
    
    const news = new News({
      title,
      content,
      imageUrl,
      videoUrl,
      position: position || 'main',
      category: category || 'news'
    });
    
    await news.save();
    res.status(201).json(news);
  } catch (error) {
    res.status(500).json({ error: 'خطأ في إضافة الخبر' });
  }
});

// تحديث خبر
app.put('/api/news/:id', upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, content, position, category } = req.body;
    const updateData = { title, content, position, category };
    
    if (req.files.image) {
      updateData.imageUrl = `/uploads/${req.files.image[0].filename}`;
    }
    
    if (req.files.video) {
      updateData.videoUrl = `/uploads/${req.files.video[0].filename}`;
    }
    
    const news = await News.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!news) {
      return res.status(404).json({ error: 'الخبر غير موجود' });
    }
    
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: 'خطأ في تحديث الخبر' });
  }
});

// حذف خبر
app.delete('/api/news/:id', async (req, res) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);
    if (!news) {
      return res.status(404).json({ error: 'الخبر غير موجود' });
    }
    
    // حذف الصورة إذا كانت موجودة
    if (news.imageUrl && news.imageUrl !== '') {
      const imagePath = path.join(__dirname, 'public', news.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    res.json({ message: 'تم حذف الخبر بنجاح' });
  } catch (error) {
    res.status(500).json({ error: 'خطأ في حذف الخبر' });
  }
});

// Serve static files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(` server is running on ${PORT}`);
}); 