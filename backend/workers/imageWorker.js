// Этот воркер:
// Берет задания из imageQueue
// Обрабатывает изображения
// Добавляет файл в cleanupQueue, чтобы удалить его через 10 минут

const { imageQueue, cleanupQueue } = require('../queue/bullQueue');
const path = require('path');
const fs = require('fs-extra');
const { sendFolderToPythonService } = require('../services/pythonServiceImage');

const maxConcurrency = 3; // Одновременно обрабатываем 5 файлов

imageQueue.process(maxConcurrency, async (job) => {
    // console.log('Началась обработка задачи:', job.id, job.data.filePath);
    const { folderPath, jobId } = job.data;

    console.log(`🚀 Начата обработка jobId=${jobId}`);

    const archivePath = await sendFolderToPythonService(folderPath, jobId);

    console.log(`📦 Архив получен и сохранён: ${archivePath}`);

    await cleanupQueue.add({ filePath: archivePath }, { delay: 10 * 60 * 1000 });

    console.log(`Задача обработки изображений завершена: ${jobId}`);
});
