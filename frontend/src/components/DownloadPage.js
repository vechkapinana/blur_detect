// Запускает таймер (setInterval), который запрашивает статус обработки каждую секунду.
// Когда статус станет completed, таймер останавливается, а кнопка "Скачать" появляется.
// Пользователь может скачать обработанный файл по http://localhost:5000/api/download/:jobId.

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate  } from 'react-router-dom';
import axios from 'axios';

const DownloadPage = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('processing');
    const [downloadUrl, setDownloadUrl] = useState('');
    const [countdown, setCountdown] = useState(600); // 600 секунд = 10 минут

    useEffect(() => {
        // Запрашиваем статус обработки каждую секунду
        const interval = setInterval(async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/status/${jobId}`);
                const status = response.data.status;
                if (status === 'completed') {
                    clearInterval(interval);
                    setStatus('completed');
                    setDownloadUrl(`http://localhost:5000/api/download/${jobId}`);
                } else if (status === 'failed') {
                    clearInterval(interval);
                    setStatus('failed');
                }
            } catch (error) {
                console.error('Ошибка при получении статуса:', error);
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [jobId]);

    // Таймер обратного отсчёта
    useEffect(() => {
        let timer;
        if (status === 'completed' && countdown > 0) {
            timer = setInterval(() => {
                setCountdown(prev => {
                    if (prev === 1) {
                        clearInterval(timer);
                        navigate('/'); // ⬅ Перенаправление по истечению таймера
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [status, countdown, navigate]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleDownload = async () => {
        try {
            const response = await fetch(downloadUrl);
            if (!response.ok) {
                throw new Error('Ошибка при скачивании файла');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${jobId}.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

            // Перенаправление обратно после скачивания
            navigate('/');
        } catch (error) {
            console.error('Ошибка при загрузке файла:', error);
        }
    };

    return (
        <div className='fileUploader'>
            <h2 className='fileUploader_input'>Статус обработки</h2>
            {status === 'processing' ? (
                <p>Обработка файла... ⏳</p>
            ) : (
                // <a href={downloadUrl} download>
                //     <button className='fileUploader_button'>Скачать</button>
                // </a>
                <button className='fileUploader_button' onClick={handleDownload}>
                    Скачать
                </button>
            )}
            {status === 'failed' && (
                <p style={{ color: 'red' }}>
                    Обработка завершилась с ошибкой. Пожалуйста, попробуйте загрузить файл заново.
                </p>
            )}
            <p> Файл будет удалён через: {formatTime(countdown)} </p>
        </div>
    );
};

export default DownloadPage;
