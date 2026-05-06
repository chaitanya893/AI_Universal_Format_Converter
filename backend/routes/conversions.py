import os
import shutil
import tempfile
import io
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Form
from fastapi.responses import StreamingResponse
from auth import get_current_user
from database import db, get_fs
from bson import ObjectId
from typing import List
from services.converter import (
    convert_pdf_to_word, convert_word_to_pdf, convert_pdf_to_text, 
    convert_image_format, merge_pdfs, split_pdf, pdf_to_images,
    images_to_pdf, resize_image, compress_image
)
from datetime import datetime, timedelta
from functools import partial
import anyio
from anyio import to_thread

router = APIRouter(prefix="/convert", tags=["conversions"])

def get_ist_now():
    """Returns current Indian Standard Time (UTC+5:30)"""
    return datetime.utcnow() + timedelta(hours=5, minutes=30)

async def store_result(output_path, output_filename, current_user):
    is_temporary = current_user is None
    expires_at = get_ist_now() + timedelta(hours=24) if is_temporary else None
    
    # Debugging info
    user_status = f"User ID: {current_user['id']}" if current_user else "GUEST MODE"
    print(f"\n[DEBUG] Starting persistence for {output_filename}")
    print(f"[DEBUG] {user_status}")

    metadata = {
        "contentType": "application/octet-stream",
        "original_filename": output_filename,
        "is_temporary": is_temporary
    }
    if expires_at:
        metadata["expires_at"] = expires_at
        
    try:
        # Read file synchronously then upload asynchronously
        with open(output_path, "rb") as f:
            file_data = f.read()
        
        # GridFS Upload with proper motor open_upload_stream
        grid_in = get_fs().open_upload_stream(
            output_filename,
            metadata=metadata
        )
        await grid_in.write(file_data)
        await grid_in.close()
        file_id = grid_in._id
        
        print(f"[DEBUG] GridFS upload successful. File ID: {file_id}")
                
        if current_user:
            history_record = {
                "user_id": current_user["id"],
                "conversion_type": output_filename.split('.')[-1].upper(),
                "file_id": str(file_id),
                "original_filename": output_filename,
                "created_at": get_ist_now()
            }
            inserted = await db["history"].insert_one(history_record)
            print(f"[DEBUG] History collection record saved. Record ID: {inserted.inserted_id}")
        else:
            print(f"[DEBUG] Guest mode: Skipping history collection record.")
            
        return str(file_id), output_filename
    except Exception as e:
        print(f"[ERROR] Database persistence failed: {str(e)}")
        # Raise HTTPException so the user sees it instead of silent failure
        raise HTTPException(status_code=500, detail=f"Database error during saving: {str(e)}")

def validate_extension(filename: str, valid_extensions: list):
    ext = os.path.splitext(filename)[1].lower()
    if ext not in valid_extensions:
        raise HTTPException(status_code=400, detail=f"Invalid file type. Allowed: {', '.join(valid_extensions)}")

@router.post("/pdf-to-word")
async def pdf_to_word(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".pdf"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = os.path.splitext(file.filename)[0] + ".docx"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        try:
            await to_thread.run_sync(partial(convert_pdf_to_word, input_path, output_path))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
            
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/word-to-pdf")
async def word_to_pdf(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".doc", ".docx"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = os.path.splitext(file.filename)[0] + ".pdf"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        try:
            await to_thread.run_sync(partial(convert_word_to_pdf, input_path, output_path))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
            
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/png-to-jpeg")
async def png_to_jpeg_route(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".png"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = os.path.splitext(file.filename)[0] + ".jpeg"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        try:
            await to_thread.run_sync(partial(convert_image_format, input_path, output_path, "JPEG"))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
            
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/pdf-merge")
async def pdf_merge(files: List[UploadFile] = File(...), current_user: dict = Depends(get_current_user)):
    temp_dir = tempfile.mkdtemp()
    try:
        paths = []
        for i, file in enumerate(files):
            validate_extension(file.filename, [".pdf"])
            path = os.path.join(temp_dir, f"input_{i}.pdf")
            with open(path, "wb") as f:
                shutil.copyfileobj(file.file, f)
            paths.append(path)
        
        output_filename = "merged_result.pdf"
        output_path = os.path.join(temp_dir, output_filename)
        try:
            await to_thread.run_sync(partial(merge_pdfs, paths, output_path))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
            
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/pdf-split")
async def pdf_split(file: UploadFile = File(...), page_range: str = Form(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".pdf"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = f"split_{file.filename}"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        try:
            await to_thread.run_sync(partial(split_pdf, input_path, output_path, page_range))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
            
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/pdf-to-images")
async def pdf_to_images_route(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".pdf"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        
        # Call service which returns (absolute_path, filename)
        output_path, output_filename = await to_thread.run_sync(partial(pdf_to_images, input_path, temp_dir))
        
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/image-resize")
async def image_resize_route(file: UploadFile = File(...), width: int = Form(...), height: int = Form(...), current_user: dict = Depends(get_current_user)):
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = f"resized_{file.filename}"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        await to_thread.run_sync(partial(resize_image, input_path, output_path, width, height))
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/image-compress")
async def image_compress_route(file: UploadFile = File(...), quality: int = Form(...), current_user: dict = Depends(get_current_user)):
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = f"compressed_{os.path.splitext(file.filename)[0]}.jpg"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        await to_thread.run_sync(partial(compress_image, input_path, output_path, quality))
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/jpeg-to-png")
async def jpeg_to_png_route(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    validate_extension(file.filename, [".jpg", ".jpeg"])
    temp_dir = tempfile.mkdtemp()
    try:
        input_path = os.path.join(temp_dir, file.filename)
        output_filename = os.path.splitext(file.filename)[0] + ".png"
        output_path = os.path.join(temp_dir, output_filename)
        with open(input_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        await to_thread.run_sync(partial(convert_image_format, input_path, output_path, "PNG"))
        file_id, fname = await store_result(output_path, output_filename, current_user)
        return {"status": "success", "data": {"file_id": file_id, "filename": fname}}
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.get("/download/{file_id}")
async def download_converted_file(file_id: str):
    try:
        grid_out = await get_fs().open_download_stream(ObjectId(file_id))
        
        async def file_stream():
            while chunk := await grid_out.readchunk():
                yield chunk
                
        headers = {
            "Content-Disposition": f'attachment; filename="{grid_out.filename}"'
        }
        return StreamingResponse(file_stream(), media_type="application/octet-stream", headers=headers)
    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
