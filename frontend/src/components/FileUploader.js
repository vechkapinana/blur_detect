import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const FileUploader = () => {
    const [files, setFiles] = useState([]); //хранит массив файлов, выбранных пользователем
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(""); // Хранит текст ошибки
    const navigate = useNavigate(); // Для перехода между страницами

    // Обработчик изменения файлов
    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const videoFiles = selectedFiles.filter(file => file.type.startsWith('video/'));
        const imageFiles = selectedFiles.filter(file => file.type.startsWith('image/'));
        
        if (videoFiles.length > 0 && imageFiles.length > 0) {
            // Если выбрано и видео, и изображения
            setError("Нельзя выбирать одновременно видео и изображения!");
            setFiles([]);
        } else if (videoFiles.length > 1) {
            // Если выбрано больше одного видео
            setError("Вы можете загрузить только одно видео!");
            setFiles([]);
        } else if (videoFiles.length === 1) {
            // Если выбрано одно видео
            setError("");
            setFiles(videoFiles); // Сохраняем только видео
        } else if (imageFiles.length > 0) {
            // Если выбраны только изображения
            setError("");
            setFiles(imageFiles); // Сохраняем только изображения
        } else {
            // Если ничего не выбрано или тип файлов неподходящий
            setError("Пожалуйста, выберите изображения или одно видео!");
            setFiles([]);
        }
    };

    const handleUpload = async () => { //отвечает за загрузку файлов на сервер

        if (files.length === 0) {
            setError("Вы не выбрали файлы для загрузки!");
            return;
        }

        const totalSize = files.reduce((acc, file) => acc + file.size, 0); // Общий размер файлов
        const maxSize = 3 * 1024 * 1024 * 1024; // 3 ГБ

        if (totalSize > maxSize) {
            setError("Общий размер файлов не должен превышать 3 ГБ!");
            return;
        }

        const formData = new FormData(); // специальный объект, который используется для отправки файлов и других данных на сервер через POST-запрос
        files.forEach(file => formData.append('files', file)); //преобразует объект в массив // добавляет каждый файл в форму под ключом files

        try {
            const response = await axios.post('http://localhost:5000/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }, //указывает, что данные отправляются в виде формы
                onUploadProgress: progressEvent => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgress(percentCompleted);
                }, // Расчет прогресса
            });
            const jobId = response.data.jobId; // Получаем jobId от сервера
            localStorage.setItem('jobId', jobId); // Сохраняем в localStorage
            // Перенаправляем пользователя на страницу загрузки
            navigate(`/download/${jobId}`);
            // Когда загрузка завершена (100%), делаем редирект
            // if (progress === 100) {
            //     navigate(`/download/${jobId}`);
            // setFiles([]);
            // setProgress(0);
            // }
        } catch (err) {
            console.error('Ошибка загрузки файлов:', error);
            // setError("Ошибка загрузки, попробуйте снова.");
            alert('Ошибка загрузки файлов.');
        }
    };


    return (
        <div className='fileUploader'>
                <h2 className='fileUploader_h2'>Загрузите несколько изображений или одно видео для обнаружения степени размытия</h2>
                <p>Результатом для изображений будет архив, с папками разделенными по степеням размытия, в начале названия каждого изображения будет стоять степень размытия. Результатом для видео будет файл с временными метками, отсортированных по степеням размытия кадров.</p>
                <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className='fileUploader_input'
                />
                {error && <div className="fileUploader_error">{error}</div>}
                <div>
                <button
                    onClick={handleUpload}
                    className='fileUploader_button'
                    disabled={files.length === 0}
                >
                    Загрузить
                </button>
                </div>
                {progress > 0 && (
                <div style={{ width: '100%', background: '#ddd', margin: '10px 0' }}>
                    <div
                        style={{
                            width: `${progress}%`,
                            background: 'green',
                            height: '10px',
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default FileUploader;
