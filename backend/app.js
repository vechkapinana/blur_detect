const express = require('express');
const uploadRoutes = require('./routes/uploadRoutes');
const downloadRoutes = require('./routes/downloadRoutes');
const { bullBoardRouter } = require('./queue/bullQueue'); // Импорт Bull Board
const imageWorker = require('./workers/imageWorker');
const videoWorker = require('./workers/videoWorker');
const cleanupWorker = require('./workers/cleanupWorker');

const cors = require('cors');

const app = express(); 

app.use(cors());
app.use(express.json());
app.use('/api', uploadRoutes);
app.use('/api', downloadRoutes);
app.use('/admin/queues', bullBoardRouter); // Bull Board для мониторинга
// Как следить за очередями? http://localhostlocalhost:5000/admin/queues
// Сколько задач в очереди
// Какие задачи обрабатываются
// Ошибки обработки

// imageWorker(); // Запуск воркера для изображений


const PORT = 5000;
app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));


// бэк - npm start
// фронтенд - npm start
// python_service -uvicorn app:app --host 0.0.0.0 --port 5001
// uvicorn app:app --host 0.0.0.0 --port 5002

// redis:
// docker run --name crazy_nash -d -p 6379:6379 redis   
// docker run -d -p 6379:6379 redis
// docker ps - Посмотреть работающие контейнеры
// docker exec -it redis-container redis-cli
//  docker logs redis-container --tail 50