
import React from 'react';
import { ArrowLeft, WifiOff, RefreshCw, Terminal } from 'lucide-react';

interface NotFoundProps {
  onBack: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 items-center justify-center p-10 text-center relative overflow-hidden">
      <div className="absolute inset-0 scanning-effect opacity-10 pointer-events-none" />
      
      <div className="relative mb-12">
          <div className="w-24 h-24 bg-zinc-900/50 rounded-[2.5rem] flex items-center justify-center border border-zinc-800/50 shadow-[0_0_80px_rgba(59,130,246,0.1)]">
              <WifiOff className="text-zinc-500 animate-pulse" size={48} />
          </div>
          <div className="absolute -top-1 -right-1 w-10 h-10 glass rounded-2xl flex items-center justify-center shadow-2xl border border-zinc-800">
              <span className="text-[10px] font-black text-red-500">404</span>
          </div>
      </div>

      <div className="space-y-4 max-w-xs mb-12">
          <h1 className="text-4xl font-black tracking-tighter">Signal Lost</h1>
          <p className="text-zinc-500 font-medium text-sm leading-relaxed">
            The vault coordinate you requested is either encrypted, purged, or outside our secure domain.
          </p>
      </div>

      <div className="w-full max-w-[280px] bg-zinc-900/30 border border-zinc-900 rounded-[2rem] p-6 mb-12 flex flex-col items-center gap-4">
          <Terminal size={18} className="text-blue-500" />
          <div className="space-y-1">
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Sector Index</p>
              <code className="text-[11px] text-zinc-400 font-mono">0x7F_NOT_FOUND_VECTOR</code>
          </div>
      </div>

      <button 
        onClick={onBack}
        className="px-10 py-5 bg-white text-black rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-2xl flex items-center justify-center gap-3"
      >
        <ArrowLeft size={16} /> Recenter Signal
      </button>

      <p className="absolute bottom-12 text-[10px] font-black text-zinc-800 uppercase tracking-[0.4em]">nothiing // security protocol</p>
    </div>
  );
};
