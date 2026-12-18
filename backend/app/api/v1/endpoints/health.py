from datetime import datetime

from fastapi import APIRouter

router = APIRouter()


@router.get("")
def health_check():
    return {
        "status": "healthy",
        "service": "GaviTasks Enterprise Backend",
        "timestamp": datetime.now().isoformat(),
        "version": "2.4.0",
    }
