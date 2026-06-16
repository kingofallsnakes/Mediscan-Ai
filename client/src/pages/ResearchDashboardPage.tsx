import { useAuthStore } from '../stores/authStore';
import { Network, Database, Cpu, Activity, BarChart2, Layers } from 'lucide-react';

export default function ResearchDashboardPage() {
  const { user } = useAuthStore();

  const metrics = [
    { label: 'Active Datasets', value: '14.2TB', icon: Database, color: 'text-primary-400' },
    { label: 'Model Accuracy', value: '98.9%', icon: Activity, color: 'text-accent-400' },
    { label: 'Inference Time', value: '42ms', icon: Cpu, color: 'text-success-500' },
    { label: 'Training Epochs', value: '1,204', icon: Network, color: 'text-warning-500' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* High-Tech Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-card p-6 rounded-3xl bg-gradient-to-r from-primary-500/5 to-accent-500/5 border-[var(--border-color)]">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Cpu className="w-6 h-6 text-primary-500 animate-pulse" />
            <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">
              Research Core
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] font-mono">
            SYS_ADMIN: {user?.email} | <span className="text-primary-500">NODE: ACTIVE</span>
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
            <Database className="w-4 h-4" /> Mount Dataset
          </button>
          <button className="btn-primary flex items-center gap-2 font-mono text-xs uppercase tracking-wider shadow-[0_0_15px_var(--glow-color)]">
            <Network className="w-4 h-4" /> Train Model
          </button>
        </div>
      </div>

      {/* Cyber Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((stat, i) => (
          <div key={stat.label} className="glass-card p-6 rounded-2xl relative overflow-hidden group border-primary-500/20 hover:border-primary-500/50" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <stat.icon className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <stat.icon className={`w-6 h-6 mb-4 ${stat.color}`} />
              <div className="text-3xl font-black text-[var(--text-primary)] font-mono tracking-tighter mb-1">{stat.value}</div>
              <div className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-widest">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dataset Distribution */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2 uppercase tracking-wide">
              <BarChart2 className="w-5 h-5 text-primary-500" />
              Dataset Anomaly Distribution
            </h2>
          </div>
          
          <div className="space-y-6">
            {/* Mock Chart Bars */}
            {[
              { label: 'Pneumonia (Viral)', percentage: 85, color: 'bg-primary-500' },
              { label: 'COVID-19 Indicators', percentage: 65, color: 'bg-accent-500' },
              { label: 'Tuberculosis', percentage: 32, color: 'bg-success-500' },
              { label: 'Fracture / Trauma', percentage: 94, color: 'bg-warning-500' }
            ].map((item, i) => (
              <div key={i} className="relative">
                <div className="flex justify-between text-xs font-mono font-bold mb-2">
                  <span className="text-[var(--text-secondary)]">{item.label}</span>
                  <span className="text-[var(--text-primary)]">{item.percentage}%</span>
                </div>
                <div className="h-3 rounded-full bg-[var(--bg-primary)] overflow-hidden shadow-inner border border-[var(--border-color)]">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percentage}%` }}>
                    <div className="w-full h-full bg-[linear-gradient(45deg,rgba(255,255,255,0.15)25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)50%,rgba(255,255,255,0.15)75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[scan-line_2s_linear_infinite]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model Pipeline */}
        <div className="glass-card rounded-3xl p-6 border-[var(--border-color)] relative overflow-hidden">
          <div className="absolute inset-0 scan-effect pointer-events-none opacity-20" />
          
          <h2 className="text-lg font-black text-[var(--text-primary)] mb-6 flex items-center gap-2 uppercase tracking-wide">
            <Layers className="w-5 h-5 text-accent-500" />
            Pipeline Status
          </h2>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/30 flex items-center gap-4">
              <div className="w-3 h-3 rounded-full bg-primary-500 animate-pulse shadow-[0_0_10px_var(--glow-color)]" />
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">Data Preprocessing</p>
                <p className="text-xs text-[var(--text-muted)] font-mono mt-1">Status: Running (Batch 42)</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-success-500/10 border border-success-500/30 flex items-center gap-4">
              <div className="w-3 h-3 rounded-full bg-success-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">Feature Extraction</p>
                <p className="text-xs text-[var(--text-muted)] font-mono mt-1">Status: Completed</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center gap-4 opacity-50">
              <div className="w-3 h-3 rounded-full bg-[var(--text-muted)]" />
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">Model Inference</p>
                <p className="text-xs text-[var(--text-muted)] font-mono mt-1">Status: Queued</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
