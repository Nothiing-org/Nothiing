
export enum Screen {
  WELCOME = 'welcome',
  SIGNUP = 'signup',
  LOGIN = 'login',
  CHATS = 'chats',
  CHAT_THREAD = 'chat_thread',
  CONTACTS = 'contacts',
  CONTACT_REQUESTS = 'contact_requests',
  ADD_CONTACT = 'add_contact',
  SETTINGS = 'settings',
  PROFILE_SETUP = 'profile_setup',
  DELETE_ACCOUNT = 'delete_account',
  KEY_VERIFICATION = 'key_verification',
  PRIVACY_AUDIT = 'privacy_audit',
  NOT_FOUND = 'not_found'
}

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'en' | 'ar';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio?: string;
  accentColor: string;
  isAnonymous: boolean;
  publicKey: string;
  createdAt: string;
  isDiscoveryEnabled: boolean;
  isVerified?: boolean;
  verificationExpiry?: string;
  hasGeneratedAvatar?: boolean; // AI usage limit: one image forever
  uiPreference?: string; // AI personalized vibe
  themePreference?: AppTheme;
  languagePreference?: AppLanguage;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  loading: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: 'text' | 'image';
  body: string; 
  mediaUrl?: string; 
  timestamp: string;
  expiresAt?: string; 
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface Chat {
  id: string;
  participants: string[]; 
  lastMessage?: Message;
  unreadCount: number;
  isLocked: boolean;
  isPinned: boolean;
  isMuted?: boolean;
  disappearingTimer?: number; 
}

export interface Contact {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  isVerified: boolean;
  status: 'pending' | 'accepted' | 'blocked';
  isOnline?: boolean;
}
