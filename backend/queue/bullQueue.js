const Bull = require('bull');
const { createBullBoard } = require('bull-board');
const { BullAdapter } = require('bull-board/bullAdapter');

// Подключение к Redis
const redisConfig = { redis: { host: '127.0.0.1', port: 6379 } };

// Создаем очереди
const imageQueue = new Bull('imageQueue', redisConfig);
imageQueue.on('ready', () => console.log('imageQueue подключена к Redis!'));
imageQueue.on('failed', (job, err) => console.log(`Задача с id ${job.id} не выполнена:`, err));
const videoQueue = new Bull('videoQueue', redisConfig);

// Удаление обработанных файлов через 10 минут
const cleanupQueue = new Bull('cleanupQueue', redisConfig);

// Инициализируем Bull Board
const { router } = createBullBoard([
    new BullAdapter(imageQueue),
    new BullAdapter(videoQueue),
    new BullAdapter(cleanupQueue),
]);

module.exports = { imageQueue, videoQueue, cleanupQueue, bullBoardRouter: router  };
