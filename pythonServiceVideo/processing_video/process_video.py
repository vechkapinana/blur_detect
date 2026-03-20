import os
import cv2
import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt
import pandas as pd
import zipfile
import shutil

# Путь к модели
MODEL_PATH = "./model/bokeh_blurry_classifier_video.h5"
model = tf.keras.models.load_model(MODEL_PATH, compile=False)

# Пути
# UPLOAD_DIR = "backend/storage/uploads"
# PROCESSED_DIR = "backend/storage/processed"
# os.makedirs(UPLOAD_DIR, exist_ok=True)
# os.makedirs(PROCESSED_DIR, exist_ok=True)

def process_video_file(filePath, jobId, output_folder):
    # Папка с результатами
    result_dir = os.path.join(output_folder, jobId)
    os.makedirs(result_dir, exist_ok=True)

    # Результаты
    blur_results = []
    frame_times = []

    cap = cv2.VideoCapture(filePath)
    # fps_input = cap.get(cv2.CAP_PROP_FPS)
    process_fps = 24
    # frame_interval = int(fps_input // process_fps) if fps_input else 1
    # total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    frame_index = 0
    second_index = 0
    second_blur_values = []

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        # Обрабатываем каждый кадр
        resized = cv2.resize(frame, (300, 300), interpolation=cv2.INTER_LANCZOS4)
        input_tensor = np.expand_dims(resized, axis=0).astype(np.float32)
        prediction = model.predict(input_tensor)[0][0]

        second_blur_values.append(prediction * 100)

        # Каждые 25 кадров (примерно секунда) — усредняем
        if len(second_blur_values) == process_fps:
            average_blur = float(np.mean(second_blur_values))
            blur_results.append(average_blur)
            frame_times.append(second_index)
            second_index += 1
            second_blur_values = []

        frame_index += 1

    cap.release()

    # CSV
    df = pd.DataFrame({
        "second": frame_times,
        "average_blur": blur_results
    })

    explanation = [
        "# Оценка размытия по секундам (среднее из 20 кадров в секунду).",
        "# 100 — сильное размытие, 0 — чётко."
    ]
    csv_path = os.path.join(result_dir, "blur_results.csv")
    with open(csv_path, "w", encoding="utf-8-sig") as f:
        for line in explanation:
            f.write(line + "\n")
        df.to_csv(f, index=False)

    # График
    graph_path = os.path.join(result_dir, "blur_plot.png")
    plt.figure(figsize=(12, 5))
    plt.plot(frame_times, blur_results, marker='o')
    plt.xlabel("Секунда видео")
    plt.ylabel("Среднее размытие (0 — чётко, 100 — размыто)")
    plt.title("Оценка степени размытия по времени")
    plt.grid(True)
    plt.savefig(graph_path)
    plt.close()

    # Архив
    zip_path = os.path.join(output_folder, f"{jobId}.zip")
    with zipfile.ZipFile(zip_path, "w") as zipf:
        zipf.write(csv_path, arcname="blur_results.csv")
        zipf.write(graph_path, arcname="blur_plot.png")

    shutil.rmtree(result_dir)
    # shutil.rmtree(filePath)
    return zip_path
