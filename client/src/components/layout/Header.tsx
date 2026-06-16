import { useState } from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import ThemeToggle from './ThemeToggle';
import { 
  Bell, Search, LogOut, Menu, User, X,
  LayoutDashboard, Upload, FileSearch, FileText, 
  Users, Bot, FlaskConical, Shield, Settings 
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['doctor', 'researcher', 'student', 'admin'] },
  { path: '/upload', label: 'Upload', icon: Upload, roles: ['doctor', 'researcher', 'student', 'admin'] },
  { path: '/analyses', label: 'Analyses', icon: FileSearch, roles: ['doctor', 'researcher', 'student', 'admin'] },
  { path: '/reports', label: 'Reports', icon: FileText, roles: ['doctor', 'researcher', 'admin'] },
  { path: '/patients', label: 'Patients', icon: Users, roles: ['doctor', 'admin'] },
  { path: '/ai-assistant', label: 'AI Chat', icon: Bot, roles: ['doctor', 'researcher', 'student', 'admin'] },
  { path: '/research', label: 'Research', icon: FlaskConical, roles: ['doctor', 'researcher', 'student', 'admin'] },
  { path: '/admin', label: 'Admin', icon: Shield, roles: ['admin'] },
  { path: '/settings', label: 'Settings', icon: Settings, roles: ['doctor', 'researcher', 'student', 'admin'] },
];

export default function Header() {
  const { user, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const userRole = user?.role || 'student';
  const filteredNav = navItems.filter((item) => item.roles.includes(userRole));

  const roleLabels: Record<string, string> = {
    doctor: '🩺 Doctor',
    researcher: '🔬 Researcher',
    student: '📚 Student',
    admin: '🛡️ Admin',
  };

  const pageTitle = navItems.find((item) => location.pathname.startsWith(item.path))?.label || 'Dashboard';

  return (
    <header className="sticky top-6 z-40 flex items-center justify-between mx-6 md:mx-10 lg:mr-10 mb-8 p-3 px-6 glass-card shadow-lg animate-slide-in-up rounded-2xl">
      {/* Left: Dynamic Page Title (For Clinical Aesthetic) */}
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight hidden sm:block">
          {pageTitle}
        </h2>
        
        {/* Search */}
        <div className="hidden lg:flex items-center gap-2 bg-[var(--bg-elevated)] rounded-xl px-4 py-2 min-w-[280px] border border-[var(--border-color)] focus-within:border-primary-500/30 transition-colors">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search records..."
            className="bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none w-full"
          />
          <kbd className="hidden lg:inline-flex items-center justify-center text-[10px] text-[var(--text-muted)] bg-[var(--bg-card)] px-1.5 py-0.5 rounded border border-[var(--border-color)] font-mono font-medium">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        <ThemeToggle />
        
        <button className="relative p-2.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border-color)] transition-colors border border-[var(--border-color)] shadow-sm">
          <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-accent-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(20,184,166,0.8)]" />
        </button>

        {/* User Menu */}
        <div className="relative hidden sm:block">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border-color)] transition-colors border border-[var(--border-color)] shadow-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-md">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate max-w-[120px]">
                {user?.full_name || 'User'}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-bold">
                {roleLabels[user?.role || 'student']}
              </p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-3 w-64 glass-card p-2 animate-fade-in shadow-2xl border border-[var(--border-color)]">
              <div className="px-3 py-3 border-b border-[var(--border-color)] mb-2 bg-[var(--bg-elevated)] rounded-lg">
                <p className="text-sm font-bold text-[var(--text-primary)]">{user?.email}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1 font-medium">
                  {user?.institution || 'Medical Institution'}
                </p>
              </div>
              <button
                onClick={() => {
                  logout();
                  setShowUserMenu(false);
                }}
                className="flex items-center justify-center gap-2 w-full px-3 py-2.5 text-sm text-danger-400 hover:bg-danger-400/10 rounded-lg transition-colors font-bold"
              >
                <LogOut className="w-4 h-4" />
                Secure Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] hover:bg-[var(--border-color)] transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 text-[var(--text-secondary)]" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="lg:hidden flex flex-col p-4 border border-[var(--border-color)] glass-card absolute top-20 right-0 w-[calc(100vw-3rem)] animate-slide-in-up shadow-2xl overflow-y-auto z-50 rounded-2xl">
          <div className="mb-4 pb-4 border-b border-[var(--border-color)] px-4">
            <p className="font-bold text-[var(--text-primary)]">{user?.full_name}</p>
            <p className="text-xs text-[var(--text-muted)]">{user?.email}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {filteredNav.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl text-sm font-bold bg-[var(--bg-elevated)] hover:bg-primary-500/20 text-[var(--text-secondary)] hover:text-primary-400 transition-all border border-transparent hover:border-primary-500/30"
              >
                <item.icon className="w-6 h-6 mb-1" />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
            <button
              onClick={() => logout()}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-bold text-danger-400 bg-danger-400/10 hover:bg-danger-400/20 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
