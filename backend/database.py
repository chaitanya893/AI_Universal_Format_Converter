import motor.motor_asyncio
from motor.motor_asyncio import AsyncIOMotorGridFSBucket
from config import settings

client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_URL)
db = client[settings.MONGO_DB]
_fs = None

def get_db():
    return db

def get_fs():
    global _fs
    if _fs is None:
        _fs = AsyncIOMotorGridFSBucket(db)
    return _fs
