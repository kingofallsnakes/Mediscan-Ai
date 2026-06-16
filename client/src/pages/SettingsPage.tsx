import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';
import { Settings, User, Palette, Shield, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, updateProfile } = useAuthStore();
  const { theme, setTheme } = useUIStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    institution: user?.institution || '',
    specialization: user?.specialization || '',
    bio: user?.bio || ''});

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-primary-400" />
          Profile Information
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Full Name</label>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" id="settings-name" />
          </div>
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Email</label>
            <input value={user?.email || ''} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Role</label>
            <input value={user?.role || ''} disabled className="input-field opacity-50 cursor-not-allowed capitalize" />
          </div>
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Institution</label>
            <input value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="input-field" placeholder="Hospital or University" id="settings-institution" />
          </div>
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Specialization</label>
            <input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="input-field" placeholder="e.g. Radiology, Dermatology" id="settings-specialization" />
          </div>
          <div>
            <label className="text-sm text-[var(--text-secondary)] mb-1.5 block">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field min-h-[100px] resize-y" placeholder="Tell us about yourself..." id="settings-bio" />
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2" id="save-profile">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {/* Appearance */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Palette className="w-4 h-4 text-accent-400" />
          Appearance
        </h3>
        <div className="flex gap-3">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`flex-1 p-4 rounded-xl border transition-all ${
                theme === t ? 'border-primary-500 bg-primary-500/10' : 'border-[var(--border-color)] hover:border-primary-500/30'
              }`}
              id={`theme-${t}`}
            >
              <div className={`w-8 h-8 rounded-full mx-auto mb-2 ${t === 'dark' ? 'bg-surface-900' : 'bg-white border'}`} />
              <p className="text-sm font-medium text-[var(--text-primary)] capitalize">{t} Mode</p>
            </button>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          Security
        </h3>
        <p className="text-sm text-[var(--text-muted)]">
          Password management is handled through Supabase Auth. Use the "Forgot Password" option on the login page to reset your password.
        </p>
      </div>
    </div>
  );
}
