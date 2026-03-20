const express = require('express');
const path = require('path');
const fs = require('fs');
const { imageQueue, videoQueue } = require('../queue/bullQueue');

const router = express.Router();
const processedDir = path.join(__dirname, '../storage/processed');

// Функция для проверки, находится ли файл в очереди
// const isFileProcessing = async (jobId) => {
//     const imageJob = await imageQueue.getJob(jobId);
//     const videoJob = await videoQueue.getJob(jobId);

//     return (imageJob && await imageJob.getState() !== 'completed') ||
//            (videoJob && await videoJob.getState() !== 'completed');
// };

const getJobStatus = async (jobId) => {
    console.log(jobId)
    const imageJob = await imageQueue.getJob(jobId);
    console.log(imageJob)
    const videoJob = await videoQueue.getJob(jobId);

    if (imageJob) return await imageJob.getState();
    if (videoJob) return await videoJob.getState();
    return null;
};

// Эндпоинт для проверки статуса обработки
router.get('/status/:jobId', async (req, res) => {
    try {
        const jobId = req.params.jobId;
        const status = await getJobStatus(jobId);

        if (!status) {
            console.error(`Job ${jobId} not found`);
            return res.status(404).json({ error: 'Задача не найдена' });
        }

        res.json({ status });
    } catch (err) {
        console.error('Ошибка в /status/:jobId:', err);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Получение обработанного файла по jobId
router.get('/download/:jobId', async (req, res) => {
    const jobId = req.params.jobId;
    const filePath = path.join(processedDir, `${jobId}.zip`);

    // Проверяем, обрабатывается ли файл // сарый вариант
    // if (await isFileProcessing(jobId)) {
    //     return res.status(202).json({ message: 'Файл ещё обрабатывается, попробуйте позже' });
    // }

    const status = await getJobStatus(jobId);
    if (status && status !== 'completed') {
        return res.status(202).json({ message: 'Файл ещё обрабатывается' });
    }

    if (status === 'failed') {
        return res.status(500).json({ 
            error: 'Обработка завершилась с ошибкой. Пожалуйста, попробуйте снова.' 
        });
    }

    // Проверяем, существует ли обработанный файл
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Файл не найден или уже удалён' });
    }

    // Отправляем файл на скачивание
    res.download(filePath);
});

module.exports = router;
