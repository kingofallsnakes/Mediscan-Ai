import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Activity, Mail, Lock, Eye, EyeOff, Loader2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import type { UserRole } from '../types';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['doctor', 'researcher', 'student', 'admin'] as const),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

const roles: { value: UserRole; label: string; icon: string; desc: string }[] = [
  { value: 'doctor', label: 'Doctor', icon: '🩺', desc: 'Full access to diagnostics' },
  { value: 'researcher', label: 'Researcher', icon: '🔬', desc: 'Research & model analytics' },
  { value: 'student', label: 'Student', icon: '📚', desc: 'Educational access' },
];

export default function RegisterPage() {
  const { signup } = useAuthStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await signup(data.email, data.password, data.fullName, data.role);
      toast.success('Account created! Check your email for verification.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-primary-500/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-accent-500/8 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center animate-pulse-glow">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold gradient-text">Create Account</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Join MediScan AI</p>
        </div>

        <div className="glass-card p-8">


          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-2 block">I am a...</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setValue('role', role.value)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      selectedRole === role.value
                        ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                        : 'border-[var(--border-color)] hover:border-primary-500/30 text-[var(--text-secondary)]'
                    }`}
                    id={`role-${role.value}`}
                  >
                    <div className="text-xl mb-1">{role.icon}</div>
                    <div className="text-xs font-medium">{role.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-1.5 block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('fullName')} type="text" className="input-field pl-10" placeholder="Dr. Jane Smith" id="register-name" />
              </div>
              {errors.fullName && <p className="text-xs text-danger-400 mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('email')} type="email" className="input-field pl-10" placeholder="jane@hospital.com" id="register-email" />
              </div>
              {errors.email && <p className="text-xs text-danger-400 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('password')} type={showPassword ? 'text' : 'password'} className="input-field pl-10 pr-10" placeholder="••••••••" id="register-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-danger-400 mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('confirmPassword')} type="password" className="input-field pl-10" placeholder="••••••••" id="register-confirm" />
              </div>
              {errors.confirmPassword && <p className="text-xs text-danger-400 mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50" id="register-submit">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-muted)] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium" id="login-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
