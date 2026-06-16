# 🏥 MediScan AI

An AI-Powered Healthcare Diagnostics & Clinical Decision Support Platform. Built with a modern 3-tier architecture:
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS v4, Zustand
- **Backend:** Express.js, TypeScript, Supabase (PostgreSQL, Auth, Storage)
- **ML Service:** FastAPI, PyTorch, Transfer Learning (ResNet, EfficientNet, MobileNet)

## ✨ Core Features
- **Medical Image Analysis:** Automated screening for Tuberculosis (X-Rays), Skin Conditions (Dermoscopy), and general X-Ray classification.
- **Explainable AI (XAI):** Grad-CAM heatmaps with opacity controls, highlighting the Regions of Interest (ROI) driving the model's predictions.
- **AI Clinical Assistant:** Powered by OpenRouter (DeepSeek, Llama 3, Qwen) to answer medical questions and explain analysis results.
- **Diagnostic Reports:** Generate, view, and export comprehensive diagnostic summaries to PDF.
- **Role-Based Access Control:** Distinct roles for Doctors, Researchers, Students, and Admins.
- **Research Dashboard:** Model performance tracking (Accuracy, Precision, Recall, F1) and prediction distributions via Recharts.

---

## 🚀 Quick Start (Development)

### Prerequisites
- Node.js (v20+)
- Python (v3.11+)
- Docker & Docker Compose
- Supabase Account
- OpenRouter API Key

### 1. Environment Variables
Copy `.env.example` to `.env` in the root directory and fill in your keys:
```bash
cp .env.example .env
```

### 2. Database Setup
Execute the SQL migrations found in `supabase/migrations/` in your Supabase project's SQL Editor:
1. `001_create_tables.sql`
2. `002_rls_policies.sql`
3. `003_indexes.sql`

### 3. Run the Services

**Option A: Using Docker Compose**
```bash
docker-compose up --build
```

**Option B: Manual Start**
1. **Frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
2. **Backend:**
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. **ML Service:**
   ```bash
   cd ml-service
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```

---

## 🏗️ Production Deployment

A production-ready orchestration uses Nginx as a reverse proxy, serving the compiled static React build and proxying API requests.

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

---

## ⚠️ Medical Disclaimer
This tool does not replace professional medical diagnosis and is intended for educational, research, and clinical support purposes only. Always consult a qualified healthcare professional.
