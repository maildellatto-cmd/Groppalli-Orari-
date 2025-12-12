import React, { useState, useEffect } from 'react';
import { WorkEntry, EntryType } from '../types';
import { generateId, getTodayStr, calculateDayStats, formatHoursDisplay } from '../utils';
import { TrashIcon } from './icons';

interface WorkEntryFormProps {
  initialDate?: string;
  existingEntry?: WorkEntry;
  onSave: (entry: WorkEntry) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

const WorkEntryForm: React.FC<WorkEntryFormProps> = ({ 
  initialDate, 
  existingEntry, 
  onSave, 
  onDelete,
  onCancel 
}) => {
  const [date, setDate] = useState(initialDate || getTodayStr());
  const [type, setType] = useState<EntryType>('WORK');
  // Updated defaults: 08:00 to 17:00
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [breakMinutes, setBreakMinutes] = useState(60);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (existingEntry) {
      setDate(existingEntry.date);
      setType(existingEntry.type || 'WORK');
      setStartTime(existingEntry.startTime);
      setEndTime(existingEntry.endTime);
      setBreakMinutes(existingEntry.breakMinutes);
      setNotes(existingEntry.notes);
    }
  }, [existingEntry]);

  // Preview calculation
  const dummyEntry: WorkEntry = { id: '', date, type, startTime, endTime, breakMinutes, notes: '' };
  const stats = calculateDayStats(dummyEntry);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: existingEntry?.id || generateId(),
      date,
      type,
      startTime,
      endTime,
      breakMinutes,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <form onSubmit={handleSubmit} className="flex flex-col h-full max-h-[90vh]">
          
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-lg font-bold text-slate-800">
              {existingEntry ? 'Modifica Giornata' : 'Nuovo Inserimento'}
            </h2>
            <button 
              type="button" 
              onClick={onCancel}
              className="text-slate-400 hover:text-slate-600 font-medium"
            >
              Annulla
            </button>
          </div>

          <div className="p-6 space-y-5 overflow-y-auto no-scrollbar">
            {/* Date Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">Data</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              />
            </div>

            {/* Type Selector */}
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-2">Tipo di Giornata</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setType('WORK')}
                  className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                    type === 'WORK' 
                      ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Lavoro
                </button>
                <button
                  type="button"
                  onClick={() => setType('VACATION')}
                  className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                    type === 'VACATION' 
                      ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Ferie
                </button>
                <button
                  type="button"
                  onClick={() => setType('SICK')}
                  className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                    type === 'SICK' 
                      ? 'bg-red-100 text-red-700 ring-2 ring-red-500' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Malattia
                </button>
              </div>
            </div>

            {type === 'WORK' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">Inizio</label>
                    <input 
                      type="time" 
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">Fine</label>
                    <input 
                      type="time" 
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                </div>

                {/* Break Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-semibold text-slate-600">Pausa Pranzo</label>
                    <span className="text-sm font-bold text-primary bg-blue-50 px-2 py-0.5 rounded">
                      {breakMinutes} min
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="120" 
                    step="15"
                    value={breakMinutes}
                    onChange={(e) => setBreakMinutes(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>0</span>
                    <span>30</span>
                    <span>60</span>
                    <span>90</span>
                    <span>120</span>
                  </div>
                </div>

                {/* Live Stats Preview */}
                <div className={`p-4 rounded-xl border ${stats.isOvertime ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-100'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-slate-500">Ore Lavorate</span>
                    <span className="text-lg font-bold text-slate-800">{formatHoursDisplay(stats.totalHours)}</span>
                  </div>
                  {stats.isOvertime && (
                    <div className="flex justify-between items-center text-amber-600">
                      <span className="text-sm font-medium">Straordinari</span>
                      <span className="text-sm font-bold">+{formatHoursDisplay(stats.overtimeHours)}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">Note (opzionale)</label>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none"
                placeholder="Es. Progetto X..."
              />
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
             {existingEntry && (
              <button 
                type="button"
                onClick={() => onDelete(existingEntry.id)}
                className="p-3 text-danger bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                title="Elimina"
              >
                <TrashIcon />
              </button>
            )}
            <button 
              type="submit" 
              className="flex-1 bg-primary text-white py-3 rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-200"
            >
              {existingEntry ? 'Aggiorna' : 'Salva Giornata'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default WorkEntryForm;