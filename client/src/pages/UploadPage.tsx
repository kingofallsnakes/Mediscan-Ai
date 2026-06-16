import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, FileImage, Loader2, CheckCircle, AlertCircle, Scan } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import type { ImageType } from '../types';

const imageTypes: { value: ImageType; label: string; icon: string; desc: string }[] = [
  { value: 'xray', label: 'X-Ray', icon: '🫁', desc: 'Chest, bone, dental X-rays' },
  { value: 'skin', label: 'Skin', icon: '🔬', desc: 'Dermoscopy, skin lesions' },
  { value: 'ct', label: 'CT Scan', icon: '🧠', desc: 'Cross-sectional images' },
  { value: 'mri', label: 'MRI', icon: '💿', desc: 'Soft tissue imaging' },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<ImageType>('xray');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback((f: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(f.type)) {
      toast.error('Please upload a PNG or JPG image');
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      toast.error('File size must be under 50MB');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleUploadAndAnalyze = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('imageType', selectedType);

      const uploadRes = await api.post('/images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (uploadRes.data.success) {
        toast.success('Image uploaded successfully!');
        setIsUploading(false);
        setIsAnalyzing(true);

        // Trigger analysis
        try {
          const analysisRes = await api.post('/analysis/run', {
            imageId: uploadRes.data.data.id,
          });

          if (analysisRes.data.success) {
            toast.success('Analysis complete!');
            navigate(`/analyses/${analysisRes.data.data.id}`);
          }
        } catch {
          toast.error('Analysis failed. You can retry from the Analyses page.');
          navigate('/analyses');
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          <span className="gradient-text">Upload Medical Image</span>
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Upload an image for AI-powered analysis and anomaly detection
        </p>
      </div>

      {/* Image Type Selection */}
      <div>
        <label className="text-sm font-medium text-[var(--text-secondary)] mb-3 block">Select Image Type</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {imageTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`p-4 rounded-xl border text-center transition-all ${
                selectedType === type.value
                  ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/10'
                  : 'border-[var(--border-color)] hover:border-primary-500/30 bg-[var(--bg-card)]'
              }`}
              id={`type-${type.value}`}
            >
              <div className="text-3xl mb-2">{type.icon}</div>
              <div className="text-sm font-medium text-[var(--text-primary)]">{type.label}</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{type.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Upload Zone */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
          dragActive
            ? 'border-primary-500 bg-primary-500/10'
            : file
            ? 'border-success-400/30 bg-success-400/5'
            : 'border-[var(--border-color)] hover:border-primary-500/30'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        id="upload-zone"
      >
        {preview ? (
          <div className="space-y-4">
            <div className="relative inline-block">
              <img src={preview} alt="Preview" className="max-h-64 rounded-xl shadow-lg mx-auto" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute -top-2 -right-2 p-1 bg-danger-500 rounded-full text-white hover:bg-danger-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-success-400">
              <CheckCircle className="w-4 h-4" />
              {file?.name} ({(file!.size / 1024 / 1024).toFixed(2)} MB)
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--bg-elevated)] flex items-center justify-center">
              <FileImage className="w-8 h-8 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-[var(--text-primary)] font-medium">Drag and drop your image here</p>
              <p className="text-sm text-[var(--text-muted)] mt-1">or click to browse • PNG, JPG, JPEG • Max 50MB</p>
            </div>
            <label className="btn-secondary inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Choose File
              <input
                type="file"
                accept=".png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                id="file-input"
              />
            </label>
          </div>
        )}
      </div>

      {/* Upload Button */}
      {file && (
        <div className="flex justify-center animate-slide-in-up">
          <button
            onClick={handleUploadAndAnalyze}
            disabled={isUploading || isAnalyzing}
            className="btn-primary px-8 py-3 flex items-center gap-3 text-base disabled:opacity-50"
            id="analyze-btn"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Uploading...
              </>
            ) : isAnalyzing ? (
              <>
                <Scan className="w-5 h-5 animate-pulse" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Scan className="w-5 h-5" />
                Upload & Analyze
              </>
            )}
          </button>
        </div>
      )}

      {/* Disclaimer */}
      <div className="glass-card p-4 border-warning-500/20 bg-warning-500/5">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-warning-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-warning-400/80">
            This tool does not replace professional medical diagnosis. AI analysis results are for educational, research, and clinical support purposes only. Always consult a qualified healthcare professional.
          </p>
        </div>
      </div>
    </div>
  );
}
