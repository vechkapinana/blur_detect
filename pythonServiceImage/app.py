from fastapi import FastAPI, UploadFile, File, Form
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List
import os
import shutil
from processing_image.process_images import process_images

app = FastAPI()


class ProcessRequest(BaseModel):
    folderPath: str
    jobId: str

@app.post("/process-image")
def process_folder(request: ProcessRequest):
    archive_path = process_images(
        input_folder=request.folderPath,
        jobId=request.jobId,
        output_folder="../backend/storage/processed"
    )

    # return FileResponse(archive_path, media_type='application/zip', filename=f"{request.jobId}.zip")
    return {"archivePath": archive_path}

# UPLOAD_FOLDER = "./temp/uploads/"
# PROCESSED_FOLDER = "./temp/processed/"

# os.makedirs(UPLOAD_FOLDER, exist_ok=True)
# os.makedirs(PROCESSED_FOLDER, exist_ok=True)
# # файлы попадают в UPLOAD_FOLDER только при вызове FastAPI из Node.js

# @app.post("/process-image")
# async def process_files(files: List[UploadFile] = File(...), jobId: str = Form(...)):
#     job_folder = os.path.join(UPLOAD_FOLDER, jobId)
#     os.makedirs(job_folder, exist_ok=True)
# # сохраняет файлы в папку
#     for file in files:
#         file_path = os.path.join(job_folder, file.filename)
#         with open(file_path, "wb") as f:
#             f.write(await file.read())

#     # Обработка папки
#     archive_path = process_images(job_folder, jobId, PROCESSED_FOLDER)

#     return FileResponse(archive_path, media_type='application/zip', filename=f"{jobId}.zip")
