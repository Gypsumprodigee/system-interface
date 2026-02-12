import React from 'react';
import { X, Lock, ShieldAlert } from 'lucide-react';
import { SystemButton } from './SystemButton';
import { SystemPanel } from './SystemPanel';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  focusLockEnabled: boolean;
  onToggleFocusLock: (enabled: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  focusLockEnabled, 
  onToggleFocusLock 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-scale-in">
      <div className="w-full max-w-md">
        <SystemPanel title="SYSTEM SETTINGS" className="shadow-[0_0_50px_rgba(0,240,255,0.2)]">
          <div className="flex flex-col gap-6">
            
            {/* Setting Item: Focus Lock */}
            <div className="flex items-start justify-between gap-4 p-4 border border-system-blue/20 bg-system-blue/5 rounded">
              <div className="flex gap-3">
                <div className={`p-2 rounded ${focusLockEnabled ? 'text-system-danger' : 'text-gray-400'}`}>
                  {focusLockEnabled ? <ShieldAlert size={24} /> : <Lock size={24} />}
                </div>
                <div>
                  <h3 className="font-bold text-white tracking-wider">FOCUS LOCK MODE</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    When active, switching apps or turning off the screen will PAUSE the timer and trigger a system warning.
                  </p>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <button 
                onClick={() => onToggleFocusLock(!focusLockEnabled)}
                aria-label={focusLockEnabled ? "Disable Focus Lock" : "Enable Focus Lock"}
                className={`
                  relative w-12 h-6 rounded-full transition-all duration-300 flex items-center
                  ${focusLockEnabled ? 'bg-system-danger shadow-[0_0_10px_#ff2a2a]' : 'bg-gray-700'}
                `}
              >
                <div className={`
                  w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 mx-0.5
                  ${focusLockEnabled ? 'translate-x-6' : 'translate-x-0'}
                `} />
              </button>
            </div>

            <div className="flex justify-end">
              <SystemButton onClick={onClose} variant="ghost" className="!py-2">
                CLOSE
              </SystemButton>
            </div>
          </div>
        </SystemPanel>
      </div>
    </div>
  );
};