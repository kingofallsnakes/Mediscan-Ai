"""
MediScan AI - ML Service Tests
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app


client = TestClient(app)


class TestHealthCheck:
    def test_health_endpoint(self):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "pytorch_version" in data
        assert "cuda_available" in data

    def test_health_returns_device_info(self):
        response = client.get("/health")
        data = response.json()
        assert data["device"] in ["cpu", "cuda"]


class TestModelEndpoints:
    def test_list_models(self):
        response = client.get("/predict/models")
        assert response.status_code == 200
        data = response.json()
        assert "tb_screening" in data
        assert "skin_condition" in data
        assert "general_xray" in data

    def test_model_info_tb(self):
        response = client.get("/predict/models/tb_screening")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "ResNet50"
        assert data["num_classes"] == 2

    def test_model_info_skin(self):
        response = client.get("/predict/models/skin_condition")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "EfficientNet-B3"
        assert data["num_classes"] == 7

    def test_model_info_general(self):
        response = client.get("/predict/models/general_xray")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "MobileNetV3"
        assert data["num_classes"] == 14

    def test_model_info_invalid(self):
        response = client.get("/predict/models/invalid_type")
        assert response.status_code == 404


class TestInferenceEndpoints:
    def test_tb_prediction_missing_url(self):
        response = client.post("/predict/predict/tb", json={
            "image_id": "test-id",
        })
        assert response.status_code == 422  # Validation error

    def test_skin_prediction_missing_url(self):
        response = client.post("/predict/predict/skin", json={
            "image_id": "test-id",
        })
        assert response.status_code == 422


class TestPreprocessing:
    def test_get_transforms(self):
        from app.services.preprocessing import get_transforms
        transform = get_transforms(224, is_training=False)
        assert transform is not None

    def test_get_training_transforms(self):
        from app.services.preprocessing import get_transforms
        transform = get_transforms(224, is_training=True)
        assert transform is not None


class TestGradCAM:
    def test_numpy_to_base64(self):
        import numpy as np
        from app.services.gradcam import _numpy_to_base64
        img = np.random.randint(0, 255, (224, 224, 3), dtype=np.uint8)
        result = _numpy_to_base64(img)
        assert isinstance(result, str)
        assert len(result) > 0


class TestModelDefinitions:
    def test_tb_model_creation(self):
        from app.models.medical_models import TBScreeningModel
        model = TBScreeningModel(num_classes=2, pretrained=False)
        assert model is not None

    def test_skin_model_creation(self):
        from app.models.medical_models import SkinConditionModel
        model = SkinConditionModel(num_classes=7, pretrained=False)
        assert model is not None

    def test_general_model_creation(self):
        from app.models.medical_models import GeneralXRayModel
        model = GeneralXRayModel(num_classes=14, pretrained=False)
        assert model is not None

    def test_tb_model_gradcam_layer(self):
        from app.models.medical_models import TBScreeningModel
        model = TBScreeningModel(num_classes=2, pretrained=False)
        layer = model.get_gradcam_target_layer()
        assert layer is not None
