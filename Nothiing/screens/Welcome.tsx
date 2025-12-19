
import React from 'react';
import { Shield, Lock, Ghost, Terminal, ChevronRight, Activity, Zap, Cpu, Sparkles } from 'lucide-react';

interface WelcomeProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onRestore: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onGetStarted, onLogin, onRestore }) => {
  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 overflow-hidden relative select-none font-sans">
      {/* Immersive Background Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.12)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 scanning-effect opacity-[0.04] pointer-events-none" />
      
      {/* Particle Overlay (CSS Based) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
         <div className="absolute top-[20%] left-[15%] w-1 h-1 bg-white rounded-full animate-pulse" />
         <div className="absolute top-[60%] left-[80%] w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
         <div className="absolute top-[80%] left-[20%] w-1 h-1 bg-zinc-600 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <header className="px-8 pt-12 flex justify-between items-center z-20 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/10 rounded-2xl border border-blue-500/20 shadow-[0_0_20px_rgba(37,99,235,0.1)]">
            <Shield className="text-blue-500" size={18} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500">Core.v2.5</span>
        </div>
        <div className="flex items-center gap-3 glass py-2 px-4 rounded-full border-zinc-800/50">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300">Vault Secure</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-8 relative z-10">
        {/* Cinematic Hero Element */}
        <div className="relative mb-20 group">
          <div className="absolute inset-0 bg-blue-600/15 blur-[120px] rounded-full scale-150 animate-pulse pointer-events-none" />
          
          <div className="w-40 h-40 md:w-48 md:h-48 glass rounded-[3.8rem] border-zinc-800/40 flex items-center justify-center relative overflow-hidden animate-float shadow-[0_40px_100px_rgba(0,0,0,0.6)] group-hover:scale-105 transition-transform duration-700 cursor-pointer">
            <Lock className="text-white relative z-10 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]" size={64} strokeWidth={1} />
            
            {/* Holographic Effects */}
            <div className="absolute inset-2 border-2 border-blue-500/10 rounded-[3rem] animate-[spin_12s_linear_infinite]" />
            <div className="absolute inset-8 border border-white/5 rounded-[2.5rem] animate-[spin_8s_linear_infinite_reverse]" />
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/5 to-transparent" />
          </div>

          <div className="absolute -bottom-6 -right-6 p-5 glass rounded-3xl border-blue-500/20 animate-scale-in delay-700 shadow-[0_20px_40px_rgba(0,0,0,0.4)] flex items-center justify-center">
            <Sparkles size={28} className="text-blue-400" />
          </div>
        </div>

        {/* Dynamic Brand Identity */}
        <div className="text-center space-y-6 mb-20 max-w-sm">
          <div className="relative inline-block animate-fade-up">
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-600">
              nothiing
            </h1>
            <div className="absolute -bottom-4 left-0 w-full h-2 bg-blue-600/30 rounded-full blur-md animate-pulse" />
          </div>
          <p className="text-zinc-500 font-medium text-xl leading-relaxed animate-fade-up delay-150 px-6">
            Privacy isn't a feature.<br /> It's the <span className="text-white underline decoration-blue-600 underline-offset-4">default state</span>.
          </p>
        </div>

        {/* Re-engineered CTA Grid */}
        <div className="w-full max-w-sm flex flex-col gap-4 animate-fade-up delay-300">
          <button 
            onClick={onGetStarted}
            className="w-full py-6 bg-white text-black rounded-[2.5rem] font-black text-sm uppercase tracking-[0.3em] transition-all active:scale-[0.95] shadow-[0_25px_60px_-15px_rgba(255,255,255,0.15)] flex items-center justify-center gap-4 group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 group-hover:text-white transition-colors">Launch New Vault</span>
            <ChevronRight size={20} className="relative z-10 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </button>
          
          <div className="flex gap-4">
            <button 
              onClick={onLogin}
              className="flex-1 py-5 glass border-zinc-800/80 hover:bg-zinc-900 text-zinc-300 rounded-[2.2rem] font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              <Terminal size={14} className="group-hover:text-blue-500 transition-colors" /> Sign In
            </button>
            <button 
              onClick={onRestore}
              className="flex-1 py-5 glass border-zinc-800/80 hover:bg-zinc-900 text-zinc-300 rounded-[2.2rem] font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              <Activity size={14} className="group-hover:text-blue-500 transition-colors" /> Recover
            </button>
          </div>
        </div>
      </main>

      {/* Futuristic Footer Stats */}
      <footer className="px-10 pb-12 flex justify-between items-center z-10 animate-fade-in delay-1000">
        <div className="flex items-center gap-3 opacity-30 group cursor-help">
          <Ghost size={14} className="group-hover:text-blue-500 transition-colors" />
          <span className="text-[9px] font-black uppercase tracking-[0.4em]">Specter v1.0</span>
        </div>
        <div className="h-px w-8 bg-zinc-900" />
        <div className="flex items-center gap-3 opacity-30 group cursor-help">
          <Cpu size={14} className="group-hover:text-blue-500 transition-colors" />
          <span className="text-[9px] font-black uppercase tracking-[0.4em]">Zero Knowledge</span>
        </div>
      </footer>
    </div>
  );
};
