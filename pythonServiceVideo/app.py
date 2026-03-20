from fastapi import FastAPI
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os
from processing_video.process_video import process_video_file

app = FastAPI()

class VideoProcessRequest(BaseModel):
    filePath: str
    jobId: str

@app.post("/process-video")
def process_video(request: VideoProcessRequest):
    archive_path = process_video_file(
        filePath=request.filePath,
        jobId=request.jobId,
        output_folder="../backend/storage/processed"
    )
    return {"archivePath": archive_path}
    # return FileResponse(archive_path, media_type="application/zip", filename=f"{request.jobId}.zip")
