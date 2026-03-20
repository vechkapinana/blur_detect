const { videoQueue, cleanupQueue } = require('../queue/bullQueue');
const { sendVideoToPythonService } = require('../services/pythonServiceVideo');
const fs = require('fs-extra');
const path = require('path');

const maxConcurrency = 1;

videoQueue.process(maxConcurrency, async (job) => {
    const { filePath, jobId } = job.data;

    console.log(`🎥 Обработка видео начата: jobId=${jobId}`);

    const archivePath = await sendVideoToPythonService(filePath, jobId);

    console.log(`📦 Архив с результатами видео получен: ${archivePath}`);

    await cleanupQueue.add({ filePath: archivePath }, { delay: 10 * 60 * 1000 });

    console.log(`🎉 Завершена обработка видео jobId=${jobId}`);
});

