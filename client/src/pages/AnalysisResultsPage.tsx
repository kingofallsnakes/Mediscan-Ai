import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Eye, Download, Bot, ArrowLeft, Loader2, BarChart3, Layers, Target, Clock, Cpu } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import type { ImageAnalysis } from '../types';

export default function AnalysisResultsPage() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.6);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [aiExplanation, setAiExplanation] = useState('');
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  useEffect(() => {
    if (id) fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      const res = await api.get(`/analysis/${id}`);
      if (res.data.success) setAnalysis(res.data.data);
    } catch {
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const requestExplanation = async () => {
    if (!analysis) return;
    setLoadingExplanation(true);
    try {
      const res = await api.post('/ai/explain', { analysisId: analysis.id });
      if (res.data.success) setAiExplanation(res.data.data.explanation);
    } catch {
      toast.error('Failed to get AI explanation');
    } finally {
      setLoadingExplanation(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--text-muted)]">Analysis not found</p>
        <Link to="/analyses" className="text-primary-400 text-sm mt-2 inline-block">← Back to analyses</Link>
      </div>
    );
  }

  const topPrediction = analysis.predictions?.[0];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/analyses" className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-muted)]" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Analysis Results</h1>
            <p className="text-sm text-[var(--text-muted)]">{analysis.analysis_type.replace('_', ' ').toUpperCase()} • {analysis.model_used}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={requestExplanation} disabled={loadingExplanation} className="btn-secondary flex items-center gap-2 text-sm" id="explain-btn">
            {loadingExplanation ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
            AI Explain
          </button>
          <Link to={`/reports/new?analysisId=${analysis.id}`} className="btn-primary flex items-center gap-2 text-sm" id="create-report-btn">
            <Download className="w-4 h-4" />
            Create Report
          </Link>
        </div>
      </div>

      {/* Image + Heatmap Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary-400" />
              {showHeatmap ? 'Grad-CAM Heatmap' : 'Original Image'}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  showHeatmap ? 'bg-primary-500/20 text-primary-400' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
                id="toggle-heatmap"
              >
                <Eye className="w-3 h-3 inline mr-1" />
                Heatmap
              </button>
            </div>
          </div>

          <div className="relative bg-[var(--bg-elevated)] rounded-xl overflow-hidden scan-effect">
            {analysis.imageUrl && (
              <img src={analysis.imageUrl} alt="Medical image" className="w-full h-auto" />
            )}
            {showHeatmap && analysis.heatmap_data && (
              <img
                src={`data:image/png;base64,${analysis.heatmap_data}`}
                alt="Grad-CAM heatmap"
                className="absolute inset-0 w-full h-full object-cover"
                style={{ opacity: heatmapOpacity }}
              />
            )}
          </div>

          {analysis.heatmap_data && (
            <div className="mt-4">
              <label className="text-xs text-[var(--text-muted)] mb-1 block">Heatmap Opacity: {Math.round(heatmapOpacity * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={heatmapOpacity}
                onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                className="w-full accent-primary-500"
                id="heatmap-slider"
              />
            </div>
          )}
        </div>

        {/* Predictions */}
        <div className="space-y-4">
          {/* Top Prediction */}
          <div className="glass-card p-6 animate-pulse-glow">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-primary-400" />
              <h3 className="font-semibold text-[var(--text-primary)]">Top Prediction</h3>
            </div>
            {topPrediction && (
              <div>
                <p className="text-2xl font-bold gradient-text">{topPrediction.class}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[var(--text-secondary)]">Confidence</span>
                    <span className="font-mono text-primary-400">{(topPrediction.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-[var(--bg-elevated)] rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-1000"
                      style={{ width: `${topPrediction.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* All Predictions */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-accent-400" />
              All Predictions
            </h3>
            <div className="space-y-3">
              {analysis.predictions?.map((pred, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-[var(--text-muted)] w-6">#{pred.rank}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[var(--text-secondary)]">{pred.class}</span>
                      <span className="font-mono text-[var(--text-muted)]">{(pred.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-[var(--bg-elevated)] rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-700 ${
                          i === 0 ? 'bg-primary-500' : 'bg-surface-700'
                        }`}
                        style={{ width: `${pred.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Metadata */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              Analysis Details
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[var(--text-muted)]">Model</span>
                <p className="font-medium text-[var(--text-primary)]">{analysis.model_used}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Version</span>
                <p className="font-medium text-[var(--text-primary)]">v{analysis.model_version}</p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Processing Time</span>
                <p className="font-medium text-[var(--text-primary)] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {analysis.processing_time_ms?.toFixed(0)}ms
                </p>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Analyzed</span>
                <p className="font-medium text-[var(--text-primary)]">
                  {new Date(analysis.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Explanation */}
      {aiExplanation && (
        <div className="glass-card p-6 animate-slide-in-up">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary-400" />
            AI Explanation
          </h3>
          <div 
            className="ai-html-content text-[var(--text-secondary)]" 
            dangerouslySetInnerHTML={{ __html: aiExplanation.replace(/```html\n?|\n?```/g, '').replace(/\*/g, '') }} 
          />
        </div>
      )}

      {/* Disclaimer */}
      <div className="glass-card p-4 border-warning-500/20 bg-warning-500/5">
        <p className="text-xs text-warning-400/80 text-center">
          ⚠️ This tool does not replace professional medical diagnosis. For educational, research, and clinical support purposes only.
        </p>
      </div>
    </div>
  );
}
