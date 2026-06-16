import { useAuthStore } from '../../stores/authStore';
import { Users, AlertCircle, FileSearch, TrendingUp, Bell, Clock, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DoctorDashboard() {
  const { user } = useAuthStore();

  const clinicalStats = [
    { label: 'Patients in Queue', value: '12', icon: Users, alert: false },
    { label: 'Critical Scans Flagged', value: '3', icon: AlertCircle, alert: true },
    { label: 'Pending Reviews', value: '8', icon: Clock, alert: false },
    { label: 'Analyses Today', value: '24', icon: Activity, alert: false },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Clinical Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            Clinical Overview
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 font-medium">
            Dr. {user?.full_name || 'Doctor'} • Diagnostic Radiology Dept.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2 text-sm border-primary-500/30 text-primary-400">
            <Bell className="w-4 h-4" /> Duty Alerts
          </button>
          <Link to="/analyses" className="btn-primary flex items-center gap-2 text-sm shadow-lg shadow-primary-500/20">
            <FileSearch className="w-4 h-4" /> Open Worklist
          </Link>
        </div>
      </div>

      {/* High Density Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {clinicalStats.map((stat, i) => (
          <div key={stat.label} className={`glass-card p-5 rounded-2xl border-l-4 ${stat.alert ? 'border-l-danger-500 bg-danger-500/5' : 'border-l-primary-500'} animate-slide-up`} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex justify-between items-start mb-2">
              <stat.icon className={`w-5 h-5 ${stat.alert ? 'text-danger-500 animate-pulse' : 'text-primary-500'}`} />
            </div>
            <div className="text-3xl font-bold text-[var(--text-primary)] mb-1">{stat.value}</div>
            <div className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Queue (2/3 width) */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              Patient Queue
            </h2>
            <Link to="/patients" className="text-sm text-primary-500 hover:text-primary-400 font-bold">View All</Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-xs text-[var(--text-muted)] uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Patient ID</th>
                  <th className="pb-3 font-semibold">Scan Type</th>
                  <th className="pb-3 font-semibold">AI Triage Priority</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {[1, 2, 3].map((_, i) => (
                  <tr key={i} className="border-b border-[var(--border-color)]/50 hover:bg-[var(--bg-elevated)] transition-colors group">
                    <td className="py-4 font-mono text-[var(--text-primary)]">PT-{1000 + i}</td>
                    <td className="py-4 text-[var(--text-secondary)]">Chest X-Ray</td>
                    <td className="py-4">
                      {i === 0 ? (
                        <span className="px-2 py-1 rounded bg-danger-500/20 text-danger-400 text-xs font-bold border border-danger-500/30">HIGH</span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-success-500/20 text-success-500 text-xs font-bold border border-success-500/30">NORMAL</span>
                      )}
                    </td>
                    <td className="py-4 text-[var(--text-muted)]">Pending Review</td>
                    <td className="py-4">
                      <button className="text-primary-500 hover:text-primary-400 font-medium text-xs bg-primary-500/10 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">Review</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Diagnostic Confidence (1/3 width) */}
        <div className="glass-card rounded-3xl p-6 bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-elevated)]">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-500" />
            AI Diagnostic Confidence
          </h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[var(--text-secondary)]">Pneumonia Detection</span>
                <span className="text-success-500 font-bold">98.2%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div className="h-full bg-success-500 rounded-full w-[98%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[var(--text-secondary)]">Fracture Detection (MRI)</span>
                <span className="text-primary-500 font-bold">94.5%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full w-[94%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[var(--text-secondary)]">Tumor Malignancy</span>
                <span className="text-warning-500 font-bold">89.1%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div className="h-full bg-warning-500 rounded-full w-[89%]"></div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 p-4 rounded-xl bg-primary-500/10 border border-primary-500/20">
            <p className="text-xs text-primary-400 leading-relaxed">
              <strong>System Note:</strong> The MediScan-Vision v2.0 model has been updated today. Model confidence thresholds for soft-tissue anomalies have improved by 2.4%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
