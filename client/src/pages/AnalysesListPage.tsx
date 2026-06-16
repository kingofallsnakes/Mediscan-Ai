import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileSearch, Loader2, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../lib/axios';
import type { MedicalImage } from '../types';

const statusIcons: Record<string, typeof CheckCircle> = {
  completed: CheckCircle,
  processing: Clock,
  pending: AlertCircle,
  failed: XCircle};

const statusColors: Record<string, string> = {
  completed: 'text-success-400',
  processing: 'text-primary-400',
  pending: 'text-warning-400',
  failed: 'text-danger-400'};

export default function AnalysesListPage() {
  const [images, setImages] = useState<MedicalImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const res = await api.get('/images?limit=50');
      if (res.data.success) setImages(res.data.data || []);
    } catch {
      // Silent fail for empty state
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? images : images.filter((i) => i.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Analysis Results</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">View all your medical image analyses</p>
        </div>
        <Link to="/upload" className="btn-primary text-sm" id="upload-new">+ Upload New</Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'completed', 'processing', 'pending', 'failed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f ? 'bg-primary-500/20 text-primary-400' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <FileSearch className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No analyses yet</h3>
          <p className="text-sm text-[var(--text-muted)] mb-4">Upload a medical image to get started</p>
          <Link to="/upload" className="btn-primary text-sm inline-block">Upload Image</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((image, i) => {
            const StatusIcon = statusIcons[image.status] || AlertCircle;
            const analysis = image.image_analysis?.[0];
            return (
              <Link
                key={image.id}
                to={analysis ? `/analyses/${analysis.id}` : '#'}
                className="glass-card p-4 group animate-fade-in"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-lg bg-primary-500/10 text-primary-400 font-medium uppercase">
                      {image.image_type}
                    </span>
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${statusColors[image.status]}`}>
                    <StatusIcon className="w-3 h-3" />
                    {image.status}
                  </div>
                </div>
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{image.file_name}</p>
                <div className="flex items-center justify-between mt-3 text-xs text-[var(--text-muted)]">
                  <span>{(image.file_size / 1024 / 1024).toFixed(2)} MB</span>
                  <span>{new Date(image.created_at).toLocaleDateString()}</span>
                </div>
                {analysis && (
                  <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Confidence</span>
                      <span className="font-mono text-primary-400">{(analysis.confidence_score * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-[var(--bg-elevated)] rounded-full h-1.5 mt-1">
                      <div className="h-1.5 rounded-full bg-primary-500" style={{ width: `${analysis.confidence_score * 100}%` }} />
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
