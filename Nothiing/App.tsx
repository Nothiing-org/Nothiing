
import React, { useState, useEffect } from 'react';
import { Welcome } from './screens/Welcome';
import { AuthFlow } from './screens/AuthFlow';
import { MainLayout } from './components/MainLayout';
import { ChatList } from './screens/ChatList';
import { ChatThread } from './screens/ChatThread';
import { ContactsList } from './screens/ContactsList';
import { ContactRequests } from './screens/ContactRequests';
import { AddContact } from './screens/AddContact';
import { Settings } from './screens/Settings';
import { ProfileSetup } from './screens/ProfileSetup';
import { DeleteAccount } from './screens/DeleteAccount';
import { KeyVerification } from './screens/KeyVerification';
import { PrivacyAudit } from './screens/PrivacyAudit';
import { NotFound } from './screens/NotFound';
import { UserProfile, AuthState, Screen, AppTheme, AppLanguage } from './types';
import { authService, AuthObserverState } from './services/authService';
import { ShieldAlert, Lock, AlertCircle, RefreshCw, WifiOff, Terminal, Bomb, Shield, Zap } from 'lucide-react';

export enum AuthMode {
  SIGNUP = 'signup',
  LOGIN = 'login',
  RESTORE = 'restore'
}

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  const [theme, setTheme] = useState<AppTheme>('dark');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [currentScreen, setCurrentScreen] = useState<Screen | string>(Screen.WELCOME);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [addContactInitialTab, setAddContactInitialTab] = useState<'search' | 'qr'>('search');
  const [configError, setConfigError] = useState<{code: string, message: string} | null>(null);
  const [isWiping, setIsWiping] = useState(false);

  // Sync Theme/Lang to DOM
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    body.classList.remove('rtl');
    if (language === 'ar') body.classList.add('rtl');
    body.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [theme, language]);

  // Ghost Expiration Monitor
  useEffect(() => {
    if (!authState.isAuthenticated || !authState.user?.isAnonymous) return;
    const interval = setInterval(async () => {
      const createdAt = new Date(authState.user!.createdAt).getTime();
      const diffSeconds = Math.floor((Date.now() - createdAt) / 1000);
      if (diffSeconds >= 600) {
        clearInterval(interval);
        handleAutoDestruct();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [authState.isAuthenticated, authState.user]);

  const handleAutoDestruct = async () => {
    setIsWiping(true);
    try {
      await authService.deleteCurrentAccount();
    } catch (e) {
      await authService.logout();
    } finally {
      setIsWiping(false);
      setAuthState({ isAuthenticated: false, user: null, loading: false });
      setCurrentScreen(Screen.WELCOME);
      alert(language === 'ar' ? "انتهت الجلسة: تم محو حساب الشبح وجميع البيانات المرتبطة." : "Session Expired: Ghost account purged from the vault.");
    }
  };

  useEffect(() => {
    const unsubscribe = authService.subscribeToAuth((state: AuthObserverState) => {
      if (state.type === 'error') {
        setConfigError({ code: state.errorCode || 'unknown', message: state.error || 'System interrupt.' });
        setAuthState(prev => ({ ...prev, loading: false }));
        return;
      }

      if (state.type === 'authenticated' && state.profile) {
        setAuthState({ isAuthenticated: true, user: state.profile, loading: false });
        setConfigError(null);
        setCurrentScreen(prev => {
          if ([Screen.WELCOME, AuthMode.SIGNUP, AuthMode.LOGIN, AuthMode.RESTORE].includes(prev as any)) {
            return Screen.CHATS;
          }
          return prev;
        });
      } else if (state.type === 'loading') {
        setAuthState(prev => ({ ...prev, loading: true }));
      } else if (state.type === 'unauthenticated') {
        setAuthState({ isAuthenticated: false, user: null, loading: false });
        setCurrentScreen(prev => {
          if (![Screen.WELCOME, AuthMode.SIGNUP, AuthMode.LOGIN, AuthMode.RESTORE].includes(prev as any)) {
            return Screen.WELCOME;
          }
          return prev;
        });
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const setVh = () => {
      let vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    setVh();
    window.addEventListener('resize', setVh);
    return () => window.removeEventListener('resize', setVh);
  }, []);

  const handleAuthSuccess = (user: UserProfile) => {
    setAuthState({ isAuthenticated: true, user, loading: false });
    setCurrentScreen(Screen.CHATS);
  };

  const handleLogout = async () => {
    await authService.logout();
    setAuthState({ isAuthenticated: false, user: null, loading: false });
    setCurrentScreen(Screen.WELCOME);
  };

  const handleSimulatedSession = () => {
    const mockUser: UserProfile = {
      id: 'mock-user-id',
      username: 'sandbox-ghost',
      displayName: 'Sandbox User',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sandbox',
      accentColor: '#3b82f6',
      isAnonymous: true,
      publicKey: 'mock-key-' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      isDiscoveryEnabled: false
    };
    setConfigError(null);
    setAuthState({ isAuthenticated: true, user: mockUser, loading: false });
    setCurrentScreen(Screen.CHATS);
  };

  const forceInitializeProfile = async () => {
    const firebaseUser = authService.getCurrentUserSync();
    if (!firebaseUser) return;
    try {
      const profile = await authService.getProfileFromUser(firebaseUser);
      if (profile) {
        setAuthState({ isAuthenticated: true, user: profile, loading: false });
        setConfigError(null);
        setCurrentScreen(Screen.CHATS);
      }
    } catch (e) {
      alert("Still blocked. Verify Firebase Security Rules allow 'allow read, write: if request.auth != null;' for the profiles collection.");
    }
  };

  if (isWiping) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-center p-10">
        <div className="w-24 h-24 bg-red-600/10 rounded-[2.5rem] flex items-center justify-center mb-8 relative">
          <Bomb size={48} className="text-red-500 animate-bounce" />
          <div className="absolute inset-0 border-2 border-red-500/20 rounded-[2.5rem] animate-ping" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tighter mb-4">Nuclear Wipe</h1>
        <p className="text-zinc-500 text-sm font-medium tracking-widest uppercase">Purging encrypted data...</p>
      </div>
    );
  }

  if (configError) {
    const isPermissionError = configError.code === 'permission-denied';
    const isNetworkError = configError.code === 'auth/network-request-failed';
    
    return (
      <div className="w-full h-full bg-black flex flex-col items-center justify-center p-8 text-center animate-fade-in overflow-y-auto">
        <div className="absolute inset-0 scanning-effect opacity-10 pointer-events-none" />
        <div className={`w-20 h-20 rounded-[2.2rem] flex items-center justify-center mb-10 shadow-2xl ${isPermissionError ? 'bg-orange-600/10 border border-orange-500/20' : 'bg-red-600/10 border border-red-500/20'}`}>
          {isPermissionError ? <ShieldAlert size={40} className="text-orange-500" /> : isNetworkError ? <WifiOff size={40} className="text-red-500" /> : <AlertCircle size={40} className="text-red-500" />}
        </div>
        <h1 className="text-3xl font-black tracking-tighter mb-4 text-white">
          {isPermissionError ? "Vault Restricted" : isNetworkError ? "Signal Interrupted" : "System Error"}
        </h1>
        <p className="text-zinc-500 text-sm font-medium mb-12 max-w-xs leading-relaxed">
          {isPermissionError 
            ? "Your vault project rules are rejecting this connection. Your Auth is valid, but Firestore is locked." 
            : "The encryption tunnel couldn't be established. Check your network or project config."}
        </p>
        <div className="flex flex-col gap-4 w-full max-w-sm">
          {isPermissionError && (
             <button onClick={forceInitializeProfile} className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl flex items-center justify-center gap-3 active:scale-95">
                <Zap size={16} /> Force Initialize Profile
             </button>
          )}
          <button onClick={() => window.location.reload()} className="w-full py-5 bg-white text-black rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl flex items-center justify-center gap-3 active:scale-95">
            <RefreshCw size={16} /> Re-establish Link
          </button>
          <button onClick={handleSimulatedSession} className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-3xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-zinc-800">
            <Terminal size={14} /> Simulated Session (Sandbox)
          </button>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    if (!authState.isAuthenticated) {
      switch (currentScreen) {
        case Screen.WELCOME:
          return <Welcome onGetStarted={() => setCurrentScreen(AuthMode.SIGNUP)} onLogin={() => setCurrentScreen(AuthMode.LOGIN)} onRestore={() => setCurrentScreen(AuthMode.RESTORE)} />;
        case AuthMode.SIGNUP:
        case AuthMode.LOGIN:
        case AuthMode.RESTORE:
          return <AuthFlow mode={currentScreen as any} onAuthSuccess={handleAuthSuccess} onBack={() => setCurrentScreen(Screen.WELCOME)} onError={(code, message) => setConfigError({ code, message })} />;
        default:
          return <Welcome onGetStarted={() => setCurrentScreen(AuthMode.SIGNUP)} onLogin={() => setCurrentScreen(AuthMode.LOGIN)} onRestore={() => setCurrentScreen(AuthMode.RESTORE)} />;
      }
    }

    switch (currentScreen) {
      case Screen.PROFILE_SETUP:
        return <ProfileSetup onComplete={() => setCurrentScreen(Screen.CHATS)} />;
      case Screen.CHATS:
        return <ChatList onChatSelect={(id) => { setActiveChatId(id); setCurrentScreen(Screen.CHAT_THREAD); }} onAddContact={(tab) => { setAddContactInitialTab(tab || 'search'); setCurrentScreen(Screen.ADD_CONTACT); }} onNavigate={(screen) => setCurrentScreen(screen)} />;
      case Screen.CHAT_THREAD:
        return activeChatId ? <ChatThread chatId={activeChatId} onBack={() => setCurrentScreen(Screen.CHATS)} onVerify={(contactId) => { setActiveContactId(contactId); setCurrentScreen(Screen.KEY_VERIFICATION); }} /> : null;
      case Screen.CONTACTS:
        return <ContactsList onStartChat={(id) => { setActiveChatId(id); setCurrentScreen(Screen.CHAT_THREAD); }} onAddContact={(tab) => { setAddContactInitialTab(tab || 'search'); setCurrentScreen(Screen.ADD_CONTACT); }} onViewRequests={() => setCurrentScreen(Screen.CONTACT_REQUESTS)} />;
      case Screen.CONTACT_REQUESTS:
        return <ContactRequests onBack={() => setCurrentScreen(Screen.CONTACTS)} />;
      case Screen.ADD_CONTACT:
        return <AddContact initialTab={addContactInitialTab} onBack={() => setCurrentScreen(Screen.CONTACTS)} />;
      case Screen.SETTINGS:
        return <Settings onLogout={handleLogout} onNavigate={(screen) => setCurrentScreen(screen)} theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} />;
      case Screen.DELETE_ACCOUNT:
        return <DeleteAccount onBack={() => setCurrentScreen(Screen.SETTINGS)} onDeleted={handleLogout} />;
      case Screen.KEY_VERIFICATION:
        return <KeyVerification contactId={activeContactId || ''} onBack={() => setCurrentScreen(Screen.CHAT_THREAD)} />;
      case Screen.PRIVACY_AUDIT:
        return <PrivacyAudit onBack={() => setCurrentScreen(Screen.CHATS)} />;
      default:
        return <NotFound onBack={() => setCurrentScreen(Screen.CHATS)} />;
    }
  };

  const showNav = authState.isAuthenticated && ![Screen.CHAT_THREAD, Screen.PROFILE_SETUP, Screen.DELETE_ACCOUNT, Screen.ADD_CONTACT, Screen.KEY_VERIFICATION, Screen.CONTACT_REQUESTS, Screen.PRIVACY_AUDIT, Screen.NOT_FOUND].includes(currentScreen as Screen);

  return (
    <div className={`w-full bg-zinc-950 overflow-hidden relative flex flex-col mx-auto ${language === 'ar' ? 'font-arabic' : 'font-sans'}`} style={{ height: 'calc(var(--vh, 1vh) * 100)' }}>
      <main className="flex-1 flex flex-col h-full overflow-hidden">{renderScreen()}</main>
      {showNav && <MainLayout activeScreen={currentScreen as Screen} onNavigate={(screen) => setCurrentScreen(screen)} />}
    </div>
  );
};

export default App;
