
import React, { useState, useEffect } from 'react';
import { Search, UserPlus, CheckCircle, MoreHorizontal, QrCode, Inbox, Radio, Zap, UserCheck, Send, RefreshCw } from 'lucide-react';
import { chatService } from '../services/chatService';
import { authService } from '../services/authService';
import { Contact, UserProfile } from '../types';

interface ContactsListProps {
    onStartChat: (id: string) => void;
    onAddContact: (tab?: 'search' | 'qr') => void;
    onViewRequests: () => void;
}

export const ContactsList: React.FC<ContactsListProps> = ({ onStartChat, onAddContact, onViewRequests }) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [suggestions, setSuggestions] = useState<Contact[]>([]);
  const [requestCount, setRequestCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const fetchData = async () => {
    setIsRefreshing(true);
    const user = await authService.getCurrentUser();
    setCurrentUser(user);
    
    try {
      const [fetchedContacts, fetchedRequests, fetchedSuggestions] = await Promise.all([
        chatService.getContacts(),
        chatService.getPendingRequests(),
        user?.isDiscoveryEnabled ? chatService.getSuggestedUsers() : Promise.resolve([])
      ]);
      
      setContacts(fetchedContacts);
      setRequestCount(fetchedRequests.length);
      setSuggestions(fetchedSuggestions);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (contact: Contact) => {
    if (addedIds.has(contact.userId)) return;
    try {
      await chatService.sendContactRequest(contact.userId);
      setAddedIds(prev => new Set(prev).add(contact.userId));
    } catch (err) {
      alert("Failed to send request. Check your connection.");
    }
  };

  const filteredContacts = contacts.filter(c => 
    c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-black animate-fade-in">
      <header className="p-6 pt-12">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-black tracking-tighter">People</h1>
            <div className="flex gap-2">
                <button 
                  onClick={fetchData} 
                  disabled={isRefreshing}
                  className={`p-3 bg-zinc-900/50 rounded-2xl text-zinc-500 hover:text-white transition-all border border-zinc-800 ${isRefreshing ? 'animate-spin' : ''}`}
                >
                    <RefreshCw size={22} />
                </button>
                <button 
                  onClick={onViewRequests} 
                  className="p-3 bg-zinc-900/50 rounded-2xl text-zinc-500 hover:text-white transition-all border border-zinc-800 relative"
                >
                    <Inbox size={22} />
                    {requestCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-[10px] font-black flex items-center justify-center rounded-lg shadow-lg border-2 border-black">
                        {requestCount}
                      </span>
                    )}
                </button>
                <button onClick={() => onAddContact('qr')} className="p-3 bg-zinc-900/50 rounded-2xl text-zinc-500 hover:text-white transition-all border border-zinc-800">
                    <QrCode size={22} />
                </button>
            </div>
        </div>

        <div className="relative mb-2">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600" size={20} />
            <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search encrypted contacts..." 
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-[1.8rem] py-4 pl-14 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-white placeholder:text-zinc-700 font-medium"
            />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-2 custom-scrollbar pb-24">
        {/* Discovery Signals */}
        {currentUser?.isDiscoveryEnabled && suggestions.length > 0 && (
          <div className="mb-10 px-4 animate-fade-up">
            <div className="flex items-center gap-2 mb-6 px-2">
                <Radio size={16} className="text-blue-500 animate-pulse" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600">Encrypted Signals</h3>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {suggestions.map((user, idx) => (
                  <div key={user.id} className="min-w-[140px] glass p-5 rounded-[2.2rem] flex flex-col items-center text-center border-zinc-800/40 relative group">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Zap size={14} className="text-blue-500" />
                    </div>
                    <img src={user.avatar} className="w-16 h-16 rounded-[1.8rem] mb-4 object-cover bg-zinc-900 border border-zinc-800 group-hover:scale-105 transition-transform duration-500" alt="" />
                    <h4 className="text-xs font-black text-white truncate w-full mb-1">{user.displayName}</h4>
                    <p className="text-[9px] text-zinc-600 font-bold mb-4">@{user.username}</p>
                    <button 
                      onClick={() => handleAdd(user)}
                      className={`w-full py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${addedIds.has(user.userId) ? 'bg-zinc-800 text-green-500' : 'bg-white text-black hover:scale-105 active:scale-95'}`}
                    >
                      {addedIds.has(user.userId) ? <UserCheck size={12} className="mx-auto" /> : 'Connect'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {isLoading ? (
            <div className="p-4 space-y-6">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-5 animate-pulse">
                        <div className="w-16 h-16 bg-zinc-900 rounded-[1.8rem]"></div>
                        <div className="flex-1 space-y-3">
                            <div className="h-2 bg-zinc-900 rounded w-1/3"></div>
                            <div className="h-2 bg-zinc-900 rounded w-1/2"></div>
                        </div>
                    </div>
                ))}
            </div>
        ) : filteredContacts.length > 0 ? (
            <div className="space-y-1">
                {filteredContacts.map((contact, idx) => (
                    <button 
                        key={contact.id}
                        onClick={() => onStartChat(contact.userId)}
                        className="flex items-center gap-5 w-full p-5 hover:bg-zinc-900/30 rounded-[2.2rem] transition-all group text-left animate-fade-up"
                        style={{ animationDelay: `${idx * 50}ms` }}
                    >
                        <div className="relative">
                            <img src={contact.avatar} className="w-16 h-16 rounded-[1.8rem] object-cover bg-zinc-800 border border-zinc-800/50 group-hover:scale-105 transition-all duration-500" alt="" />
                            {contact.isVerified && (
                                <div className="absolute -bottom-1 -right-1 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800 shadow-xl">
                                    <CheckCircle size={12} className="text-blue-500 fill-blue-500/10" />
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-black text-zinc-100 group-hover:text-white text-[16px] tracking-tight">{contact.displayName}</h4>
                            <p className="text-[12px] text-zinc-600 font-bold uppercase tracking-widest mt-0.5">@{contact.username}</p>
                        </div>
                        <button className="p-3 text-zinc-700 group-hover:text-zinc-500 transition-colors">
                            <MoreHorizontal size={20} />
                        </button>
                    </button>
                ))}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center p-12 py-20 text-center">
                <div className="w-24 h-24 bg-zinc-900/30 rounded-[3rem] flex items-center justify-center mb-8 border border-zinc-900/50 animate-float opacity-30">
                    <UserPlus size={48} strokeWidth={1} />
                </div>
                <h3 className="font-black text-zinc-400 text-xl tracking-tight">Isolation Layer</h3>
                <p className="text-sm text-zinc-600 max-w-[220px] mt-3 leading-relaxed font-medium">Your circle is private. Start connecting to break the silence.</p>
                <button onClick={() => onAddContact('search')} className="mt-8 px-8 py-3 bg-zinc-900 hover:bg-zinc-800 text-blue-500 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">Add Someone</button>
            </div>
        )}
      </div>

      <button 
        onClick={() => onAddContact('search')}
        className="absolute bottom-24 right-8 w-16 h-16 bg-blue-600 text-white rounded-[1.8rem] flex items-center justify-center shadow-[0_20px_40px_-10px_rgba(37,99,235,0.5)] hover:bg-blue-500 transition-all active:scale-90 z-30"
      >
        <UserPlus size={32} />
      </button>
    </div>
  );
};
