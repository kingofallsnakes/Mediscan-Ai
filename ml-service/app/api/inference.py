"""
MediScan AI - FastAPI Inference Endpoints
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import httpx
import logging

from app.services.inference import run_inference, get_model_info

logger = logging.getLogger(__name__)
router = APIRouter()


class PredictionRequest(BaseModel):
    image_url: str
    image_id: str
    image_type: Optional[str] = None


class PredictionResponse(BaseModel):
    predictions: list
    confidence_score: float
    predicted_class: str
    heatmap: str
    attention_map: str
    regions_of_interest: list
    model_used: str
    model_version: str
    processing_time_ms: float
    device: str


async def _fetch_image(url: str) -> bytes:
    """Fetch image from URL (Supabase signed URL)"""
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to fetch image from URL")
        return response.content


@router.post("/predict/tb", response_model=PredictionResponse)
async def predict_tb(request: PredictionRequest):
    """
    TB Screening - Analyze chest X-ray for tuberculosis indicators.
    Uses ResNet50 fine-tuned on TB datasets.
    """
    try:
        image_bytes = await _fetch_image(request.image_url)
        result = await run_inference(image_bytes, model_type="tb_screening")
        return result
    except Exception as e:
        logger.error(f"TB prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/predict/skin", response_model=PredictionResponse)
async def predict_skin(request: PredictionRequest):
    """
    Skin Condition Screening - Analyze skin lesion images.
    Uses EfficientNet-B3 fine-tuned on HAM10000/Fitzpatrick17k.
    """
    try:
        image_bytes = await _fetch_image(request.image_url)
        result = await run_inference(image_bytes, model_type="skin_condition")
        return result
    except Exception as e:
        logger.error(f"Skin prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/predict/general", response_model=PredictionResponse)
async def predict_general(request: PredictionRequest):
    """
    General X-Ray Analysis - Multi-label chest X-ray classification.
    Uses MobileNetV3 fine-tuned on NIH Chest X-Ray dataset.
    """
    try:
        image_bytes = await _fetch_image(request.image_url)
        result = await run_inference(image_bytes, model_type="general_xray")
        return result
    except Exception as e:
        logger.error(f"General prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/models/{model_type}")
async def model_info(model_type: str):
    """Get information about a specific model"""
    info = get_model_info(model_type)
    if not info:
        raise HTTPException(status_code=404, detail=f"Model type '{model_type}' not found")
    return info


@router.get("/models")
async def list_models():
    """List all available models"""
    from app.config import MODELS
    return {
        model_type: {
            'name': config['name'],
            'num_classes': config['num_classes'],
            'classes': config['classes'],
        }
        for model_type, config in MODELS.items()
    }
