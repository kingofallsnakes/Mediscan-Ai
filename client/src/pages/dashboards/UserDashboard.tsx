import { useAuthStore } from '../../stores/authStore';
import { Upload, Activity, Clock, HeartPulse, ArrowRight, ShieldCheck, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UserDashboard() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Patient Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-8 rounded-3xl bg-gradient-to-r from-primary-500/10 to-transparent border-primary-500/20">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <HeartPulse className="w-6 h-6 text-primary-500 animate-pulse" />
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Hello, {user?.full_name || 'Patient'}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl">
            Welcome to your personal health portal. Upload new medical scans securely or review your past AI-assisted diagnoses.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/upload" className="btn-primary py-3 px-6 shadow-lg shadow-primary-500/20">
            Upload New Scan
          </Link>
        </div>
      </div>

      {/* Patient Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/analyses" className="glass-card p-6 rounded-2xl hover:-translate-y-1 transition-all group border-primary-500/10 hover:border-primary-500/30">
          <div className="w-12 h-12 rounded-full bg-primary-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Activity className="w-6 h-6 text-primary-500" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">My Medical History</h3>
          <p className="text-sm text-[var(--text-muted)]">Review all your past uploaded scans and the AI diagnostic reports.</p>
        </Link>

        <Link to="/ai-assistant" className="glass-card p-6 rounded-2xl hover:-translate-y-1 transition-all group border-accent-500/10 hover:border-accent-500/30">
          <div className="w-12 h-12 rounded-full bg-accent-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6 text-accent-500" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">AI Health Assistant</h3>
          <p className="text-sm text-[var(--text-muted)]">Ask the AI questions about your symptoms or medical reports.</p>
        </Link>

        <div className="glass-card p-6 rounded-2xl border-[var(--border-color)]">
          <div className="w-12 h-12 rounded-full bg-success-500/10 flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6 text-success-500" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Data Privacy</h3>
          <p className="text-sm text-[var(--text-muted)]">Your medical data is completely encrypted and never shared with 3rd parties.</p>
        </div>
      </div>

      {/* Health Timeline */}
      <div className="glass-card rounded-3xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary-500" />
          Health Timeline
        </h2>
        
        <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-[var(--border-color)] rounded-2xl bg-[var(--bg-elevated)]/50">
          <Upload className="w-12 h-12 text-[var(--text-muted)] mb-4" />
          <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No scans uploaded yet</h3>
          <p className="text-sm text-[var(--text-muted)] max-w-sm mb-6">
            When you upload X-rays, MRIs, or CT scans, they will securely appear here in your timeline.
          </p>
          <Link to="/upload" className="text-sm text-primary-500 font-bold hover:text-primary-400 flex items-center gap-1">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
