
import React, { useState, useEffect } from 'react';
import { User, Shield, Bell, Eye, Database, LogOut, ChevronRight, Moon, Trash2, Camera, Smartphone, Radio, Zap, Globe, Sun, Languages } from 'lucide-react';
import { authService } from '../services/authService';
import { UserProfile, Screen, AppTheme, AppLanguage } from '../types';

interface SettingsProps {
  onLogout: () => void;
  onNavigate: (screen: Screen) => void;
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  language: AppLanguage;
  setLanguage: (l: AppLanguage) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onLogout, onNavigate, theme, setTheme, language, setLanguage }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [toggles, setToggles] = useState({
    discovery: true
  });

  useEffect(() => {
    authService.getCurrentUser().then(u => {
      if (u) {
        setUser(u);
        setToggles(prev => ({ ...prev, discovery: u.isDiscoveryEnabled }));
      }
    });
  }, []);

  const handleToggleDiscovery = async (val: boolean) => {
    setToggles(prev => ({ ...prev, discovery: val }));
    try {
      await authService.updateProfile({ isDiscoveryEnabled: val });
    } catch (e) { console.error("Update failed"); }
  };

  const labels = {
    en: { settings: 'Settings', profile: 'Edit Identity', discovery: 'Discovery Protocol', security: 'Account Security', privacy: 'Privacy & Data', danger: 'Danger Zone', logout: 'Logout Session', delete: 'Delete Account', broadcast: 'Broadcast Signal', theme: 'Interface Theme', language: 'App Language', dark: 'Dark Protocol', light: 'Light Aura' },
    ar: { settings: 'الإعدادات', profile: 'تعديل الهوية', discovery: 'بروتوكول الاكتشاف', security: 'أمن الحساب', privacy: 'الخصوصية والبيانات', danger: 'منطقة الخطر', logout: 'تسجيل الخروج', delete: 'حذف الحساب', broadcast: 'بث الإشارة', theme: 'سمة الواجهة', language: 'لغة التطبيق', dark: 'الوضع الداكن', light: 'الوضع المضيء' }
  }[language];

  const ToggleRow = ({ icon: Icon, label, value, onToggle, color = "bg-zinc-900/40", iconColor = "text-zinc-400" }: any) => (
    <div className="flex items-center justify-between w-full p-5 hover:bg-zinc-900/20 transition-all border-b border-zinc-900 last:border-0">
        <div className="flex items-center gap-4">
            <div className={`p-3 ${color} rounded-2xl ${iconColor}`}><Icon size={20} /></div>
            <span className="font-bold text-[15px] text-zinc-200">{label}</span>
        </div>
        <button onClick={() => onToggle(!value)} className={`w-12 h-7 rounded-full relative transition-all duration-300 ${value ? 'bg-blue-600' : 'bg-zinc-800'}`}>
            <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-md ${value ? (language === 'ar' ? 'left-1' : 'right-1') : (language === 'ar' ? 'right-1' : 'left-1')}`} />
        </button>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-black overflow-y-auto custom-scrollbar">
      <header className="p-8 pt-12">
        <h1 className="text-4xl font-black mb-10 tracking-tighter text-white">{labels.settings}</h1>
        
        <div className="p-8 bg-zinc-900/30 rounded-[3rem] border border-zinc-800 flex flex-col items-center text-center relative overflow-hidden glass shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/5 to-transparent" />
            <div className="relative mb-6 group">
                <div className="w-28 h-28 p-1 rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-zinc-900">
                   <img src={user?.avatar} className="w-full h-full rounded-[2.3rem] object-cover border-4 border-black bg-black shadow-2xl" alt="" />
                </div>
                <button onClick={() => onNavigate(Screen.PROFILE_SETUP)} className="absolute -bottom-2 -right-2 p-3 bg-blue-600 rounded-2xl border-4 border-black text-white shadow-2xl active:scale-90 transition-transform"><Camera size={18} /></button>
            </div>
            <div className="flex items-center gap-2 mb-1 z-10">
              <h2 className="text-2xl font-black text-white">{user?.displayName}</h2>
              {user?.isVerified && <Zap size={18} className="text-blue-500 fill-blue-500/10" />}
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-8 z-10">Vault ID: {user?.username}</p>
            <button onClick={() => onNavigate(Screen.PROFILE_SETUP)} className="px-8 py-3 bg-white text-black hover:bg-zinc-200 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest transition-all z-10 active:scale-95">{labels.profile}</button>
        </div>
      </header>

      <div className="p-6 space-y-10 pb-32">
        <section>
            <h3 className="px-5 text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] mb-4">{labels.theme}</h3>
            <div className="bg-zinc-900/20 rounded-[2.5rem] overflow-hidden border border-zinc-900 glass">
                <ToggleRow icon={theme === 'dark' ? Moon : Sun} label={theme === 'dark' ? labels.dark : labels.light} value={theme === 'dark'} onToggle={(v: boolean) => setTheme(v ? 'dark' : 'light')} />
                <button onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} className="flex items-center justify-between w-full p-5 hover:bg-zinc-900/30 transition-all text-left group">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-zinc-900 rounded-2xl text-zinc-500 group-hover:text-blue-500 transition-colors"><Languages size={20} /></div>
                        <span className="font-bold text-[15px] text-zinc-200">{labels.language}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{language === 'en' ? 'English (US)' : 'العربية (Noto)'}</span>
                      <ChevronRight size={16} className="text-zinc-800" />
                    </div>
                </button>
            </div>
        </section>

        <section>
            <h3 className="px-5 text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] mb-4">{labels.discovery}</h3>
            <div className="bg-zinc-900/20 rounded-[2.5rem] overflow-hidden border border-zinc-900 glass">
                <ToggleRow icon={Radio} label={labels.broadcast} iconColor="text-blue-500" color="bg-blue-500/10" value={toggles.discovery} onToggle={handleToggleDiscovery} />
            </div>
        </section>

        <section>
            <h3 className="px-5 text-[10px] font-black text-red-600 uppercase tracking-[0.4em] mb-4">{labels.danger}</h3>
            <div className="bg-zinc-900/20 rounded-[2.5rem] overflow-hidden border border-zinc-900 glass">
                <button onClick={onLogout} className="flex items-center gap-4 w-full p-6 hover:bg-zinc-900/50 transition-all text-left text-orange-500 border-b border-zinc-900">
                    <div className="p-3 bg-orange-500/10 rounded-2xl"><LogOut size={20} /></div>
                    <span className="font-black text-sm uppercase tracking-widest">{labels.logout}</span>
                </button>
                <button onClick={() => onNavigate(Screen.DELETE_ACCOUNT)} className="flex items-center gap-4 w-full p-6 hover:bg-zinc-900/50 transition-all text-left text-red-500">
                    <div className="p-3 bg-red-500/10 rounded-2xl"><Trash2 size={20} /></div>
                    <span className="font-black text-sm uppercase tracking-widest">{labels.delete}</span>
                </button>
            </div>
        </section>
      </div>
    </div>
  );
};
