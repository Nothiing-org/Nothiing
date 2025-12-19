
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, MoreVertical, Paperclip, Send, Shield, Check, CheckCheck, 
  Trash2, Lock, Bell, BellOff, CheckCircle, Image as ImageIcon, X, Loader2, Timer, Flame
} from 'lucide-react';
import { chatService } from '../services/chatService';
import { authService } from '../services/authService';
import { Message, Contact, UserProfile, Chat } from '../types';

interface ChatThreadProps {
  chatId: string;
  onBack: () => void;
  onVerify: (contactId: string) => void;
}

const DISAPPEAR_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '30s', value: 30 },
  { label: '5m', value: 300 },
  { label: '1h', value: 3600 },
];

export const ChatThread: React.FC<ChatThreadProps> = ({ chatId, onBack, onVerify }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [contact, setContact] = useState<Contact | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [me, setMe] = useState<UserProfile | null>(null);
  const [inputText, setInputText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [activeTTL, setActiveTTL] = useState(0);
  const [showTTLMenu, setShowTTLMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const init = async () => {
      const user = await authService.getCurrentUser();
      setMe(user);
      const fetchedMessages = await chatService.getMessages(chatId);
      setMessages(fetchedMessages);
      const allChats = await chatService.getChats();
      const activeChat = allChats.find(c => c.id === chatId);
      setChat(activeChat || null);
      setActiveTTL(activeChat?.disappearingTimer || 0);
      const contacts = await chatService.getContacts();
      const otherId = activeChat?.participants.find(p => p !== user?.id);
      setContact(contacts.find(c => c.userId === otherId) || null); 
    };
    init();

    const unsubscribe = chatService.subscribeToMessages(chatId, (newMsg) => {
      setMessages(prev => {
        if (prev.find(m => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });
    return () => unsubscribe();
  }, [chatId]);

  // TTL Purge Interval
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setMessages(prev => prev.filter(m => !m.expiresAt || new Date(m.expiresAt).getTime() > now));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !me) return;
    const userMsgText = inputText.trim();
    setInputText('');
    await chatService.sendMessage(chatId, me.id, userMsgText, 'text', undefined, activeTTL);
  };

  const handleTTLChange = async (val: number) => {
    setActiveTTL(val);
    setShowTTLMenu(false);
    await chatService.updateChatSettings(chatId, { disappearingTimer: val });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !me) return;
    setIsUploading(true);
    try {
      const url = await chatService.uploadMedia(file);
      await chatService.sendMessage(chatId, me.id, '', 'image', url, activeTTL);
    } catch (err) {
      alert("Failed to upload media to vault.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleMute = async () => {
    if (!chat) return;
    const newMute = !chat.isMuted;
    await chatService.updateChatSettings(chatId, { isMuted: newMute });
    setChat({ ...chat, isMuted: newMute });
  };

  return (
    <div className="flex flex-col h-full bg-black relative">
      {/* Thread Header */}
      <header className="flex items-center gap-4 p-5 glass border-b-0 sticky top-0 z-20 shadow-2xl">
        <button onClick={onBack} className="p-2.5 -ml-2 rounded-2xl hover:bg-zinc-800 text-zinc-500 transition-all active:scale-90">
            <ArrowLeft size={22} />
        </button>
        <div className="relative">
            <img src={contact?.avatar} className="w-12 h-12 rounded-2xl object-cover bg-zinc-900 border border-zinc-800" alt="" />
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-[3px] border-black rounded-full ${contact?.isOnline ? 'bg-green-500' : 'bg-zinc-700'}`}></div>
        </div>
        <div className="flex-1 min-w-0">
            <h3 className="font-black text-white truncate flex items-center gap-2 tracking-tight text-[17px]">
              {contact?.displayName || 'Loading...'}
              {contact?.isVerified && <CheckCircle size={14} className="text-blue-500 fill-blue-500/10" />}
            </h3>
            <div className="flex items-center gap-1.5 opacity-60">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Tunnel Secure</p>
                {activeTTL > 0 && <Flame size={10} className="text-orange-500" />}
            </div>
        </div>
        <div className="flex items-center gap-1">
            <button onClick={() => setShowTTLMenu(!showTTLMenu)} className={`p-2.5 rounded-2xl transition-all ${activeTTL > 0 ? 'text-orange-500 bg-orange-500/5' : 'text-zinc-500 hover:bg-zinc-800'}`}>
                <Timer size={20} />
            </button>
            <div className="relative">
                <button onClick={() => setShowMenu(!showMenu)} className="p-2.5 rounded-2xl hover:bg-zinc-800 text-zinc-500 transition-all">
                    <MoreVertical size={22} />
                </button>
                {showMenu && (
                  <div className="absolute right-0 mt-3 w-60 glass rounded-[2rem] shadow-2xl z-30 overflow-hidden animate-scale-in origin-top-right border-zinc-800/80 p-2">
                    <button onClick={() => { setShowMenu(false); onVerify(contact?.userId || ''); }} className="w-full text-left px-5 py-4 text-sm hover:bg-zinc-800 rounded-2xl transition-all flex items-center gap-3 text-zinc-200 font-bold">
                      <Shield size={18} className="text-blue-500" /> Verify Identity
                    </button>
                    <div className="h-px bg-zinc-800/50 mx-2 my-1"></div>
                    <button className="w-full text-left px-5 py-4 text-sm hover:bg-zinc-800 rounded-2xl transition-all text-red-500 font-bold flex items-center gap-3">
                      <Trash2 size={18} /> Wipe Vault
                    </button>
                  </div>
                )}
            </div>
        </div>

        {/* TTL Selector Overlay */}
        {showTTLMenu && (
          <div className="absolute top-20 right-6 glass p-2 rounded-2xl border-zinc-800 shadow-2xl z-[40] animate-scale-in origin-top-right">
            <p className="text-[8px] font-black uppercase tracking-widest text-zinc-600 px-3 py-2">Vaporize After</p>
            {DISAPPEAR_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => handleTTLChange(opt.value)} className={`w-full text-left px-4 py-2 text-xs font-bold rounded-xl transition-colors ${activeTTL === opt.value ? 'bg-orange-500 text-white' : 'hover:bg-zinc-800 text-zinc-400'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 custom-scrollbar relative">
        <div className="flex justify-center mb-8">
            <div className="px-5 py-2.5 glass border-zinc-900 rounded-full flex items-center gap-2.5 text-[10px] font-black text-zinc-500 uppercase tracking-widest animate-fade-in">
                <Lock size={12} className="text-blue-500" /> End-to-End Encrypted
            </div>
        </div>

        {messages.map((msg, idx) => {
          const isMe = msg.senderId === me?.id;
          const remainingSeconds = msg.expiresAt ? Math.max(0, Math.floor((new Date(msg.expiresAt).getTime() - Date.now()) / 1000)) : null;
          
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-scale-in group`} style={{ animationDelay: `${idx % 10 * 30}ms` }}>
                <div className={`max-w-[85%] rounded-[2rem] shadow-xl relative overflow-hidden transition-all duration-300
                    ${isMe ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-[0.5rem]' : 'bg-zinc-900 text-zinc-200 rounded-tl-[0.5rem] border border-zinc-800/50'}`}>
                    
                    {msg.type === 'image' && msg.mediaUrl && (
                      <div className="p-1.5 cursor-pointer" onClick={() => setFullscreenImage(msg.mediaUrl || null)}>
                        <img src={msg.mediaUrl} className="w-full max-h-80 rounded-[1.6rem] object-cover hover:opacity-90" alt="" />
                      </div>
                    )}
                    {msg.body && <div className="px-5 py-4 text-[15px] leading-relaxed font-medium tracking-tight">{msg.body}</div>}
                    
                    {remainingSeconds !== null && remainingSeconds < 60 && (
                      <div className="absolute top-2 right-3 flex items-center gap-1 opacity-40">
                         <Flame size={10} className="animate-pulse" />
                         <span className="text-[9px] font-black">{remainingSeconds}s</span>
                      </div>
                    )}
                </div>
                <div className={`flex items-center gap-2 mt-2 text-[10px] font-black text-zinc-600 uppercase tracking-widest ${isMe ? 'flex-row-reverse mr-1' : 'flex-row ml-1'}`}>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && (msg.status === 'read' ? <CheckCheck size={14} className="text-blue-400" /> : <Check size={14} className="opacity-50" />)}
                </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input */}
      <footer className="p-5 glass border-t-0 backdrop-blur-3xl">
        {isUploading && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/80 flex items-center justify-center gap-3 z-30 animate-fade-in">
            <Loader2 className="animate-spin text-blue-500" />
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Injecting Payload...</span>
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-3">
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-zinc-500 hover:text-white transition-all"><Paperclip size={22} /></button>
            <div className="flex-1">
                <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={activeTTL > 0 ? `Vaporizing in ${DISAPPEAR_OPTIONS.find(o => o.value === activeTTL)?.label}...` : "Encrypted payload..."} className="w-full bg-zinc-900/50 border border-zinc-800 rounded-[1.8rem] py-4 px-6 focus:outline-none transition-all text-white font-medium" />
            </div>
            <button type="submit" disabled={!inputText.trim()} className="p-4 bg-blue-600 rounded-2xl hover:bg-blue-500 text-white shadow-2xl active:scale-90 transition-all disabled:opacity-20"><Send size={22} /></button>
        </form>
      </footer>
    </div>
  );
};
