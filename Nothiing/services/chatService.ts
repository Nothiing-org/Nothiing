
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  limit,
  deleteDoc,
  writeBatch,
  Timestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from './firebaseConfig';
import { Chat, Message, Contact } from '../types';

export const chatService = {
  getChats: async (): Promise<Chat[]> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return [];

    try {
      const q = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', currentUser.uid)
      );

      const snapshot = await getDocs(q);
      const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

      return await Promise.all(chats.map(async (chat: any) => {
        try {
          const msgQ = query(
            collection(db, 'messages'),
            where('chatId', '==', chat.id),
            orderBy('timestamp', 'desc'),
            limit(1)
          );
          const msgSnapshot = await getDocs(msgQ);
          const lastMsg = msgSnapshot.docs.length > 0 ? { id: msgSnapshot.docs[0].id, ...msgSnapshot.docs[0].data() } as Message : undefined;

          return {
            id: chat.id,
            participants: chat.participants,
            unreadCount: 0,
            isLocked: chat.isLocked || false,
            isPinned: chat.isPinned || false,
            isMuted: chat.isMuted || false,
            disappearingTimer: chat.disappearingTimer || 0,
            lastMessage: lastMsg
          };
        } catch (e) {
          // If we can't get messages for one chat, return basic chat info
          return {
            id: chat.id,
            participants: chat.participants,
            unreadCount: 0,
            isLocked: chat.isLocked || false,
            isPinned: chat.isPinned || false,
            isMuted: chat.isMuted || false,
            disappearingTimer: chat.disappearingTimer || 0,
          };
        }
      }));
    } catch (e: any) {
      console.warn("Permission restricted for broad chat query. Check Firestore rules.");
      return [];
    }
  },

  deleteChat: async (chatId: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'chats', chatId));
      const msgQ = query(collection(db, 'messages'), where('chatId', '==', chatId));
      const snapshot = await getDocs(msgQ);
      const batch = writeBatch(db);
      snapshot.docs.forEach(d => batch.delete(d.ref));
      await batch.commit();
    } catch (e: any) {
      console.error("Vault Error [deleteChat]:", e.message);
      throw e;
    }
  },

  getMessages: async (chatId: string): Promise<Message[]> => {
    try {
      const q = query(
        collection(db, 'messages'),
        where('chatId', '==', chatId)
      );
      const snapshot = await getDocs(q);
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      
      const now = new Date().getTime();
      return msgs
        .filter(m => !m.expiresAt || new Date(m.expiresAt).getTime() > now)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    } catch (e: any) {
      console.error("Vault Error [getMessages]:", e.message);
      return [];
    }
  },

  uploadMedia: async (file: File): Promise<string> => {
    const fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `media/${fileName}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  },

  sendMessage: async (chatId: string, senderId: string, body: string, type: 'text' | 'image' = 'text', mediaUrl?: string, ttlSeconds?: number): Promise<Message> => {
    const timestamp = new Date().toISOString();
    let expiresAt = null;
    
    if (ttlSeconds && ttlSeconds > 0) {
      const expDate = new Date();
      expDate.setSeconds(expDate.getSeconds() + ttlSeconds);
      expiresAt = expDate.toISOString();
    }

    const messageData = {
      chatId,
      senderId,
      type,
      body,
      mediaUrl: mediaUrl || null,
      timestamp,
      expiresAt,
      status: 'sent'
    };

    const docRef = await addDoc(collection(db, 'messages'), messageData);
    return { id: docRef.id, ...messageData } as Message;
  },

  subscribeToMessages: (chatId: string, callback: (msg: Message) => void) => {
    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId)
    );

    return onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          if (data.expiresAt && new Date(data.expiresAt).getTime() < Date.now()) return;
          callback({ id: change.doc.id, ...data } as Message);
        }
      });
    }, (error) => {
      console.warn("Message subscription restricted by permissions.");
    });
  },

  getContacts: async (): Promise<Contact[]> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return [];

    try {
      const q = query(
        collection(db, 'contacts'),
        where('ownerId', '==', currentUser.uid)
      );

      const snapshot = await getDocs(q);
      
      const contacts = await Promise.all(
        snapshot.docs
          .filter(doc => doc.data().status === 'accepted') 
          .map(async (cDoc) => {
            const data = cDoc.data();
            try {
              const profileDoc = await getDoc(doc(db, 'profiles', data.contactId));
              const pData = profileDoc.data();
              if (!pData) return null;
              return {
                id: cDoc.id,
                userId: data.contactId,
                username: pData.username,
                displayName: pData.displayName || pData.username,
                avatar: pData.avatar,
                isVerified: pData.isVerified || false,
                status: data.status
              } as Contact;
            } catch (e) {
              return null;
            }
          })
      );

      return contacts.filter((c): c is Contact => c !== null);
    } catch (e: any) {
      console.warn("Permission restricted for contacts query.");
      return [];
    }
  },

  searchUsers: async (queryStr: string): Promise<Contact[]> => {
    const currentUser = auth.currentUser;
    if (!queryStr) return [];

    try {
      if (queryStr.toLowerCase() === 'giveaways-secret') {
        return [{
          id: 'bot-id-secret',
          userId: 'bot-id-secret',
          username: 'giveaways-secret',
          displayName: 'Giveaway Master',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=secret',
          isVerified: true,
          status: 'pending'
        } as Contact];
      }

      // broad search often causes permission errors if not explicitly allowed on the collection
      const q = query(
        collection(db, 'profiles'),
        where('username', '>=', queryStr.toLowerCase()),
        where('username', '<=', queryStr.toLowerCase() + '\uf8ff'),
        limit(10)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs
        .filter(doc => doc.id !== currentUser?.uid)
        .map(doc => {
          const p = doc.data();
          return {
            id: doc.id,
            userId: doc.id,
            username: p.username,
            displayName: p.displayName || p.username,
            avatar: p.avatar,
            isVerified: p.isVerified || false,
            status: 'pending'
          } as Contact;
        });
    } catch (e: any) {
      console.warn("Search restricted. Directory discovery is disabled in this vault.");
      return [];
    }
  },

  updateChatSettings: async (chatId: string, updates: Partial<Chat>): Promise<void> => {
    await updateDoc(doc(db, 'chats', chatId), updates);
  },

  getPendingRequests: async (): Promise<Contact[]> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return [];

    try {
      const q = query(
        collection(db, 'contacts'),
        where('contactId', '==', currentUser.uid),
        where('status', '==', 'pending')
      );

      const snapshot = await getDocs(q);
      const requests = await Promise.all(
        snapshot.docs.map(async (cDoc) => {
          const data = cDoc.data();
          try {
            const profileDoc = await getDoc(doc(db, 'profiles', data.ownerId));
            const pData = profileDoc.data();
            if (!pData) return null;
            return {
              id: cDoc.id,
              userId: data.ownerId,
              username: pData.username,
              displayName: pData.displayName || pData.username,
              avatar: pData.avatar,
              isVerified: pData.isVerified || false,
              status: 'pending'
            } as Contact;
          } catch (e) { return null; }
        })
      );

      return requests.filter((c): c is Contact => c !== null);
    } catch (e: any) {
      return [];
    }
  },

  getSuggestedUsers: async (): Promise<Contact[]> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return [];

    try {
      const q = query(
        collection(db, 'profiles'),
        where('isDiscoveryEnabled', '==', true),
        limit(20)
      );

      const snapshot = await getDocs(q);
      const existingContacts = await chatService.getContacts();
      const existingIds = new Set(existingContacts.map(c => c.userId));
      existingIds.add(currentUser.uid);

      return snapshot.docs
        .filter(doc => !existingIds.has(doc.id))
        .map(doc => {
          const p = doc.data();
          return {
            id: doc.id,
            userId: doc.id,
            username: p.username,
            displayName: p.displayName || p.username,
            avatar: p.avatar,
            isVerified: p.isVerified || false,
            status: 'pending'
          } as Contact;
        })
        .slice(0, 5);
    } catch (e: any) {
      // Return empty if directory discovery is restricted
      return [];
    }
  },

  sendContactRequest: async (targetUserId: string): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const q = query(
        collection(db, 'contacts'),
        where('ownerId', '==', currentUser.uid),
        where('contactId', '==', targetUserId)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) return;

      await addDoc(collection(db, 'contacts'), {
        ownerId: currentUser.uid,
        contactId: targetUserId,
        status: 'pending',
        timestamp: new Date().toISOString()
      });
    } catch (e: any) {
      console.error("Vault Error [sendContactRequest]:", e.message);
      throw e;
    }
  },

  respondToRequest: async (senderUserId: string, action: 'accept' | 'decline'): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const q = query(
        collection(db, 'contacts'),
        where('ownerId', '==', senderUserId),
        where('contactId', '==', currentUser.uid),
        where('status', '==', 'pending')
      );
      const snapshot = await getDocs(q);
      if (snapshot.empty) return;

      const contactDoc = snapshot.docs[0];
      const batch = writeBatch(db);

      if (action === 'accept') {
        batch.update(contactDoc.ref, { status: 'accepted' });
        
        const newRef = doc(collection(db, 'contacts'));
        batch.set(newRef, {
          ownerId: currentUser.uid,
          contactId: senderUserId,
          status: 'accepted',
          timestamp: new Date().toISOString()
        });

        const chatQ = query(
          collection(db, 'chats'),
          where('participants', 'array-contains', currentUser.uid)
        );
        const chatSnapshot = await getDocs(chatQ);
        const chatExists = chatSnapshot.docs.some(d => d.data().participants.includes(senderUserId));
        
        if (!chatExists) {
          const chatRef = doc(collection(db, 'chats'));
          batch.set(chatRef, {
            participants: [currentUser.uid, senderUserId],
            createdAt: new Date().toISOString()
          });
        }
      } else {
        batch.delete(contactDoc.ref);
      }

      await batch.commit();
    } catch (e: any) {
      console.error("Vault Error [respondToRequest]:", e.message);
      throw e;
    }
  }
};
