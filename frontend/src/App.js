import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import FileUploader from './components/FileUploader';
import DownloadPage from './components/DownloadPage';
import './App.css';
import "bootstrap/dist/css/bootstrap.min.css";

const App = () => {
    return (
        <Router>
        <div>
            <h1 className='head'>Анализ изображений и видео</h1>
            <Routes>
                    <Route path="/" element={<FileUploader />} />
                    <Route path="/download/:jobId" element={<DownloadPage />} />
            </Routes>
        </div>
        </Router>
    );
};

export default App;
