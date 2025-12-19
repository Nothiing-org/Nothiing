
import React, { useState } from 'react';
import { ArrowLeft, Delete, ShieldCheck } from 'lucide-react';

interface PINSetupProps {
  onBack: () => void;
}

export const PINSetup: React.FC<PINSetupProps> = ({ onBack }) => {
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');

  const handlePress = (num: string) => {
    if (pin.length >= 4) return;
    const newPin = pin + num;
    setPin(newPin);
    setError('');

    if (newPin.length === 4) {
      setTimeout(() => {
        if (step === 'create') {
          setFirstPin(newPin);
          setPin('');
          setStep('confirm');
        } else {
          if (newPin === firstPin) {
            // Logic to save PIN
            onBack();
          } else {
            setError("PINs don't match. Try again.");
            setPin('');
          }
        }
      }, 300);
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 p-8">
      <button onClick={onBack} className="p-2 -ml-2 w-fit rounded-full hover:bg-zinc-900 text-zinc-400 mb-12">
        <ArrowLeft size={24} />
      </button>

      <div className="flex-1 flex flex-col items-center">
        <div className="w-16 h-16 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center mb-6">
          <ShieldCheck size={32} />
        </div>
        <h2 className="text-3xl font-bold mb-2">
          {step === 'create' ? 'Create PIN' : 'Confirm PIN'}
        </h2>
        <p className="text-zinc-500 text-center mb-12">
          {step === 'create' 
            ? 'Set a 4-digit PIN to secure your app.' 
            : 'Re-enter your PIN to confirm it.'}
        </p>

        <div className="flex gap-4 mb-4">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full transition-all duration-300 ${pin.length > i ? 'bg-blue-500 scale-125' : 'bg-zinc-800'}`}
            />
          ))}
        </div>
        
        {error && <p className="text-red-500 text-sm font-medium mb-4 animate-bounce">{error}</p>}

        <div className="grid grid-cols-3 gap-6 mt-12">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button 
              key={num}
              onClick={() => handlePress(num.toString())}
              className="w-16 h-16 bg-zinc-900 hover:bg-zinc-800 rounded-full flex items-center justify-center text-2xl font-bold transition-all active:scale-90"
            >
              {num}
            </button>
          ))}
          <div />
          <button 
            onClick={() => handlePress('0')}
            className="w-16 h-16 bg-zinc-900 hover:bg-zinc-800 rounded-full flex items-center justify-center text-2xl font-bold transition-all active:scale-90"
          >
            0
          </button>
          <button 
            onClick={handleBackspace}
            className="w-16 h-16 flex items-center justify-center text-zinc-600 hover:text-zinc-300 transition-colors"
          >
            <Delete size={28} />
          </button>
        </div>
      </div>
    </div>
  );
};
