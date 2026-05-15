import React from 'react';
import { User } from 'firebase/auth';
import { loginWithGoogle, auth } from '../lib/firebase';
import { LogIn, LogOut, MessageSquare, History, ShieldCheck } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  isAdmin: boolean;
  currentView: 'submit' | 'my-feedback' | 'admin';
  setView: (view: 'submit' | 'my-feedback' | 'admin') => void;
}

export function Layout({ children, user, isAdmin, currentView, setView }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setView('submit')}
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
              V
            </div>
            <span className="font-bold text-xl tracking-tight text-white group-hover:translate-x-1 transition-transform">
              VEIL<span className="text-indigo-400">ADMIN</span>
            </span>
          </div>

          <nav className="flex items-center gap-2">
            <NavButton 
              active={currentView === 'submit'} 
              onClick={() => setView('submit')}
              icon={<MessageSquare className="w-4 h-4" />}
              label="Feedback"
            />
            <NavButton 
              active={currentView === 'my-feedback'} 
              onClick={() => setView('my-feedback')}
              icon={<History className="w-4 h-4" />}
              label="History"
            />
            {isAdmin && (
              <NavButton 
                active={currentView === 'admin'} 
                onClick={() => setView('admin')}
                icon={<ShieldCheck className="w-4 h-4" />}
                label="Command"
              />
            )}
            
            <div className="h-4 w-px bg-slate-800 mx-2" />

            {user?.isAnonymous === false ? (
              <button 
                onClick={() => auth.signOut()}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-500 transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Admin</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 py-12 bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-slate-500">
            Session ID: <span className="font-mono text-slate-400 uppercase tracking-tighter">AES-256-X99</span>
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-[10px] uppercase tracking-widest font-bold text-slate-700">
            <span className="flex items-center gap-1"><span className="w-1 h-1 bg-emerald-500 rounded-full"></span> Secure Proxy</span>
            <span>•</span>
            <span>Zero Tracking</span>
            <span>•</span>
            <span>Audit Verified</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
        ${active 
          ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-400' 
          : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
        }
      `}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
}
