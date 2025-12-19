
import React from 'react';
import { MessageSquare, Users, Settings as SettingsIcon } from 'lucide-react';
import { Screen } from '../types';

interface MainLayoutProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ activeScreen, onNavigate }) => {
  const tabs = [
    { id: Screen.CHATS, icon: MessageSquare, label: 'Chats' },
    { id: Screen.CONTACTS, icon: Users, label: 'People' },
    { id: Screen.SETTINGS, icon: SettingsIcon, label: 'Vault' },
  ];

  return (
    <nav className="flex items-center justify-around h-20 glass border-t-0 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.5)] px-6">
      {tabs.map(({ id, icon: Icon, label }) => {
        const isActive = activeScreen === id;
        return (
          <button 
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 group relative
              ${isActive ? 'text-blue-500 scale-110' : 'text-zinc-600 hover:text-zinc-400'}`}
          >
            <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-blue-500/10' : 'group-hover:bg-zinc-800/50'}`}>
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span className={`text-[10px] font-bold tracking-widest uppercase transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-0 -translate-y-1'}`}>
              {label}
            </span>
            {isActive && (
              <div className="absolute -bottom-4 w-1 h-1 bg-blue-500 rounded-full blur-[1px]"></div>
            )}
          </button>
        );
      })}
    </nav>
  );
};
