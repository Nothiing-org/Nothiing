
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInAnonymously,
  signOut, 
  onAuthStateChanged,
  deleteUser,
  User
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  query, 
  collection, 
  where, 
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage, isFirebaseConfigured } from './firebaseConfig';
import { UserProfile } from '../types';

const INTERNAL_DOMAIN = 'nothiing.app';

const ADJECTIVES = ['silent', 'dark', 'hidden', 'echo', 'ghost', 'void', 'cryptic', 'lone', 'azure', 'neon', 'cold', 'pale'];
const NOUNS = ['walker', 'phantom', 'shroud', 'specter', 'vault', 'signal', 'node', 'vector', 'pulse', 'cipher', 'zero', 'void'];

export type AuthObserverState = {
  type: 'unauthenticated' | 'authenticated' | 'loading' | 'error';
  profile: UserProfile | null;
  firebaseUser: User | null;
  error?: string;
  errorCode?: string;
};

export const authService = {
  generateRandomUsername: () => {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${adj}-${noun}-${num}`;
  },

  generateSecureKey: (length = 20) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let retVal = "";
    for (let i = 0; i < length; ++i) {
      retVal += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return retVal;
  },

  refreshVerificationStatus: async (profile: UserProfile): Promise<UserProfile> => {
    if (profile.isVerified && profile.verificationExpiry) {
      const expiry = new Date(profile.verificationExpiry).getTime();
      const now = Date.now();
      
      if (now > expiry) {
        try {
          await updateDoc(doc(db, 'profiles', profile.id), {
            isVerified: false,
            verificationExpiry: null
          });
          return { ...profile, isVerified: false, verificationExpiry: undefined };
        } catch (e) {
          return profile;
        }
      }
    }
    return profile;
  },

  getProfileFromUser: async (user: User): Promise<UserProfile | null> => {
    try {
      const profileDoc = await getDoc(doc(db, 'profiles', user.uid));
      if (profileDoc.exists()) {
        const data = profileDoc.data();
        const profile: UserProfile = {
          id: user.uid,
          username: data.username,
          displayName: data.displayName || data.username,
          avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username}`,
          bio: data.bio,
          accentColor: data.accentColor,
          isAnonymous: data.isAnonymous,
          publicKey: data.publicKey,
          createdAt: data.createdAt,
          isDiscoveryEnabled: data.isDiscoveryEnabled !== undefined ? data.isDiscoveryEnabled : true,
          isVerified: data.isVerified || false,
          verificationExpiry: data.verificationExpiry || null,
          hasGeneratedAvatar: data.hasGeneratedAvatar || false
        };
        
        return await authService.refreshVerificationStatus(profile);
      } else {
        // Document missing but auth exists. Attempt to initialize or provide temporary profile
        const isActuallyAnonymous = user.isAnonymous;
        const tempUsername = user.displayName?.split(' ')[0].toLowerCase() || authService.generateRandomUsername();
        
        const profile: UserProfile = {
          id: user.uid,
          username: tempUsername,
          displayName: user.displayName || 'Vault User',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${tempUsername}`,
          accentColor: '#3b82f6',
          isAnonymous: isActuallyAnonymous,
          publicKey: 'ghost-key-' + Math.random().toString(36).substr(2, 5),
          createdAt: new Date().toISOString(),
          isDiscoveryEnabled: true
        };

        // Try to persist it
        try {
          await setDoc(doc(db, 'profiles', user.uid), profile);
          return profile;
        } catch (setErr) {
          // If we can't persist, return the transient profile so the user isn't blocked
          console.warn("Could not persist profile. Operating in restricted memory mode.");
          return profile;
        }
      }
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        // If rules block the specific doc read, it's a fatal permission issue
        throw new Error("Missing or insufficient permissions in Firestore Rules.");
      }
      throw e;
    }
  },

  subscribeToAuth: (callback: (state: AuthObserverState) => void) => {
    if (!isFirebaseConfigured()) {
      callback({ type: 'error', profile: null, firebaseUser: null, error: 'firebase-not-configured' });
      return () => {};
    }
    
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        callback({ type: 'loading', profile: null, firebaseUser: user });
        try {
          const profile = await authService.getProfileFromUser(user);
          if (profile) {
            callback({ type: 'authenticated', profile, firebaseUser: user });
          } else {
            callback({ type: 'unauthenticated', profile: null, firebaseUser: null });
          }
        } catch (e: any) {
          callback({ 
            type: 'error', 
            profile: null, 
            firebaseUser: user, 
            error: e.message || "Vault connection interrupted.",
            errorCode: e.code === 'permission-denied' ? 'permission-denied' : 'auth/unknown' 
          });
        }
      } else {
        callback({ type: 'unauthenticated', profile: null, firebaseUser: null });
      }
    }, (error: any) => {
      callback({ type: 'error', profile: null, firebaseUser: null, error: error.message, errorCode: error.code });
    });
  },

  getCurrentUser: async (): Promise<UserProfile | null> => {
    const user = auth.currentUser;
    if (user) return authService.getProfileFromUser(user);
    return null;
  },

  getCurrentUserSync: () => {
    return auth.currentUser;
  },

  isUsernameAvailable: async (username: string): Promise<boolean> => {
    try {
      const q = query(collection(db, 'profiles'), where('username', '==', username.toLowerCase()));
      const snapshot = await getDocs(q);
      return snapshot.empty;
    } catch (e) {
      return true; // Assume available if we can't check
    }
  },

  signupAnonymous: async (username: string, password?: string, isGhost: boolean = false): Promise<UserProfile> => {
    try {
      let userCredential;
      if (isGhost) {
        userCredential = await signInAnonymously(auth);
      } else {
        const vaultPassword = password || authService.generateSecureKey(32);
        const email = `${username.toLowerCase()}@${INTERNAL_DOMAIN}`;
        userCredential = await createUserWithEmailAndPassword(auth, email, vaultPassword);
      }

      const user = userCredential.user;
      const profile: UserProfile = {
        id: user.uid,
        username: isGhost ? `ghost-${user.uid.substring(0, 5)}` : username.toLowerCase(),
        displayName: isGhost ? 'Ghost User' : username,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        accentColor: isGhost ? '#64748b' : '#3b82f6',
        isAnonymous: true,
        publicKey: 'local-gen-' + Math.random().toString(36).substr(2, 5),
        createdAt: new Date().toISOString(),
        isDiscoveryEnabled: !isGhost
      };

      await setDoc(doc(db, 'profiles', user.uid), profile);
      return profile;
    } catch (error: any) {
      throw error;
    }
  },

  login: async (usernameOrEmail: string, password?: string): Promise<UserProfile | null> => {
    const email = usernameOrEmail.includes('@') 
        ? usernameOrEmail 
        : `${usernameOrEmail.toLowerCase()}@${INTERNAL_DOMAIN}`;

    try {
      await signInWithEmailAndPassword(auth, email, password || 'anonymous_vault_key_123');
      return authService.getCurrentUser();
    } catch (error: any) {
      throw error;
    }
  },

  logout: async () => {
    await signOut(auth);
  },

  deleteCurrentAccount: async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await deleteDoc(doc(db, 'profiles', user.uid));
      // Cleanup cleanup...
      await signOut(auth);
      await deleteUser(user);
    } catch (e) {
      await signOut(auth);
    }
  },

  uploadAvatar: async (userId: string, file: File): Promise<string> => {
    const avatarRef = ref(storage, `avatars/${userId}_${Date.now()}`);
    await uploadBytes(avatarRef, file);
    return await getDownloadURL(avatarRef);
  },

  updateProfile: async (updates: Partial<UserProfile>): Promise<UserProfile> => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("No user logged in");
    
    await updateDoc(doc(db, 'profiles', currentUser.uid), updates);
    return (await authService.getCurrentUser())!;
  }
};
