import { Link } from 'react-router-dom';
import { Activity, Shield, Brain, Zap, ArrowRight, Scan, FileText, FlaskConical, Bot, Eye, ChevronRight } from 'lucide-react';

const features = [
  {
    icon: Scan,
    title: 'Medical Image Analysis',
    description: 'Upload X-rays, skin images, CT scans, and MRI images for AI-powered analysis with anomaly detection.',
    gradient: 'from-primary-500 to-cyan-400',
  },
  {
    icon: Brain,
    title: 'AI Clinical Assistant',
    description: 'Ask questions about analysis results, get explanations, and generate patient-friendly summaries.',
    gradient: 'from-accent-500 to-pink-400',
  },
  {
    icon: Eye,
    title: 'Explainable AI (XAI)',
    description: 'Grad-CAM heatmaps, attention maps, and confidence visualizations show why the model reached its prediction.',
    gradient: 'from-emerald-500 to-teal-400',
  },
  {
    icon: FileText,
    title: 'Report Generation',
    description: 'Generate comprehensive diagnostic reports with findings, risk assessments, and export to PDF.',
    gradient: 'from-amber-500 to-orange-400',
  },
  {
    icon: FlaskConical,
    title: 'Research Dashboard',
    description: 'Track model performance with accuracy metrics, confusion matrices, precision, recall, and F1 scores.',
    gradient: 'from-rose-500 to-pink-400',
  },
  {
    icon: Bot,
    title: 'Medical Knowledge Base',
    description: 'AI-powered educational explanations, disease information, and research summaries with safety disclaimers.',
    gradient: 'from-indigo-500 to-blue-400',
  },
];

const stats = [
  { value: '3+', label: 'AI Models' },
  { value: '14+', label: 'Pathology Classes' },
  { value: '99.2%', label: 'Uptime' },
  { value: 'Free', label: 'Open Source' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-hidden">
      {/* ---- Navbar ---- */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center animate-pulse-glow">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">MediScan AI</h1>
              <p className="text-[9px] text-[var(--text-muted)] tracking-[0.2em] -mt-0.5">HEALTHCARE DIAGNOSTICS</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" id="nav-login">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary text-sm flex items-center gap-2" id="nav-register">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ---- Hero ---- */}
      <section className="relative pt-32 pb-20 px-6">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-8 animate-fade-in">
              <Zap className="w-4 h-4 text-primary-400" />
              <span className="text-sm text-[var(--text-secondary)]">AI-Powered Healthcare Diagnostics Platform</span>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
            </div>

            {/* Heading */}
            <h2 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <span className="text-[var(--text-primary)]">Smarter </span>
              <span className="gradient-text">Medical Imaging</span>
              <br />
              <span className="text-[var(--text-primary)]">Analysis with </span>
              <span className="gradient-text">AI</span>
            </h2>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-[var(--text-secondary)] mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Analyze X-rays, skin lesions, CT scans and MRIs with advanced deep learning models.
              Get explainable AI insights, generate reports, and accelerate clinical decisions.
            </p>

            {/* CTAs */}
            <div className="flex items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Link to="/register" className="btn-primary text-base px-8 py-3 flex items-center gap-2" id="hero-cta">
                Start Analyzing <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-8 py-3" id="hero-signin">
                Sign In
              </Link>
            </div>

            {/* Disclaimer */}
            <p className="mt-8 text-xs text-[var(--text-muted)] max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '0.4s' }}>
              ⚠️ This tool does not replace professional medical diagnosis and is intended for educational, research, and clinical support purposes only.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '0.5s' }}>
            {stats.map((stat) => (
              <div key={stat.label} className="glass-card p-6 text-center">
                <div className="text-3xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-sm text-[var(--text-muted)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Features ---- */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">Powerful Features</span>
            </h3>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              Built for healthcare professionals, researchers, and students with privacy-first design.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="glass-card p-8 group animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-lg font-semibold text-[var(--text-primary)] mb-3">{feature.title}</h4>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Supported Image Types ---- */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass-card p-12 text-center">
            <h3 className="text-2xl font-bold mb-8 gradient-text">Supported Medical Image Types</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { type: 'X-Ray', desc: 'Chest, bone, dental', icon: '🫁' },
                { type: 'Skin', desc: 'Dermoscopy, clinical', icon: '🔬' },
                { type: 'CT Scan', desc: 'Cross-sectional imaging', icon: '🧠' },
                { type: 'MRI', desc: 'Soft tissue analysis', icon: '💿' },
              ].map((item) => (
                <div key={item.type} className="p-4">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">{item.type}</h4>
                  <p className="text-xs text-[var(--text-muted)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- CTA ---- */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to <span className="gradient-text">Transform</span> Your Diagnostic Workflow?
          </h3>
          <p className="text-[var(--text-secondary)] mb-10 max-w-2xl mx-auto">
            Join healthcare professionals using AI-powered analysis for better patient outcomes.
          </p>
          <Link to="/register" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-3" id="bottom-cta">
            Get Started — It's Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className="border-t border-[var(--border-color)] py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary-500" />
            <span className="text-sm font-medium gradient-text">MediScan AI</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--text-muted)]" />
            <p className="text-xs text-[var(--text-muted)]">
              For educational, research, and clinical support purposes only.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
