
import React, { useState } from 'react';
import { ArrowLeft, AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteAccountProps {
  onBack: () => void;
  onDeleted: () => void;
}

export const DeleteAccount: React.FC<DeleteAccountProps> = ({ onBack, onDeleted }) => {
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirmText !== 'DELETE') return;
    setIsDeleting(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 2000));
    onDeleted();
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 p-8">
      <button onClick={onBack} className="p-2 -ml-2 w-fit rounded-full hover:bg-zinc-900 text-zinc-400 mb-8">
        <ArrowLeft size={24} />
      </button>

      <div className="flex-1">
        <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mb-6">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-3xl font-bold mb-6">Delete Account?</h2>
        
        <div className="space-y-4 mb-12">
          <p className="text-zinc-400 font-medium">This is permanent and cannot be undone.</p>
          <ul className="space-y-3">
            {[
              "All your messages will be wiped.",
              "Your contacts will be removed.",
              "Your identity will be permanently deleted.",
              "No one can recover your data."
            ].map((item, i) => (
              <li key={i} className="flex gap-3 text-sm text-zinc-500 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-800 mt-1.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <label className="text-xs uppercase font-bold text-zinc-600 px-1">Type "DELETE" to confirm</label>
          <input 
            type="text" 
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE" 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 px-4 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={onBack}
          className="flex-1 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-2xl font-bold transition-all"
        >
          Cancel
        </button>
        <button 
          onClick={handleDelete}
          disabled={confirmText !== 'DELETE' || isDeleting}
          className="flex-1 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold transition-all disabled:opacity-30 disabled:grayscale"
        >
          {isDeleting ? 'Deleting...' : 'Delete Forever'}
        </button>
      </div>
    </div>
  );
};
