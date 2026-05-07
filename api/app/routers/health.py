from fastapi import APIRouter

router = APIRouter(tags=["meta"])


@router.get("/health")
async def health():
    return {"status": "ok", "service": "cwlnext-api", "version": "0.1.0"}
