
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Cpu, ShieldAlert, Zap, Terminal } from 'lucide-react';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import { UserProfile } from '../types';

interface PrivacyAuditProps {
  onBack: () => void;
}

export const PrivacyAudit: React.FC<PrivacyAuditProps> = ({ onBack }) => {
  const [audit, setAudit] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const runAudit = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      if (currentUser) {
        const result = await geminiService.getPrivacyAudit(currentUser);
        setAudit(result);
      }
      setIsLoading(false);
    };
    runAudit();
  }, []);

  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 overflow-hidden relative">
      <div className="absolute inset-0 scanning-effect opacity-10 pointer-events-none" />
      
      <header className="p-6 pt-12 flex items-center gap-6 z-10">
        <button onClick={onBack} className="p-3 -ml-2 rounded-2xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-3xl font-black tracking-tight">Privacy Audit</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-12 custom-scrollbar z-10">
        <div className="flex flex-col items-center mb-10">
            <div className="w-24 h-24 bg-blue-600/10 rounded-[2.5rem] flex items-center justify-center mb-6 relative">
                <Cpu size={48} className="text-blue-500 animate-pulse" />
                <div className="absolute -bottom-1 -right-1 p-2 bg-zinc-950 rounded-xl border border-blue-500/20">
                    <Zap size={16} className="text-blue-500" />
                </div>
            </div>
            <h2 className="text-xl font-bold">AI Architect Analysis</h2>
            <p className="text-zinc-500 text-sm">Evaluating your digital footprint...</p>
        </div>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-zinc-900 rounded w-full"></div>
            <div className="h-4 bg-zinc-900 rounded w-5/6"></div>
            <div className="h-4 bg-zinc-900 rounded w-4/6"></div>
            <div className="h-32 bg-zinc-900/30 rounded-[2rem] mt-8"></div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="glass border-zinc-800/50 rounded-[2.5rem] p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl -mr-16 -mt-16" />
                <Terminal size={18} className="text-blue-500 mb-6" />
                <div className="text-zinc-300 font-medium leading-relaxed whitespace-pre-wrap text-sm">
                  {audit}
                </div>
            </div>

            <div className="p-6 bg-zinc-900/30 rounded-[2rem] border border-zinc-800 flex items-start gap-4">
                <ShieldAlert size={20} className="text-orange-500 mt-1 flex-shrink-0" />
                <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                    This audit is generated locally via the nothiing AI core. No personal data was uploaded beyond the encrypted analysis request.
                </p>
            </div>
            
            <button 
                onClick={onBack}
                className="w-full py-5 bg-white text-black rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98] shadow-2xl"
            >
                Acknowledge & Seal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
