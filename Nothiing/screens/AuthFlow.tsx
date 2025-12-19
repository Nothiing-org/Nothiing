
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, User, ShieldCheck, CheckCircle, Cpu, Lock, RefreshCw, XCircle, Ghost, Dices, Sparkles, Wand2, Palette, Sparkle, FastForward } from 'lucide-react';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import { UserProfile } from '../types';

interface AuthFlowProps {
  mode: 'signup' | 'login' | 'restore';
  onAuthSuccess: (user: UserProfile) => void;
  onBack: () => void;
  onError?: (code: string, message: string) => void;
}

const SECURITY_TASKS = ["Gathering Device Entropy", "Generating Ed25519 Keypair", "Hardening Master Passphrase", "Establishing Secure Tunnel", "Initializing Ghost Protocol"];

const TruckLoader = () => (
  <div className="loader-container">
    <div className="truckWrapper">
      <div className="truckBody">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 198 93" className="trucksvg">
          <path strokeWidth="3" stroke="#282828" fill="#3b82f6" d="M135 22.5H177.264C178.295 22.5 179.22 23.133 179.594 24.0939L192.33 56.8443C192.442 57.1332 192.5 57.4404 192.5 57.7504V89C192.5 90.3807 191.381 91.5 190 91.5H135C133.619 91.5 132.5 90.3807 132.5 89V25C132.5 23.6193 133.619 22.5 135 22.5Z"></path>
          <path strokeWidth="3" stroke="#282828" fill="#7D7C7C" d="M146 33.5H181.741C182.779 33.5 183.709 34.1415 184.078 35.112L190.538 52.112C191.16 53.748 189.951 55.5 188.201 55.5H146C144.619 55.5 143.5 54.3807 143.5 53V36C143.5 34.6193 144.619 33.5 146 33.5Z"></path>
          <path strokeWidth="2" stroke="#282828" fill="#282828" d="M150 65C150 65.39 149.763 65.8656 149.127 66.2893C148.499 66.7083 147.573 67 146.5 67C145.427 67 144.501 66.7083 143.873 66.2893C143.237 65.8656 143 65.39 143 65C143 64.61 143.237 64.1344 143.873 63.7107C144.501 63.2917 145.427 63 146.5 63C147.573 63 148.499 63.2917 149.127 63.7107C149.763 64.1344 150 64.61 150 65Z"></path>
          <rect strokeWidth="2" stroke="#282828" fill="#FFFCAB" rx="1" height="7" width="5" y="63" x="187"></rect>
          <rect strokeWidth="2" stroke="#282828" fill="#282828" rx="1" height="11" width="4" y="81" x="193"></rect>
          <rect strokeWidth="3" stroke="#282828" fill="#DFDFDF" rx="2.5" height="90" width="121" y="1.5" x="6.5"></rect>
          <rect strokeWidth="2" stroke="#282828" fill="#DFDFDF" rx="2" height="4" width="6" y="84" x="1"></rect>
        </svg>
      </div>
      <div className="truckTires">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 30 30" className="tiresvg">
          <circle strokeWidth="3" stroke="#282828" fill="#282828" r="13.5" cy="15" cx="15"></circle>
          <circle fill="#DFDFDF" r="7" cy="15" cx="15"></circle>
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 30 30" className="tiresvg">
          <circle strokeWidth="3" stroke="#282828" fill="#282828" r="13.5" cy="15" cx="15"></circle>
          <circle fill="#DFDFDF" r="7" cy="15" cx="15"></circle>
        </svg>
      </div>
      <div className="road"></div>
    </div>
  </div>
);

const StepWrapper = ({ children, onBackAction, isLoading }: { children?: React.ReactNode, onBackAction?: () => void, isLoading?: boolean }) => (
  <div className="flex flex-col h-full bg-black relative overflow-hidden">
    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[120px] -mr-32 -mt-32 pointer-events-none" />
    <div className="flex-1 overflow-y-auto custom-scrollbar p-10 flex flex-col no-reanimate animate-fade-in relative">
      {isLoading && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex flex-col items-center justify-center animate-fade-in">
           <div className="simple-loader mb-6" />
           <p className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 animate-pulse">Establishing Tunnel</p>
        </div>
      )}
      {onBackAction && <button onClick={onBackAction} className="p-3 w-fit mb-12 rounded-2xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 transition-all active:scale-90 flex-shrink-0"><ArrowLeft size={24} /></button>}
      {children}
    </div>
  </div>
);

export const AuthFlow: React.FC<AuthFlowProps> = ({ mode, onAuthSuccess, onBack, onError }) => {
  const [step, setStep] = useState<number>(0);
  const [isGhost, setIsGhost] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [vibe, setVibe] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hardeningProgress, setHardeningProgress] = useState(0);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [isFinishingNow, setIsFinishingNow] = useState(false);

  const finalUserRef = useRef<UserProfile | null>(null);

  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

  useEffect(() => {
    if (!username || username.length < 3) return setUsernameStatus('idle');
    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      const isAvailable = await authService.isUsernameAvailable(username);
      setUsernameStatus(isAvailable ? 'available' : 'taken');
    }, 600);
    return () => clearTimeout(timer);
  }, [username]);

  const handleFinish = async () => {
    setIsFinalizing(true);
    let progress = 0;
    
    // Enable skip after 3 seconds
    setTimeout(() => setCanSkip(true), 3000);

    // Initial background creation
    try {
      const aiConfig = vibe ? await geminiService.getExperienceAlignment(vibe) : { accentColor: '#3b82f6', bio: 'Secure node.', theme: 'dark' };
      const user = await authService.signupAnonymous(username, password, isGhost);
      const updatedUser = await authService.updateProfile({ 
        accentColor: aiConfig.accentColor, 
        bio: aiConfig.bio, 
        uiPreference: vibe 
      });
      finalUserRef.current = updatedUser;
    } catch (err: any) {
      if (!isFinishingNow) {
        alert("Initialization Error: " + err.message);
        setStep(0);
        setIsFinalizing(false);
        return;
      }
    }

    const interval = setInterval(() => {
        if (isFinishingNow) {
          clearInterval(interval);
          return;
        }
        progress += Math.random() * 6;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            if (finalUserRef.current) onAuthSuccess(finalUserRef.current);
        }
        setHardeningProgress(progress);
        setCurrentTaskIndex(Math.min(Math.floor((progress / 100) * SECURITY_TASKS.length), SECURITY_TASKS.length - 1));
    }, 200);
  };

  const skipProtocol = () => {
    if (finalUserRef.current) {
      setIsFinishingNow(true);
      onAuthSuccess(finalUserRef.current);
    } else {
      // If profile not created yet, wait a tiny bit or force it
      setIsFinishingNow(true);
      setTimeout(() => {
        if (finalUserRef.current) onAuthSuccess(finalUserRef.current);
        else alert("Synchronizing core... Please wait 2 seconds.");
      }, 500);
    }
  };

  if (mode === 'login' || mode === 'restore') {
    return (
      <StepWrapper onBackAction={onBack} isLoading={isLoading}>
          <div className="mb-12 animate-fade-up"><h2 className="text-4xl font-black tracking-tighter mb-3">Restore Node</h2><p className="text-zinc-500 font-medium">Re-establish existing session coordinates.</p></div>
          <form onSubmit={async (e) => { e.preventDefault(); setIsLoading(true); try { const user = await authService.login(username, password); if (user) onAuthSuccess(user); else { setIsLoading(false); alert("Access denied."); } } catch (e: any) { setIsLoading(false); alert("Error: " + e.message); } }} className="space-y-8 animate-fade-up">
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="w-full bg-zinc-900/40 border border-zinc-800 rounded-[2rem] py-5 px-8 focus:outline-none text-white font-medium" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Passphrase" className="w-full bg-zinc-900/40 border border-zinc-800 rounded-[2rem] py-5 px-8 focus:outline-none text-white font-medium" />
              <button type="submit" disabled={isLoading} className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-bold text-lg shadow-2xl transition-all active:scale-95">{isLoading ? 'Validating...' : 'Initialize Session'}</button>
          </form>
      </StepWrapper>
    );
  }

  if (step === 0) {
    return (
      <StepWrapper onBackAction={onBack}>
        <div className="mb-12 animate-fade-up"><h2 className="text-4xl font-black tracking-tighter mb-3">Protocol Choice</h2><p className="text-zinc-500 font-medium">Define your existence within the vault.</p></div>
        <div className="space-y-6 animate-fade-up">
            <button onClick={() => { setIsGhost(true); setUsername(authService.generateRandomUsername()); setPassword(authService.generateSecureKey(32)); setStep(3); handleFinish(); }} className="w-full p-8 bg-zinc-950 border border-zinc-900 rounded-[2.8rem] text-left group relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500 group-hover:scale-110 transition-transform"><Ghost size={36} /></div>
                  <div className="px-5 py-2 bg-blue-600/10 border border-blue-500/20 rounded-full text-[9px] uppercase font-black text-blue-400 tracking-[0.3em]">Ephemeral</div>
                </div>
                <h3 className="text-2xl font-black mb-2 relative z-10">Ghost Entry</h3>
                <p className="text-zinc-500 text-[14px] relative z-10 leading-relaxed">Auto-generated specter identity. No persistence. Full nuclear purge after 10m.</p>
            </button>
            <button onClick={() => { setIsGhost(false); setStep(1); }} className="w-full p-8 bg-zinc-950 border border-zinc-900 rounded-[2.8rem] text-left group relative overflow-hidden">
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="p-4 bg-zinc-900 rounded-2xl text-zinc-400 group-hover:scale-110 transition-transform"><Lock size={36} /></div>
                  <div className="px-5 py-2 bg-zinc-800 border border-zinc-700 rounded-full text-[9px] uppercase font-black text-zinc-500 tracking-[0.3em]">Persistent</div>
                </div>
                <h3 className="text-2xl font-black mb-2 relative z-10">Sovereign Vault</h3>
                <p className="text-zinc-500 text-[14px] relative z-10 leading-relaxed">Custom handle and master passphrase. Fully persistent encrypted node.</p>
            </button>
        </div>
      </StepWrapper>
    );
  }

  if (step === 1) {
    return (
      <StepWrapper onBackAction={() => setStep(0)}>
        <div className="mb-12 animate-fade-up"><h2 className="text-4xl font-black tracking-tighter mb-3">Coordinates</h2><p className="text-zinc-500 font-medium">Claim your handle in the directory.</p></div>
        <div className="space-y-8 animate-fade-up">
            <div className="space-y-4">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-[0.2em] px-1">Identifier</label>
                <div className="relative">
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="e.g. shadow.walker" className={`w-full bg-zinc-900/40 border rounded-[2rem] py-5 px-8 focus:outline-none text-white font-medium transition-all ${usernameStatus === 'taken' ? 'border-red-500/40' : 'border-zinc-800'}`} />
                  {usernameStatus === 'checking' && <RefreshCw size={16} className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-500 animate-spin" />}
                  {usernameStatus === 'taken' && <XCircle size={16} className="absolute right-6 top-1/2 -translate-y-1/2 text-red-500" />}
                  {usernameStatus === 'available' && <CheckCircle size={16} className="absolute right-6 top-1/2 -translate-y-1/2 text-green-500" />}
                </div>
            </div>
            <div className="space-y-4">
                <label className="text-[10px] uppercase font-black text-zinc-600 tracking-[0.2em] px-1">Master Passphrase</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your deepest secret..." className="w-full bg-zinc-900/40 border border-zinc-800 rounded-[2rem] py-5 px-8 focus:outline-none text-white font-medium" />
            </div>
            <button onClick={() => setStep(2)} disabled={!username || !password || usernameStatus !== 'available'} className="w-full py-6 bg-blue-600 text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl disabled:opacity-20 transition-all active:scale-[0.97] mt-4">Initialize Persona</button>
        </div>
      </StepWrapper>
    );
  }

  if (step === 2) {
    return (
      <StepWrapper onBackAction={() => setStep(1)}>
        <div className="mb-12 animate-fade-up"><h2 className="text-4xl font-black tracking-tighter mb-3">AI Persona</h2><p className="text-zinc-500 font-medium">Describe your digital energy. Gemini will align your vault UI.</p></div>
        <div className="space-y-8 animate-fade-up">
            <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] uppercase font-black text-zinc-600 tracking-[0.3em]">Experience Vibe</label>
                  <Sparkle size={14} className="text-blue-500 animate-pulse" />
                </div>
                <textarea value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder="e.g. Arctic Minimalist, Midnight Neon, Dark Brutalist..." rows={4} className="w-full bg-zinc-900/40 border border-zinc-800 rounded-[2.2rem] py-6 px-8 focus:outline-none text-white font-medium resize-none shadow-inner" />
                <p className="text-[11px] text-zinc-600 px-2 leading-relaxed font-bold uppercase tracking-widest">The AI will configure your accent colors and bio accordingly.</p>
            </div>
            <button onClick={() => { setStep(3); handleFinish(); }} className="w-full py-6 bg-white text-black rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-[11px] hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-[0_20px_40px_rgba(255,255,255,0.1)]"><Wand2 size={18} /> Seal Protocol</button>
        </div>
      </StepWrapper>
    );
  }

  if (step === 3) {
    return (
        <div className="p-10 h-full flex flex-col items-center justify-center bg-black text-center animate-fade-in relative overflow-hidden">
            <div className="absolute inset-0 scanning-effect opacity-[0.06] pointer-events-none" />
            
            <div className="relative mb-14 scale-125">
              <TruckLoader />
            </div>

            <div className="space-y-8 max-w-xs w-full relative z-10">
                <div className="space-y-3">
                  <h2 className="text-4xl font-black tracking-tighter text-white">{isGhost ? 'Spawning Ghost' : 'Forging Vault'}</h2>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    <p className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-500">Protocol Alignment Active</p>
                  </div>
                </div>

                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-blue-600 transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1)" style={{ width: `${hardeningProgress}%` }} />
                </div>

                <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-[2.5rem] p-6 text-left space-y-4 glass shadow-2xl">
                    {SECURITY_TASKS.map((task, idx) => (
                      <div key={idx} className={`flex items-center gap-4 transition-all duration-700 ${idx < currentTaskIndex ? 'opacity-100 text-blue-500' : idx === currentTaskIndex ? 'opacity-100 text-zinc-100' : 'opacity-20'}`}>
                        <div className={`w-2 h-2 rounded-full ${idx < currentTaskIndex ? 'bg-blue-500' : 'bg-zinc-800'}`} />
                        <span className="text-[12px] font-black uppercase tracking-widest">{task}</span>
                      </div>
                    ))}
                </div>

                {canSkip && (
                  <button 
                    onClick={skipProtocol}
                    className="flex items-center gap-2 mx-auto text-zinc-600 hover:text-white transition-all animate-fade-in group"
                  >
                    <FastForward size={16} className="group-hover:translate-x-1 transition-transform" />
                    <span className="text-[11px] font-black uppercase tracking-[0.2em]">Skip Initialization Animation</span>
                  </button>
                )}
            </div>
        </div>
    );
  }
  return null;
};
