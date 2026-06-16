import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  LayoutDashboard,
  Upload,
  FileSearch,
  FileText,
  Bot,
  FlaskConical,
  Settings,
  Shield,
  Users,
  Activity,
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

export default function FloatingNav() {
  const { user } = useAuthStore();
  const location = useLocation();
  const userRole = user?.role || 'student';

  const filteredNav = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <nav className="fixed left-6 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-4 p-3 rounded-full glass-card border-[var(--border-color)] shadow-2xl backdrop-blur-xl animate-slide-in-left hidden lg:flex">
      {/* Logo */}
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-2">
        <Activity className="w-6 h-6 text-white" />
      </div>

      <div className="w-8 h-px bg-[var(--border-color)] mb-2" />

      {/* Nav Items */}
      <div className="flex flex-col gap-3">
        {filteredNav.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 group ${
                isActive
                  ? 'bg-primary-500/15 text-primary-400 shadow-inner'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              <item.icon
                className={`w-5 h-5 transition-transform duration-300 ${
                  isActive ? 'scale-110 text-primary-400' : 'group-hover:scale-110'
                }`}
              />
              
              {/* Tooltip */}
              <div className="absolute left-16 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-medium border border-[var(--border-color)] opacity-0 -translate-x-4 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 whitespace-nowrap shadow-xl">
                {item.label}
              </div>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
