import React, { useState, useEffect } from 'react';
import { WorkEntry, ViewState, AppSettings } from './types';
import { getTodayStr, getMonthName } from './utils';
import CalendarView from './components/CalendarView';
import WorkEntryForm from './components/WorkEntryForm';
import StatsView from './components/StatsView';
import SettingsModal from './components/SettingsModal';
import { PlusIcon, CalendarIcon, BarChartIcon, ChevronLeftIcon, ChevronRightIcon, BellIcon } from './components/icons';

const App: React.FC = () => {
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [view, setView] = useState<ViewState>(ViewState.CALENDAR);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Selection State
  const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<WorkEntry | undefined>(undefined);

  // Settings & Notification State
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    reminderEnabled: false,
    reminderTime: '18:00'
  });
  const [lastNotificationDate, setLastNotificationDate] = useState<string>('');

  // Load from local storage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('workEntries');
    if (savedEntries) {
      try {
        setEntries(JSON.parse(savedEntries));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }

    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  // Save entries to local storage
  useEffect(() => {
    localStorage.setItem('workEntries', JSON.stringify(entries));
  }, [entries]);

  // Save settings to local storage
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  // Notification Check Interval
  useEffect(() => {
    if (!settings.reminderEnabled || !('Notification' in window)) return;

    const checkInterval = setInterval(() => {
      const now = new Date();
      const todayStr = getTodayStr();
      
      // Prevent multiple notifications per day
      if (lastNotificationDate === todayStr) return;

      const [targetHour, targetMinute] = settings.reminderTime.split(':').map(Number);
      
      // Check if current time is equal or past the reminder time (within the same hour window to avoid missed checks if tab was suspended)
      if (now.getHours() === targetHour && now.getMinutes() === targetMinute) {
         
         const hasEntryToday = entries.some(e => e.date === todayStr);

         if (!hasEntryToday) {
            if (Notification.permission === 'granted') {
               new Notification('Orario Groppalli', {
                  body: '⏰ Non hai ancora registrato le ore di oggi!',
                  icon: '/favicon.ico' // Assuming standard favicon location
               });
               setLastNotificationDate(todayStr);
            }
         }
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(checkInterval);
  }, [settings, entries, lastNotificationDate]);


  const handleSaveEntry = (entry: WorkEntry) => {
    setEntries(prev => {
      const filtered = prev.filter(e => e.id !== entry.id);
      return [...filtered, entry];
    });
    setEditingEntry(undefined);
    setSelectedDate(undefined);
    setView(ViewState.CALENDAR);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    setEditingEntry(undefined);
    setSelectedDate(undefined);
    setView(ViewState.CALENDAR);
  };

  const handleDaySelect = (date: string, entry?: WorkEntry) => {
    setSelectedDate(date);
    setEditingEntry(entry);
    setView(ViewState.ENTRY_FORM);
  };

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentMonth(newDate);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-safe relative overflow-hidden">
      
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm relative">
        <h1 className="text-xl font-bold text-brand tracking-tight">
          Orario Groppalli
        </h1>
        
        <div className="flex items-center gap-3">
          {view !== ViewState.ENTRY_FORM && (
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 mr-1">
              <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-white rounded-md shadow-sm transition-all text-slate-500">
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <span className="text-sm font-bold text-slate-700 w-20 md:w-24 text-center capitalize truncate">
                {getMonthName(currentMonth.toISOString())}
              </span>
              <button onClick={() => changeMonth(1)} className="p-1 hover:bg-white rounded-md shadow-sm transition-all text-slate-500">
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          )}

          <button 
             onClick={() => setShowSettings(true)}
             className="p-2 text-slate-500 hover:text-primary hover:bg-blue-50 rounded-full transition-colors relative"
          >
             <BellIcon className="w-6 h-6" />
             {settings.reminderEnabled && (
                 <span className="absolute top-1.5 right-2 w-2 h-2 bg-green-500 rounded-full ring-2 ring-white"></span>
             )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto p-4 relative z-10">
        {view === ViewState.CALENDAR && (
          <CalendarView 
            currentMonth={currentMonth} 
            entries={entries} 
            onSelectDay={handleDaySelect} 
          />
        )}

        {view === ViewState.STATS && (
          <StatsView 
            currentMonth={currentMonth} 
            entries={entries} 
            onSelectMonth={(date) => {
              setCurrentMonth(date);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === ViewState.ENTRY_FORM && (
          <WorkEntryForm 
            initialDate={selectedDate}
            existingEntry={editingEntry}
            onSave={handleSaveEntry}
            onDelete={handleDeleteEntry}
            onCancel={() => setView(ViewState.CALENDAR)}
          />
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal 
          currentSettings={settings}
          onClose={() => setShowSettings(false)}
          onSave={(newSettings) => setSettings(newSettings)}
        />
      )}

      {/* Floating Action Button (Only on Calendar view) */}
      {view === ViewState.CALENDAR && (
        <button
          onClick={() => {
            setSelectedDate(getTodayStr());
            setEditingEntry(undefined);
            setView(ViewState.ENTRY_FORM);
          }}
          className="fixed bottom-24 right-6 bg-primary text-white p-4 rounded-full shadow-lg shadow-blue-300 hover:scale-105 active:scale-95 transition-all z-40"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      )}

      {/* Bottom Navigation */}
      {view !== ViewState.ENTRY_FORM && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe z-30">
          <div className="max-w-3xl mx-auto flex justify-around p-3">
            <button
              onClick={() => setView(ViewState.CALENDAR)}
              className={`flex flex-col items-center gap-1 w-16 transition-colors ${
                view === ViewState.CALENDAR ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <CalendarIcon className="w-6 h-6" />
              <span className="text-[10px] font-bold">Calendario</span>
            </button>
            
            <button
              onClick={() => setView(ViewState.STATS)}
              className={`flex flex-col items-center gap-1 w-16 transition-colors ${
                view === ViewState.STATS ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <BarChartIcon className="w-6 h-6" />
              <span className="text-[10px] font-bold">Report</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export default App;