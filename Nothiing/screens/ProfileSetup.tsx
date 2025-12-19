
import React, { useState, useEffect, useRef } from 'react';
import { Camera, Check, ChevronLeft, Lock, Loader2, X, RefreshCw, Zap, QrCode, Share2, ShieldCheck, AlertCircle, Wand2, ShieldAlert } from 'lucide-react';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import { UserProfile } from '../types';

interface ProfileSetupProps {
  onComplete: () => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [accentColor, setAccentColor] = useState('#3b82f6');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [hasUsedAI, setHasUsedAI] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    authService.getCurrentUser().then(u => {
      if (u) {
        setUser(u);
        setDisplayName(u.displayName || '');
        setBio(u.bio || '');
        setAccentColor(u.accentColor || '#3b82f6');
        setAvatarUrl(u.avatar || '');
        setHasUsedAI(!!u.hasGeneratedAvatar);
      }
    });
  }, []);

  const validateDisplayName = (name: string) => {
    if (name.length < 3) return "Identifier too brief";
    if (name.length > 25) return "Identifier exceeds limit";
    return null;
  };

  useEffect(() => {
    if (displayName) setNameError(validateDisplayName(displayName));
    else setNameError(null);
  }, [displayName]);

  const handleMaskIdentity = async () => {
    if (hasUsedAI) {
      alert("AI identity limit reached. Protocol permits only one synthesized mask per vault for maximum stability.");
      return;
    }
    if (!bio && !displayName) {
      alert("Provide a description for the AI mask synthesis.");
      return;
    }
    setIsGenerating(true);
    try {
      const prompt = `Abstract biometric mask, cryptographically hardened visual identity. Bio: ${bio}, Identity: ${displayName}. Theme: ${accentColor}. 8k resolution, minimalist black/blue palette.`;
      const aiAvatar = await geminiService.generateAIImage(prompt);
      if (aiAvatar && user) {
        const res = await fetch(aiAvatar);
        const blob = await res.blob();
        const file = new File([blob], "ai_identity_mask.png", { type: "image/png" });
        const url = await authService.uploadAvatar(user.id, file);
        setAvatarUrl(url);
        setHasUsedAI(true);
        await authService.updateProfile({ hasGeneratedAvatar: true });
      } else {
        alert("AI Core returned null payload. Try again.");
      }
    } catch (err) { 
      console.error(err);
      alert("Identity synthesis failed. Check network link."); 
    } finally { 
      setIsGenerating(false); 
    }
  };

  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setIsUploading(true);
    try {
      const url = await authService.uploadAvatar(user.id, file);
      setAvatarUrl(url);
    } catch (err) { alert("Failed to upload identity artifact."); }
    finally { setIsUploading(false); }
  };

  const startCamera = async () => {
    try {
      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Camera module unavailable.");
      setShowCamera(false);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current || !user) return;
    const context = canvasRef.current.getContext('2d');
    if (!context) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);
    canvasRef.current.toBlob(async (blob) => {
      if (blob) {
        setIsUploading(true);
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        setShowCamera(false);
        try {
          const file = new File([blob], "identity_capture.jpg", { type: "image/jpeg" });
          const url = await authService.uploadAvatar(user.id, file);
          setAvatarUrl(url);
        } catch (err) { alert("Capture failed to persist."); }
        finally { setIsUploading(false); }
      }
    }, 'image/jpeg');
  };

  const handleFinish = async () => {
    if (nameError) return;
    setIsLoading(true);
    try {
      await authService.updateProfile({ displayName, bio, accentColor, avatar: avatarUrl || undefined });
      onComplete();
    } catch (e) {
      alert("Vault save failure. Check permissions.");
    } finally { setIsLoading(false); }
  };

  return (
    <div className="flex flex-col h-full bg-black text-white animate-fade-in no-reanimate font-sans">
      {showCamera && (
        <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-6 animate-fade-in">
          <div className="relative w-full aspect-square rounded-[3.5rem] overflow-hidden border-4 border-zinc-800 shadow-[0_0_100px_rgba(37,99,235,0.2)]">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute inset-0 scanning-effect opacity-20 pointer-events-none" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex gap-6 mt-12 w-full max-w-sm">
               <button onClick={() => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); setShowCamera(false); }} className="flex-1 py-5 bg-zinc-900 text-zinc-400 rounded-[2rem] font-black uppercase text-[10px] tracking-widest">Cancel</button>
               <button onClick={capturePhoto} className="flex-1 py-5 bg-white text-black rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-2xl">Capture</button>
          </div>
        </div>
      )}

      <header className="px-8 pt-12 flex justify-between items-start">
        <h1 className="text-4xl font-black tracking-tighter">Identity</h1>
        <button onClick={handleFinish} disabled={isLoading || isUploading || isGenerating} className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-500 hover:text-blue-400 transition-colors py-2">
          {isLoading ? 'Decrypting...' : 'Complete'}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-8 pt-12 pb-32 custom-scrollbar">
        <div className="flex flex-col items-center mb-16">
          <div className="flex gap-4 mb-8">
             <button onClick={startCamera} className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-500 hover:text-white transition-all"><Camera size={22} /></button>
             <button onClick={() => fileInputRef.current?.click()} className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-500 hover:text-white transition-all"><RefreshCw size={22} /></button>
             <button 
                onClick={handleMaskIdentity} 
                disabled={isGenerating || hasUsedAI} 
                className={`p-4 border rounded-2xl transition-all relative group ${hasUsedAI ? 'opacity-20 bg-zinc-950 border-zinc-900 cursor-not-allowed' : isGenerating ? 'bg-blue-600 animate-pulse text-white border-blue-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-blue-500'}`}
             >
                {hasUsedAI ? <ShieldAlert size={22} /> : <Wand2 size={22} />}
                {!hasUsedAI && !isGenerating && (
                   <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-ping" />
                )}
             </button>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleAvatarSelect} className="hidden" />
          
          <div className={`w-36 h-36 bg-zinc-950 rounded-[3.2rem] border-2 border-dashed flex items-center justify-center overflow-hidden relative shadow-inner group ${isGenerating ? 'border-blue-600' : 'border-zinc-800 group-hover:border-blue-500/40'} transition-colors duration-500`}>
              {avatarUrl ? (
                <img src={avatarUrl} className={`w-full h-full object-cover transition-opacity duration-700 ${isGenerating ? 'opacity-40' : 'opacity-100'}`} alt="" />
              ) : (
                <Zap size={48} className={`text-zinc-800 transition-all ${isGenerating ? 'animate-pulse text-blue-500' : ''}`} />
              )}
              {isGenerating && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="simple-loader scale-75" />
                </div>
              )}
              {(isUploading || isGenerating) && <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />}
          </div>
          {hasUsedAI && <p className="text-[9px] font-black text-blue-600 uppercase mt-5 tracking-[0.4em] animate-fade-in">AI Protocol Finalized</p>}
        </div>

        <div className="space-y-10">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] px-1">Display Name</label>
            <input 
              type="text" 
              value={displayName} 
              onChange={(e) => setDisplayName(e.target.value)} 
              placeholder="e.g. Cipher X" 
              className={`w-full bg-zinc-900/40 border rounded-[2rem] py-5 px-8 focus:outline-none text-white font-medium transition-all ${nameError ? 'border-red-500/30' : 'border-zinc-800'}`} 
            />
            {nameError && <p className="text-[10px] text-red-500 px-4 font-bold uppercase tracking-widest">{nameError}</p>}
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] px-1">Vault Bio</label>
            <textarea 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              placeholder="Ghost node active." 
              rows={4} 
              className="w-full bg-zinc-900/40 border border-zinc-800 rounded-[2.2rem] py-6 px-8 focus:outline-none text-white font-medium resize-none shadow-inner" 
            />
          </div>
        </div>
      </div>
    </div>
  );
};
