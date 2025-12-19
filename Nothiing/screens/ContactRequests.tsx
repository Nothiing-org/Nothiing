
import React, { useState, useEffect } from 'react';
import { ArrowLeft, UserPlus, Check, X, ShieldAlert } from 'lucide-react';
import { chatService } from '../services/chatService';
import { Contact } from '../types';

interface ContactRequestsProps {
  onBack: () => void;
}

export const ContactRequests: React.FC<ContactRequestsProps> = ({ onBack }) => {
  const [requests, setRequests] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRequests = async () => {
    setIsLoading(true);
    const data = await chatService.getPendingRequests();
    setRequests(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleResponse = async (userId: string, action: 'accept' | 'decline') => {
    try {
      await chatService.respondToRequest(userId, action);
      setRequests(prev => prev.filter(r => r.userId !== userId));
    } catch (err) {
      alert("Failed to process request");
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 animate-fade-in">
      <header className="p-6 pt-12 flex items-center gap-6">
        <button onClick={onBack} className="p-3 -ml-2 rounded-2xl bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <div>
            <h1 className="text-3xl font-black tracking-tight">Requests</h1>
            <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest mt-1">Pending Invasions</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-12 custom-scrollbar">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-zinc-900/50 rounded-[2rem]"></div>
            ))}
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((req, idx) => (
              <div key={req.userId} className="glass p-5 rounded-[2.2rem] flex items-center gap-5 border-zinc-900/50 animate-fade-up" style={{ animationDelay: `${idx * 100}ms` }}>
                <img src={req.avatar} className="w-16 h-16 rounded-[1.8rem] object-cover bg-zinc-900 border border-zinc-800" alt="" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-white truncate text-[17px]">{req.displayName}</h4>
                  <p className="text-xs text-zinc-500 font-medium">@{req.username} wants to connect</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleResponse(req.userId, 'decline')}
                    className="p-3.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-500 rounded-2xl transition-all active:scale-90"
                  >
                    <X size={20} />
                  </button>
                  <button 
                    onClick={() => handleResponse(req.userId, 'accept')}
                    className="p-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl transition-all active:scale-90 shadow-xl shadow-blue-600/20"
                  >
                    <Check size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center opacity-40">
            <div className="w-24 h-24 bg-zinc-900 rounded-[2.5rem] flex items-center justify-center mb-6">
                <ShieldAlert size={48} strokeWidth={1} />
            </div>
            <h3 className="text-xl font-black tracking-tight">Ghost Town</h3>
            <p className="text-sm font-medium mt-2 max-w-[200px]">No pending connection requests in the vault.</p>
          </div>
        )}
      </div>
    </div>
  );
};
