"""
MediScan AI - FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.api.inference import router as inference_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="MediScan AI - ML Service",
    description="AI-powered medical image analysis service with explainable AI capabilities",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(inference_router, prefix="/predict", tags=["Inference"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    import torch
    return {
        "status": "healthy",
        "service": "MediScan AI ML Service",
        "pytorch_version": torch.__version__,
        "cuda_available": torch.cuda.is_available(),
        "device": "cuda" if torch.cuda.is_available() else "cpu",
    }


@app.on_event("startup")
async def startup_event():
    """Pre-load models on startup"""
    logger.info("=" * 50)
    logger.info("🏥 MediScan AI ML Service Starting...")
    logger.info("=" * 50)

    # Pre-load models in background (optional, can be lazy-loaded)
    try:
        from app.models.medical_models import load_model
        for model_type in ['tb_screening', 'skin_condition', 'general_xray']:
            try:
                load_model(model_type)
                logger.info(f"✅ Loaded model: {model_type}")
            except Exception as e:
                logger.warning(f"⚠️ Could not pre-load {model_type}: {e}")
    except Exception as e:
        logger.warning(f"Model pre-loading skipped: {e}")

    logger.info("🚀 ML Service ready!")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
