
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Search, QrCode, Scan, UserPlus, CheckCircle, X, Share2, Copy, User, Send, ShieldCheck, Download, Loader2, ShieldAlert } from 'lucide-react';
import { chatService } from '../services/chatService';
import { authService } from '../services/authService';
import { Contact, UserProfile } from '../types';

interface AddContactProps {
  initialTab?: 'search' | 'qr';
  onBack: () => void;
}

export const AddContact: React.FC<AddContactProps> = ({ initialTab = 'search', onBack }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Contact[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'qr'>(initialTab);
  const [qrSubTab, setQrSubTab] = useState<'scan' | 'my-qr'>('my-qr');
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [isScanning, setIsScanning] = useState(false);
  const [scannedUser, setScannedUser] = useState<Contact | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    authService.getCurrentUser().then(setCurrentUser);
  }, [initialTab]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    const users = await chatService.searchUsers(query);
    setResults(users);
    setIsSearching(false);
  };

  const handleAdd = async (contact: Contact) => {
    setIsVerifying(true);
    try {
      await chatService.sendContactRequest(contact.userId);
      setAddedIds(prev => new Set(prev).add(contact.userId));
      setTimeout(() => onBack(), 1500);
    } catch (err) {
      alert("Failed to send request");
    } finally {
      setIsVerifying(false);
    }
  };

  const startScanner = async () => {
    try {
      setIsScanning(true);
      setScannedUser(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // MOCK SCAN LOGIC: After 2 seconds, simulate finding a user
      setTimeout(() => {
        if (streamRef.current) {
            setScannedUser({
                id: 'scanned-mock-id',
                userId: 'scanned-mock-id',
                username: 'cipher-specter-88',
                displayName: 'Secure Handshake Detected',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cipher',
                isVerified: true,
                status: 'pending'
            });
            stopScanner();
        }
      }, 3000);

    } catch (err) {
      console.error("Camera error:", err);
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => stopScanner();
  }, []);

  const profileLink = currentUser ? `nothiing://user/${currentUser.username}` : '';
  const qrCodeUrl = currentUser ? `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(profileLink)}&bgcolor=ffffff&color=000000&margin=20&qzone=2` : '';

  const handleCopyLink = () => {
    if (currentUser) {
      navigator.clipboard.writeText(profileLink);
      alert("Identity link copied to clipboard");
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 animate-fade-in">
      <header className="p-6 pt-12 flex items-center gap-6">
        <button onClick={onBack} className="p-3 -ml-2 rounded-2xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-3xl font-black tracking-tight">Add People</h1>
      </header>

      <div className="flex p-1.5 glass mx-6 mb-8 rounded-[2rem] border-zinc-800/50">
        <button 
          onClick={() => { setActiveTab('search'); stopScanner(); setScannedUser(null); }}
          className={`flex-1 py-3 rounded-[1.6rem] text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all duration-500 ${activeTab === 'search' ? 'bg-white text-black shadow-xl' : 'text-zinc-600'}`}
        >
          <Search size={18} /> Search
        </button>
        <button 
          onClick={() => { setActiveTab('qr'); setScannedUser(null); }}
          className={`flex-1 py-3 rounded-[1.6rem] text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all duration-500 ${activeTab === 'qr' ? 'bg-white text-black shadow-xl' : 'text-zinc-600'}`}
        >
          <ShieldCheck size={18} /> Security
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-12 custom-scrollbar">
        {activeTab === 'search' ? (
          <div className="space-y-8 animate-fade-up">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600" size={20} />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find @username..." 
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-[2rem] py-5 pl-14 pr-6 focus:outline-none focus:border-blue-500/50 transition-all text-white placeholder:text-zinc-700 font-medium"
              />
            </form>

            <div className="space-y-4">
              {isSearching ? (
                <div className="flex justify-center p-12">
                  <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : results.length > 0 ? (
                results.map((user, idx) => (
                  <div key={user.id} className="flex items-center gap-5 p-5 glass border-zinc-900/50 rounded-[2.2rem] animate-fade-up" style={{ animationDelay: `${idx * 100}ms` }}>
                    <img src={user.avatar} className="w-16 h-16 rounded-[1.8rem] object-cover bg-zinc-900 border border-zinc-800" alt="" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black tracking-tight text-white text-[17px]">{user.displayName}</h4>
                      <p className="text-sm text-zinc-500 font-medium">@{user.username}</p>
                    </div>
                    <button 
                      onClick={() => handleAdd(user)}
                      disabled={addedIds.has(user.userId)}
                      className={`p-4 rounded-2xl transition-all duration-500 flex items-center justify-center min-w-[56px] ${addedIds.has(user.userId) ? 'bg-green-600/10 text-green-500 scale-110' : 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 active:scale-90 hover:bg-blue-500'}`}
                    >
                      {addedIds.has(user.userId) ? <CheckCircle size={24} /> : <Send size={20} />}
                    </button>
                  </div>
                ))
              ) : query && !isSearching ? (
                <p className="text-center text-zinc-600 py-12 font-medium">No results for "{query}"</p>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 opacity-20">
                  <Search size={64} strokeWidth={1} />
                  <p className="text-sm font-black uppercase tracking-[0.2em] mt-4">Directory Search</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center animate-fade-in h-full">
            <div className="flex p-1.5 glass rounded-2xl mb-12 border-zinc-800/40">
              <button 
                onClick={() => { setQrSubTab('my-qr'); stopScanner(); setScannedUser(null); }}
                className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${qrSubTab === 'my-qr' ? 'bg-zinc-800 text-white shadow-2xl' : 'text-zinc-600'}`}
              >
                Sender
              </button>
              <button 
                onClick={() => { setQrSubTab('scan'); stopScanner(); setScannedUser(null); }}
                className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${qrSubTab === 'scan' ? 'bg-zinc-800 text-white shadow-2xl' : 'text-zinc-600'}`}
              >
                Receiver
              </button>
            </div>

            {qrSubTab === 'scan' ? (
              <div className="flex flex-col items-center justify-center text-center animate-scale-in w-full max-w-sm">
                {scannedUser ? (
                  <div className="w-full glass border-zinc-800/50 rounded-[3rem] p-10 flex flex-col items-center animate-scale-in">
                    <div className="w-20 h-20 bg-blue-600/10 rounded-[2rem] flex items-center justify-center mb-6 border border-blue-500/20">
                        <ShieldAlert className="text-blue-500" size={40} />
                    </div>
                    <h3 className="text-2xl font-black mb-1 tracking-tight">Identity Found</h3>
                    <p className="text-zinc-500 text-xs font-medium mb-8">Confirm handshake to establish tunnel.</p>
                    
                    <div className="flex items-center gap-5 w-full p-5 bg-zinc-950/50 border border-zinc-900 rounded-3xl mb-8">
                        <img src={scannedUser.avatar} className="w-14 h-14 rounded-2xl border border-zinc-800" alt="" />
                        <div className="text-left">
                            <p className="text-base font-black text-white">{scannedUser.displayName}</p>
                            <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest">@{scannedUser.username}</p>
                        </div>
                    </div>

                    <div className="flex gap-4 w-full">
                        <button onClick={() => setScannedUser(null)} className="flex-1 py-5 bg-zinc-900 text-zinc-500 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-zinc-800">
                            Dismiss
                        </button>
                        <button 
                            onClick={() => handleAdd(scannedUser)} 
                            disabled={isVerifying}
                            className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-2xl shadow-blue-600/30"
                        >
                            {isVerifying ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                            Verify Link
                        </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="w-72 h-72 mx-auto bg-zinc-950 rounded-[3rem] border-4 border-zinc-900 flex items-center justify-center mb-10 overflow-hidden relative group shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
                      {isScanning ? (
                        <>
                          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale brightness-125 contrast-125" />
                          <div className="absolute inset-0 border-[24px] border-black/40 pointer-events-none">
                            <div className="w-full h-full border-2 border-blue-500/30 rounded-2xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-blue-500 -ml-0.5 -mt-0.5"></div>
                                <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-blue-500 -mr-0.5 -mt-0.5"></div>
                                <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-blue-500 -ml-0.5 -mb-0.5"></div>
                                <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-blue-500 -mr-0.5 -mb-0.5"></div>
                                <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_3s_linear_infinite]"></div>
                            </div>
                          </div>
                          <button onClick={stopScanner} className="absolute top-6 right-6 p-2.5 glass rounded-full text-white shadow-2xl hover:bg-zinc-800">
                            <X size={20} />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-4 opacity-30 animate-float">
                          <Scan size={80} strokeWidth={1} />
                          <p className="text-[10px] font-black uppercase tracking-[0.3em]">Ready to link</p>
                        </div>
                      )}
                    </div>
                    {!isScanning && (
                      <button 
                        onClick={startScanner}
                        className="px-10 py-5 bg-white text-black rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-2xl shadow-white/5"
                      >
                        Activate Scanner
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center w-full max-w-sm animate-fade-up">
                <div className="w-full glass border-zinc-800/30 rounded-[3.5rem] p-12 flex flex-col items-center relative overflow-hidden shadow-2xl">
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent pointer-events-none" />
                  
                  <div className="relative mb-8 z-10 flex flex-col items-center">
                    <div className="w-24 h-24 p-1 rounded-[2.2rem] bg-gradient-to-tr from-blue-600 to-zinc-800 shadow-2xl mb-4">
                        <img src={currentUser?.avatar} className="w-full h-full rounded-[2rem] object-cover bg-zinc-900 border-2 border-black" alt="" />
                    </div>
                    <h3 className="text-3xl font-black tracking-tight text-white mb-1">{currentUser?.displayName}</h3>
                    <p className="text-zinc-600 font-bold mb-10 text-[10px] uppercase tracking-[0.4em]">Vault ID: {currentUser?.username}</p>
                  </div>
                  
                  <div className="w-full max-w-[240px] aspect-square bg-white rounded-[2.5rem] p-6 mb-12 shadow-2xl group relative transition-all overflow-hidden border border-white/10">
                    <img 
                      src={qrCodeUrl} 
                      className="w-full h-full object-contain mix-blend-multiply" 
                      alt="Encrypted QR Identity" 
                    />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-500 rounded-[2.5rem]">
                        <div className="p-4 bg-white/20 backdrop-blur-md rounded-full text-black">
                           <Download size={28} />
                        </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-4 w-full z-10">
                    <button className="w-full py-5 bg-zinc-900/80 hover:bg-zinc-800 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-zinc-800/50 flex items-center justify-center gap-3 active:scale-[0.98]">
                      <Download size={16} className="text-blue-500" /> Download Vault Code
                    </button>
                    <div className="flex gap-4">
                        <button onClick={handleCopyLink} className="flex-1 py-4 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 rounded-2xl font-black uppercase tracking-widest text-[9px] transition-all border border-zinc-900 flex items-center justify-center gap-2">
                          <Copy size={12} /> Copy
                        </button>
                        <button className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black uppercase tracking-widest text-[9px] transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2">
                          <Share2 size={12} /> Share
                        </button>
                    </div>
                  </div>
                </div>
                <p className="mt-10 text-[9px] font-black uppercase tracking-[0.4em] text-zinc-800 text-center max-w-[220px] leading-relaxed">
                  Establish an encrypted bridge by sharing this unique identity frequency.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
