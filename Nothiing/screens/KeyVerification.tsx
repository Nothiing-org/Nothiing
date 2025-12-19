
import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, QrCode, Smartphone, Check } from 'lucide-react';
import { chatService } from '../services/chatService';
import { Contact } from '../types';

interface KeyVerificationProps {
  contactId: string;
  onBack: () => void;
}

export const KeyVerification: React.FC<KeyVerificationProps> = ({ contactId, onBack }) => {
  const [contact, setContact] = useState<Contact | null>(null);
  const [safetyNumber, setSafetyNumber] = useState('');

  useEffect(() => {
    chatService.getContacts().then(contacts => {
      const c = contacts.find(item => item.userId === contactId) || contacts[0];
      setContact(c);
      // Mock safety number generation
      setSafetyNumber("1234 5678 9012 3456 7890 1234");
    });
  }, [contactId]);

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 p-8">
      <button onClick={onBack} className="p-2 -ml-2 w-fit rounded-full hover:bg-zinc-900 text-zinc-400 mb-8">
        <ArrowLeft size={24} />
      </button>

      <div className="flex-1 flex flex-col items-center">
        <div className="relative mb-6">
          <img src={contact?.avatar} className="w-20 h-20 rounded-3xl object-cover border-4 border-zinc-900" alt="" />
          <div className="absolute -bottom-2 -right-2 bg-zinc-950 p-1 rounded-xl border border-zinc-900">
            <ShieldCheck size={20} className="text-blue-500" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-2">Verify Contact</h2>
        <p className="text-zinc-500 text-center text-sm max-w-xs mb-10">
          Compare the safety numbers below with <strong>{contact?.displayName}</strong>'s device. If they match, your connection is 100% secure.
        </p>

        <div className="w-full bg-zinc-900/50 border border-zinc-900 rounded-3xl p-6 mb-10">
          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest text-center mb-6">Safety Number</p>
          <div className="grid grid-cols-2 gap-4 text-center">
             {safetyNumber.split(' ').map((chunk, i) => (
               <span key={i} className="text-xl font-mono font-bold tracking-widest text-zinc-300">{chunk}</span>
             ))}
          </div>
        </div>

        <div className="w-full space-y-4">
          <button className="w-full flex items-center justify-between p-4 bg-zinc-900 hover:bg-zinc-800 rounded-2xl transition-all">
            <div className="flex items-center gap-4">
              <QrCode className="text-blue-500" size={24} />
              <div className="text-left">
                <p className="font-bold text-sm">Scan QR Code</p>
                <p className="text-xs text-zinc-500">Quickly verify this contact</p>
              </div>
            </div>
            <ArrowLeft className="rotate-180 text-zinc-700" size={18} />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-zinc-900 hover:bg-zinc-800 rounded-2xl transition-all">
            <div className="flex items-center gap-4">
              <Smartphone className="text-zinc-400" size={24} />
              <div className="text-left">
                <p className="font-bold text-sm">Mark as Verified</p>
                <p className="text-xs text-zinc-500">I have manually compared keys</p>
              </div>
            </div>
            <div className="p-1.5 bg-green-500/10 text-green-500 rounded-lg">
                <Check size={16} />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
