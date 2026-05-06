from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from auth import get_current_user
from database import db, get_fs
from bson import ObjectId

router = APIRouter(prefix="/history", tags=["history"])

@router.get("/me")
async def get_my_history(current_user: dict = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    cursor = db["history"].find({"user_id": current_user["id"]}).sort("created_at", -1)
    history = await cursor.to_list(length=100)
    
    print(f"[DEBUG] Fetched {len(history)} history records for User: {current_user['email']}")
    
    for item in history:
        item["id"] = str(item["_id"])
        del item["_id"]
        
    return history

@router.get("/all")
async def get_all_history(current_user: dict = Depends(get_current_user)):
    if not current_user or current_user.get("role") != "Admin":
        raise HTTPException(status_code=403, detail="Forbidden. Admin access required.")
        
    cursor = db["history"].find().sort("created_at", -1)
    history = await cursor.to_list(length=500)
    
    for item in history:
        item["id"] = str(item["_id"])
        del item["_id"]
        
    return history

@router.get("/download/{file_id}")
async def download_file(file_id: str, current_user: dict = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    # Security Check: Ensure the file belongs to this user or user is Admin
    if current_user.get("role") != "Admin":
        history_record = await db["history"].find_one({
            "file_id": file_id,
            "user_id": current_user["id"]
        })
        if not history_record:
            raise HTTPException(status_code=403, detail="Forbidden: You do not have permission to download this file.")
        
    try:
        grid_out = await get_fs().open_download_stream(ObjectId(file_id))
        
        async def file_stream():
            while chunk := await grid_out.readchunk():
                yield chunk
                
        headers = {
            "Content-Disposition": f'attachment; filename="{grid_out.filename}"'
        }
        return StreamingResponse(file_stream(), media_type="application/octet-stream", headers=headers)
        
    except Exception as e:
        raise HTTPException(status_code=404, detail="File not found")
