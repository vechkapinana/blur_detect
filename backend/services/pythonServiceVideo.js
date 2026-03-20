const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function sendVideoToPythonService(filePath, jobId) {
    try {
        const response = await axios.post('http://localhost:5002/process-video', {
            filePath,
            jobId,
        }); 
        // {
        //     responseType: 'stream',
        // });

        // const outputFolder = path.join(__dirname, '../storage/processed', jobId);
        // await fs.promises.mkdir(outputFolder, { recursive: true });

        // const outputPath = path.join(outputFolder, `${jobId}.zip`);
        // const writer = fs.createWriteStream(outputPath);

        // response.data.pipe(writer);

        // return new Promise((resolve, reject) => {
        //     writer.on('finish', () => resolve(outputPath));
        //     writer.on('error', reject);
        // });
        const archivePath = response.data.archivePath;
        return archivePath;
    } catch (error) {
        console.error('Ошибка при вызове Python видео-сервиса:', error.message);
        throw error;
    }
}

module.exports = { sendVideoToPythonService };
