// Этот воркер удаляет обработанные файлы через 10 минут после обработки.
const { cleanupQueue } = require('../queue/bullQueue');
const fs = require('fs');
const path = require('path');

cleanupQueue.process(async (job) => {
    const filePath = job.data.filePath;

    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🧹 Удалён файл: ${filePath}`);
        } else {
            console.warn(`⚠️ Файл для удаления не найден: ${filePath}`);
        }
    } catch (error) {
        console.error(`❌ Ошибка при удалении файла ${filePath}:`, error);
    }

});
