import os
import cv2
import numpy as np
import tensorflow as tf
import shutil
import zipfile


model = tf.keras.models.load_model("./model/bokeh_blurry_classifier_video.h5", compile=False)

def predict_blur(img_path):
    img = cv2.imread(img_path)
    img_resized = cv2.resize(img, (300, 300), interpolation=cv2.INTER_LANCZOS4)
    img_resized = np.expand_dims(img_resized, axis=0).astype(np.float32)
    prediction = model.predict(img_resized)
    return prediction[0][0] * 100

def process_images(input_folder, jobId, output_folder):
    output_job_folder = os.path.join(output_folder, jobId)
    os.makedirs(output_job_folder, exist_ok=True)

    categories = ['0-30', '30-50', '50-70', '70-100']
    for category in categories:
        os.makedirs(os.path.join(output_job_folder, category), exist_ok=True)

    for filename in os.listdir(input_folder):
        filepath = os.path.join(input_folder, filename)
        blur = predict_blur(filepath)

        if blur < 30:
            category = '0-30'
        elif blur < 50:
            category = '30-50'
        elif blur < 70:
            category = '50-70'
        else:
            category = '70-100'

        new_filename = f"{blur:.2f}_{filename}"
        shutil.copy(filepath, os.path.join(output_job_folder, category, new_filename))

    archive_path = os.path.join(output_folder, f"{jobId}.zip")
    with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED) as archive:
        for root, _, files in os.walk(output_job_folder):
            for file in files:
                archive.write(os.path.join(root, file), arcname=os.path.relpath(os.path.join(root, file), output_job_folder))

    shutil.rmtree(input_folder)
    shutil.rmtree(output_job_folder)

    return archive_path
