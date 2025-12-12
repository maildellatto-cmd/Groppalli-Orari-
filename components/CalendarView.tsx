import React from 'react';
import { WorkEntry } from '../types';
import { calculateDayStats, getDaysInMonth, formatHoursDisplay, isItalianHoliday } from '../utils';
import { SunIcon, MedKitIcon } from './icons';

interface CalendarViewProps {
  currentMonth: Date;
  entries: WorkEntry[];
  onSelectDay: (dateStr: string, existingEntry?: WorkEntry) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ currentMonth, entries, onSelectDay }) => {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  
  // Get day of week for the 1st of the month (0 = Sunday, 1 = Monday...)
  // Adjust so Monday is 0, Sunday is 6
  let firstDayOfWeek = new Date(year, month, 1).getDay();
  firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  const days = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    // Spacer for days before the 1st
    days.push(<div key={`empty-${i}`} className="h-24 md:h-32 bg-transparent rounded-xl" />);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const currentDate = new Date(dateStr);
    currentDate.setHours(0, 0, 0, 0);

    const entry = entries.find(e => e.date === dateStr);
    const stats = entry ? calculateDayStats(entry) : null;
    const isToday = currentDate.getTime() === today.getTime();
    const isFuture = currentDate.getTime() > today.getTime();
    const isHoliday = isItalianHoliday(dateStr);
    const isSunday = currentDate.getDay() === 0;

    // --- Styling Logic ---
    // Solid colors, no transparency, no blur
    let bgClass = 'bg-white';
    let borderClass = 'border-slate-200';
    let textClass = 'text-slate-800';
    let shadowClass = 'shadow-sm';

    if (entry) {
        // Has Entry Colors - Solid
        if (entry.type === 'VACATION') {
            bgClass = 'bg-emerald-50';
            borderClass = 'border-emerald-200';
        } else if (entry.type === 'SICK') {
            bgClass = 'bg-rose-50';
            borderClass = 'border-rose-200';
        } else if (stats?.isOvertime) {
            bgClass = 'bg-amber-50';
            borderClass = 'border-amber-200';
        } else {
            // Standard Work Day
            bgClass = 'bg-blue-50';
            borderClass = 'border-blue-200';
        }
    } else {
        // No Entry Colors
        if (isFuture) {
            // Days "yet to be written"
            bgClass = 'bg-slate-50'; 
            borderClass = 'border-slate-100';
            shadowClass = '';
        } else {
            // Past/Present empty
            bgClass = 'bg-white';
        }
    }

    // Holiday Override for empty days
    if (!entry && (isHoliday || isSunday)) {
       bgClass = 'bg-slate-50/50'; // Slightly different to distinguish from future empty
    }

    // Today Override (Ring/Border)
    let ringClass = '';
    if (isToday) {
       ringClass = 'ring-2 ring-blue-500 ring-offset-2 z-10';
       if (!entry) {
          borderClass = 'border-blue-300';
       }
    }

    days.push(
      <button
        key={dateStr}
        onClick={() => onSelectDay(dateStr, entry)}
        className={`h-24 md:h-32 rounded-xl border p-2 text-left flex flex-col justify-between transition-all hover:scale-[1.02] active:scale-95 ${bgClass} ${borderClass} ${shadowClass} ${ringClass}`}
      >
        <div className="flex justify-between items-start w-full">
          <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${
            isToday ? 'bg-blue-600 text-white shadow-md' : (isHoliday ? 'text-red-500' : 'text-slate-500')
          }`}>
            {d}
          </span>
          {stats?.isOvertime && entry?.type === 'WORK' && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          )}
        </div>

        {entry ? (
          <div className="space-y-1 w-full flex flex-col items-start">
            {entry.type === 'WORK' || !entry.type ? (
              <>
                <div className={`text-xs font-black ${stats?.isOvertime ? 'text-amber-900' : 'text-blue-900'}`}>
                  {formatHoursDisplay(stats ? stats.totalHours : 0)}
                </div>
                {stats && stats.overtimeHours > 0 && (
                  <div className="text-[10px] text-amber-700 font-bold px-1.5 py-0.5 bg-amber-200 rounded-md inline-block">
                    +{Number(stats.overtimeHours.toFixed(2))}h
                  </div>
                )}
                {/* Show Permit tag if underworked */}
                {stats && stats.permitHours > 0 && (
                  <div className="text-[10px] text-indigo-700 font-bold px-1.5 py-0.5 bg-indigo-100 rounded-md inline-block mt-1">
                    -{Number(stats.permitHours.toFixed(2))}h
                  </div>
                )}
              </>
            ) : (
                <div className={`flex flex-col items-center justify-center w-full py-1 gap-1 rounded ${
                    entry.type === 'VACATION' ? 'text-emerald-800' : 'text-rose-800'
                }`}>
                    {entry.type === 'VACATION' ? (
                        <>
                            <SunIcon className="w-5 h-5" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Ferie</span>
                        </>
                    ) : (
                        <>
                            <MedKitIcon className="w-5 h-5" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Malattia</span>
                        </>
                    )}
                </div>
            )}
          </div>
        ) : (
          isHoliday ? (
             <div className="text-[10px] font-bold text-red-300 self-center uppercase text-center leading-tight">
                Festa
             </div>
          ) : (
            isFuture ? (
               <div className="text-xl text-slate-300/50 font-light self-center">
                  •
               </div>
            ) : (
               <div className="text-xs text-slate-300 font-medium self-center">
                 +
               </div>
            )
          )
        )}
      </button>
    );
  }

  return (
    <div className="pb-24 animate-in fade-in zoom-in-95 duration-300">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map((day, i) => (
          <div key={day} className={`text-center text-xs font-bold uppercase tracking-widest ${i === 6 ? 'text-red-400' : 'text-slate-400'}`}>
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days}
      </div>
    </div>
  );
};

export default CalendarView;