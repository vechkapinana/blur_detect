// Клиент для общения с Python микросервисом
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function sendFolderToPythonService(folderPath, jobId) {
    // //  Читает список файлов в папке folderPath
    // const files = fs.readdirSync(folderPath);
    // // Создаёт форму FormData и Добавляет :
    // const form = new FormData();
    // files.forEach(file => {
    //     const filePath = path.join(folderPath, file);
    //     form.append('files', fs.createReadStream(filePath));
    // });
    // form.append('jobId', jobId);
    // Отправляет POST-запрос на Python-сервер
    try {
        const response = await axios.post('http://localhost:5001/process-image', {
            folderPath,
            jobId,
        }); 
        // {
        //     responseType: 'stream',
        // });
        // Сохраняет ZIP-архив из FastAPI в ../storage/processed/${jobId}.zip
        // const outputFolder = path.join(__dirname, '../storage/processed', jobId);
        // await fs.promises.mkdir(outputFolder, { recursive: true });

        // const outputPath = path.join(outputFolder, `${jobId}.zip`);
        // // const outputPath = path.join(__dirname, '../storage/processed', `${jobId}.zip`);
        // const writer = fs.createWriteStream(outputPath);

        // response.data.pipe(writer);
        // // await fs.promises.writeFile(outputPath, response.data);

        // return new Promise((resolve, reject) => {
        //     writer.on('finish', () => resolve(outputPath));
        //     writer.on('error', reject);
        // });
        const archivePath = response.data.archivePath;
        return archivePath;
    } catch (error) {
        console.error('Ошибка при вызове Python сервиса:', error.message);
        throw error;
    }
}

module.exports = { sendFolderToPythonService };
