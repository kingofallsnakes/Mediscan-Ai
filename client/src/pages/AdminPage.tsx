import { useState, useEffect } from 'react';
import { Shield, Users, Activity, HardDrive, Loader2, UserCheck, UserX } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import type { AdminAnalytics, Profile } from '../types';

export default function AdminPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'users' | 'logs'>('overview');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users?limit=100'),
      ]);
      if (analyticsRes.data.success) setAnalytics(analyticsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data || []);
    } catch { /* admin might not have access */ }
    finally { setLoading(false); }
  };

  const updateRole = async (userId: string, role: string) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      toast.success('Role updated');
      fetchData();
    } catch { toast.error('Failed to update role'); }
  };

  const toggleStatus = async (userId: string, isActive: boolean) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { isActive: !isActive });
      toast.success(isActive ? 'User deactivated' : 'User activated');
      fetchData();
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
          <Shield className="w-6 h-6" />
          Admin Panel
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Platform management and analytics</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-color)] pb-2">
        {(['overview', 'users', 'logs'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t ? 'bg-primary-500/20 text-primary-400' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Images', value: analytics.totalImages, icon: HardDrive, color: 'text-primary-400' },
              { label: 'Total Analyses', value: analytics.totalAnalyses, icon: Activity, color: 'text-accent-400' },
              { label: 'Total Reports', value: analytics.totalReports, icon: Shield, color: 'text-emerald-400' },
              { label: 'Total Users', value: Object.values(analytics.usersByRole || {}).reduce((a, b) => a + b, 0), icon: Users, color: 'text-amber-400' },
            ].map((stat, i) => (
              <div key={stat.label} className="glass-card p-6 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                <p className="text-2xl font-bold text-[var(--text-primary)]">{stat.value}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Users by Role */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-[var(--text-primary)] mb-4">Users by Role</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analytics.usersByRole || {}).map(([role, count]) => (
                <div key={role} className="p-4 rounded-xl bg-[var(--bg-elevated)] text-center">
                  <p className="text-lg font-bold text-[var(--text-primary)]">{count as number}</p>
                  <p className="text-xs text-[var(--text-muted)] capitalize">{role}s</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-[var(--text-primary)] mb-4">Recent Activity</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(analytics.recentActivity || []).map((log: any) => (
                <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors text-sm">
                  <Activity className="w-4 h-4 text-primary-400 flex-shrink-0" />
                  <div className="flex-1">
                    <span className="text-[var(--text-secondary)]">{log.profiles?.full_name || log.profiles?.email || 'User'}</span>
                    <span className="text-[var(--text-muted)]"> {log.action}</span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))}
              {(!analytics.recentActivity || analytics.recentActivity.length === 0) && (
                <p className="text-sm text-[var(--text-muted)] text-center py-8">No activity yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-card p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)]">
                <th className="text-left py-3 px-4 text-[var(--text-muted)]">User</th>
                <th className="text-left py-3 px-4 text-[var(--text-muted)]">Role</th>
                <th className="text-left py-3 px-4 text-[var(--text-muted)]">Status</th>
                <th className="text-left py-3 px-4 text-[var(--text-muted)]">Joined</th>
                <th className="text-left py-3 px-4 text-[var(--text-muted)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-elevated)] transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[var(--text-primary)]">{u.full_name || 'Unnamed'}</p>
                    <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateRole(u.id, e.target.value)}
                      className="input-field text-xs py-1 px-2 w-auto"
                    >
                      <option value="doctor">Doctor</option>
                      <option value="researcher">Researcher</option>
                      <option value="student">Student</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-lg ${u.is_active ? 'bg-success-400/10 text-success-400' : 'bg-danger-400/10 text-danger-400'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleStatus(u.id, u.is_active)}
                      className={`p-1.5 rounded-lg transition-colors ${u.is_active ? 'hover:bg-danger-400/10 text-danger-400' : 'hover:bg-success-400/10 text-success-400'}`}
                      title={u.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {u.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'logs' && (
        <div className="glass-card p-6">
          <p className="text-sm text-[var(--text-muted)] text-center py-8">
            Activity logs are shown in the Overview tab. Full log search coming soon.
          </p>
        </div>
      )}
    </div>
  );
}
