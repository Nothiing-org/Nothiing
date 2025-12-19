
import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, MoreVertical, Lock, Pin, MessageSquare, BellOff, Clock, X, Cpu, Ghost, ShieldCheck, Timer, Trash2, EyeOff, ShieldAlert } from 'lucide-react';
import { chatService } from '../services/chatService';
import { authService } from '../services/authService';
import { Chat, Contact, Screen, UserProfile } from '../types';

interface ChatListProps {
  onChatSelect: (chatId: string) => void;
  onAddContact: (tab?: 'search' | 'qr') => void;
  onNavigate?: (screen: Screen) => void;
}

export const ChatList: React.FC<ChatListProps> = ({ onChatSelect, onAddContact, onNavigate }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'locked' | 'shadow'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [me, setMe] = useState<UserProfile | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  
  const [swipedChatId, setSwipedChatId] = useState<string | null>(null);
  const touchStartX = useRef<number>(0);
  const touchCurrentX = useRef<number>(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const [isPanicTriggering, setIsPanicTriggering] = useState(false);
  const panicTimer = useRef<any>(null);

  const fetchData = async () => {
    const user = await authService.getCurrentUser();
    setMe(user);
    const [fetchedChats, fetchedContacts] = await Promise.all([chatService.getChats(), chatService.getContacts()]);
    setChats(fetchedChats);
    setContacts(fetchedContacts);
    setIsLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (searchQuery.toUpperCase() === 'SHADOW' && filter !== 'shadow') {
      setFilter('shadow');
      setSearchQuery('');
      setIsSearching(false);
      alert("Shadow Archive Unlocked. Deep crypt chats visible.");
    }
  }, [searchQuery, filter]);

  const handlePanicStart = () => {
    setIsPanicTriggering(true);
    panicTimer.current = setTimeout(async () => {
       alert("NUCLEAR WIPE INITIATED. PURGING VAULT DATA.");
       await authService.logout();
    }, 3000);
  };

  const handlePanicEnd = () => {
    setIsPanicTriggering(false);
    clearTimeout(panicTimer.current);
  };

  const filteredChats = chats.filter(c => {
    if (filter === 'shadow') return c.isLocked; // Simulation
    const contact = contacts.find(con => c.participants.includes(con.userId) && con.userId !== me?.id);
    const matchesSearch = !searchQuery || contact?.displayName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'unread') return c.unreadCount > 0;
    if (filter === 'locked') return c.isLocked;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-black animate-fade-in relative overflow-hidden">
      {isPanicTriggering && (
        <div className="absolute inset-0 z-[500] bg-red-600/90 flex flex-col items-center justify-center animate-pulse">
          <ShieldAlert size={80} className="text-white mb-6" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Nuclear Purge</h2>
          <p className="text-white/60 font-black uppercase text-[10px] tracking-widest mt-2">Hold for complete destruction</p>
        </div>
      )}

      <header className="px-6 pt-12 pb-4">
        <div className="flex justify-between items-center mb-8 h-12">
            {!isSearching ? (
              <div className="flex flex-col">
                <h1 
                  onMouseDown={handlePanicStart} onMouseUp={handlePanicEnd}
                  onTouchStart={handlePanicStart} onTouchEnd={handlePanicEnd}
                  className="text-4xl font-black tracking-tighter cursor-none select-none active:scale-95 transition-transform"
                >
                   {filter === 'shadow' ? 'Shadow' : 'Chats'}
                </h1>
                {me?.isAnonymous && <span className="text-[10px] font-black uppercase tracking-widest text-blue-500/60 mt-1">Ghost Signal Active</span>}
              </div>
            ) : (
              <div className="flex-1 relative animate-scale-in">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                <input autoFocus type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search vault..." className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl py-3 pl-12 pr-12 focus:outline-none text-sm font-bold text-white placeholder:text-zinc-700" />
                <button onClick={() => { setIsSearching(false); setSearchQuery(''); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"><X size={18} /></button>
              </div>
            )}
            {!isSearching && (
              <div className="flex gap-2">
                  <button onClick={() => setIsSearching(true)} className="p-3 bg-zinc-900/50 rounded-2xl text-zinc-500 border border-zinc-800"><Search size={22} /></button>
                  <button onClick={() => setShowMenu(!showMenu)} className="p-3 bg-zinc-900/50 rounded-2xl text-zinc-500 border border-zinc-800"><MoreVertical size={22} /></button>
              </div>
            )}
        </div>

        <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar py-1">
            {(['all', 'unread', 'locked'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border-2 ${filter === f ? 'bg-white border-white text-black' : 'bg-transparent border-zinc-900 text-zinc-600'}`}>{f}</button>
            ))}
            {filter === 'shadow' && <button onClick={() => setFilter('all')} className="px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-red-600 text-white border-red-600">Close Shadow</button>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-2 pb-24">
        {isLoading ? <div className="p-4 space-y-6">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-zinc-900/50 rounded-3xl animate-pulse" />)}</div> : filteredChats.length > 0 ? (
            <div className="space-y-1">
                {filteredChats.map((chat) => {
                    const contact = contacts.find(c => chat.participants.includes(c.userId) && c.userId !== me?.id);
                    return (
                        <button key={chat.id} onClick={() => onChatSelect(chat.id)} className="flex items-center gap-5 w-full p-5 hover:bg-zinc-900/30 transition-all text-left relative overflow-hidden group rounded-3xl">
                            <div className="relative">
                                <img src={contact?.avatar} className="w-16 h-16 rounded-[1.8rem] object-cover bg-zinc-900 border border-zinc-800" alt="" />
                                {chat.isLocked && <div className="absolute -bottom-1 -right-1 p-1.5 bg-zinc-950 rounded-xl border border-zinc-800 text-blue-500 shadow-2xl scale-75"><Lock size={12} /></div>}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className="font-black text-white">{contact?.displayName || 'Unknown'}</h4>
                                    <span className="text-[10px] text-zinc-600 font-bold uppercase">{chat.lastMessage ? new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                </div>
                                <p className="text-[13px] text-zinc-500 truncate font-medium">{chat.lastMessage?.body || 'Start conversation'}</p>
                            </div>
                        </button>
                    );
                })}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center h-full p-12 text-center opacity-40">
                <EyeOff size={48} className="text-zinc-800 mb-6" />
                <h3 className="font-black text-zinc-400">Zero Signals Detected</h3>
            </div>
        )}
      </div>

      <button onClick={() => onAddContact('search')} className="absolute bottom-24 right-8 w-16 h-16 bg-blue-600 text-white rounded-[1.8rem] flex items-center justify-center shadow-2xl z-30 group active:scale-90 transition-transform">
        <Plus size={32} className="group-hover:rotate-90 transition-transform duration-500" />
      </button>
    </div>
  );
};
