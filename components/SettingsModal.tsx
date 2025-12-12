import React, { useState } from 'react';
import { AppSettings } from '../types';
import { XIcon, BellIcon } from './icons';

interface SettingsModalProps {
  currentSettings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ currentSettings, onSave, onClose }) => {
  const [enabled, setEnabled] = useState(currentSettings.reminderEnabled);
  const [time, setTime] = useState(currentSettings.reminderTime);
  const [permissionError, setPermissionError] = useState(false);

  const handleSave = async () => {
    if (enabled && 'Notification' in window) {
      if (Notification.permission !== 'granted') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setPermissionError(true);
          // If denied, force disable
          onSave({ reminderEnabled: false, reminderTime: time });
          return;
        }
      }
    }
    
    onSave({ reminderEnabled: enabled, reminderTime: time });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2">
            <BellIcon className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-slate-800">Promemoria</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-500 leading-relaxed">
             Ricevi una notifica se non hai ancora inserito le ore lavorative entro l'orario stabilito.
          </p>

          <div className="flex items-center justify-between">
            <label className="font-semibold text-slate-700">Attiva Notifiche</label>
            <button 
                onClick={() => setEnabled(!enabled)}
                className={`w-12 h-6 rounded-full transition-colors relative ${enabled ? 'bg-primary' : 'bg-slate-300'}`}
            >
                <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className={`transition-opacity duration-300 ${enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
             <label className="block text-sm font-semibold text-slate-600 mb-2">Orario Promemoria</label>
             <input 
                type="time" 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-lg"
             />
          </div>

          {permissionError && (
             <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100">
                Impossibile attivare: Permesso notifiche negato dal browser.
             </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50">
            <button 
              onClick={handleSave}
              className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-200"
            >
              Salva Impostazioni
            </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;