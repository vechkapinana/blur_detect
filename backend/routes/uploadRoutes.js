const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { imageQueue, videoQueue } = require('../queue/bullQueue');

const router = express.Router();

// Папка для временного хранения загруженных файлов
const uploadDir = path.join(__dirname, '../storage/uploads/');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const processedDir = path.join(__dirname, '../storage/processed/');
if (!fs.existsSync(processedDir)) fs.mkdirSync(processedDir, { recursive: true });


// Настройка Multer для сохранения файлов с уникальными именами
// Функция cb (callback) используется в multer.diskStorage для асинхронного управления загрузкой файлов.
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const fileId = uuidv4() + path.extname(file.originalname);
        cb(null, fileId);
    }
});
const upload = multer({ storage });

// Обработчик загрузки файлов
router.post('/upload', upload.array('files'), async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'Файлы не загружены' });
    }

    const jobId = uuidv4(); // Один общий jobId для всей группы файлов
    const fileType = req.files[0].mimetype.split('/')[0];

    // Проверяем, что загружены только изображения или только видео
    const allSameType = req.files.every(file => file.mimetype.split('/')[0] === fileType);
    if (!allSameType) {
        return res.status(400).json({ error: 'Загружены файлы разных типов (изображения и видео)' });
    }

    let jobData;

    if (fileType === 'image') {
        // Создаём папку для изображений с jobId
        const jobFolder = path.join(uploadDir, jobId);
        if (!fs.existsSync(jobFolder)) fs.mkdirSync(jobFolder, { recursive: true });

        // Перемещаем все изображения в эту папку
        req.files.forEach(file => {
            const newPath = path.join(jobFolder, file.filename);
            fs.renameSync(file.path, newPath);
        });

        jobData = { jobId, folderPath: jobFolder };
        await imageQueue.add(jobData, { jobId }); // Отправляем в очередь папку с изображениями
        console.log('Добавлена задача в очередь:', jobId );
    
    } else if (fileType === 'video') {
        // Уникальное имя файла для видео
        const videoFile = req.files[0];
        const videoPath = path.join(uploadDir, `${jobId}${path.extname(videoFile.originalname)}`);
        fs.renameSync(videoFile.path, videoPath);

        jobData = { jobId, filePath: videoPath };
        await videoQueue.add(jobData, { jobId }); // Отправляем в очередь видео
    } else {
        return res.status(400).json({ error: 'Неподдерживаемый тип файла' });
    }


    // const tasks = req.files.map(async (file) => {
    //     const jobData = { jobId, filePath: path.join(uploadDir, file.filename) };

    //     if (fileType === 'image') {
    //         return imageQueue.add(jobData);
    //     } else if (fileType === 'video') {
    //         return videoQueue.add(jobData);
    //     } else {
    //         return Promise.reject(new Error('Неподдерживаемый формат файла'));
    //     }
    // });

    // await Promise.all(tasks); // гарантирует, что все файлы будут отправлены в очередь перед ответом пользователю

    res.status(200).json({ message: 'Файлы загружены и добавлены в очередь', jobId });
});

module.exports = router;
