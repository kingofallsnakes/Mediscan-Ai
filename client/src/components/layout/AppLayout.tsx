import { Outlet } from 'react-router-dom';
import Header from './Header';
import FloatingNav from './FloatingNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex overflow-hidden">
      {/* Floating Left Navigation (Desktop) */}
      <FloatingNav />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-h-screen w-full lg:pl-28 transition-all duration-300">
        
        {/* Floating Top Header */}
        <Header />
        
        {/* Clinical Viewport (The massive glass panel) */}
        <main className="flex-1 mx-6 md:mx-10 lg:mr-10 mb-6 glass-card shadow-2xl rounded-3xl overflow-hidden animate-fade-in relative border border-[var(--border-color)]">
          {/* Inner scrolling area */}
          <div className="absolute inset-0 overflow-y-auto p-6 md:p-8 no-scrollbar bg-[var(--bg-primary)]/40">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
