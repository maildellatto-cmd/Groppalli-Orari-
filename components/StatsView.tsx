import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';
import { WorkEntry } from '../types';
import { calculateDayStats, formatHoursDisplay, STANDARD_HOURS, getMonthName } from '../utils';
import { ClockIcon, BriefcaseIcon, HistoryIcon, ChevronRightIcon, BarChartIcon, MedKitIcon, FileTextIcon, SunIcon } from './icons';

interface StatsViewProps {
  currentMonth: Date;
  entries: WorkEntry[];
  onSelectMonth: (date: Date) => void;
}

const StatsView: React.FC<StatsViewProps> = ({ currentMonth, entries, onSelectMonth }) => {
  // --- Current Month Logic ---
  const monthEntries = entries.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const data = monthEntries.map(entry => {
    const stats = calculateDayStats(entry);
    const dayNum = new Date(entry.date).getDate();
    return {
      day: dayNum,
      dateFull: entry.date,
      regular: Number(stats.regularHours.toFixed(1)),
      overtime: Number(stats.overtimeHours.toFixed(1)),
      permit: Number(stats.permitHours.toFixed(1)),
      total: Number(stats.totalHours.toFixed(1)),
    };
  });

  const totalOvertime = monthEntries.reduce((acc, curr) => acc + calculateDayStats(curr).overtimeHours, 0);
  const totalHours = monthEntries.reduce((acc, curr) => acc + calculateDayStats(curr).totalHours, 0);
  
  // Calculate Permit hours (Auto-calculated from utils)
  const totalPermit = monthEntries.reduce((acc, curr) => {
     if (curr.type === 'WORK' || !curr.type) {
         return acc + calculateDayStats(curr).permitHours;
     }
     return acc;
  }, 0);

  // Calculate Sick Hours (assuming 8h per sick day as per request for "Sum of hours")
  const totalSickHours = monthEntries.filter(e => e.type === 'SICK').length * STANDARD_HOURS;

  // --- History Logic ---
  // Get all unique month keys (YYYY-MM) from entries
  const monthKeys = Array.from(new Set(entries.map(e => {
    const d = new Date(e.date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }))).sort().reverse(); // Sort descending (newest first)

  // Remove current month from history list
  const currentMonthKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
  const historyKeys = monthKeys.filter(k => k !== currentMonthKey);

  return (
    <div className="pb-24 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Cards Section */}
      <div className="grid grid-cols-2 gap-4">
        {/* Work Hours */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-2xl shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-20 transform group-hover:scale-110 transition-transform">
             <ClockIcon className="w-24 h-24" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Totale Ore</p>
          <div className="flex items-baseline gap-1 relative z-10">
             <p className="text-3xl font-black">{formatHoursDisplay(totalHours)}</p>
          </div>
        </div>

        {/* Overtime */}
        <div className="bg-gradient-to-br from-amber-400 to-amber-500 p-5 rounded-2xl shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-20 transform group-hover:scale-110 transition-transform">
             <BriefcaseIcon className="w-24 h-24" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Straordinari</p>
          <div className="flex items-baseline gap-1 relative z-10">
             <p className="text-3xl font-black">{formatHoursDisplay(totalOvertime)}</p>
          </div>
        </div>

        {/* Permits */}
        <div className="bg-gradient-to-br from-indigo-400 to-indigo-600 p-5 rounded-2xl shadow-lg shadow-indigo-200 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-20 transform group-hover:scale-110 transition-transform">
             <FileTextIcon className="w-24 h-24" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Ore Permesso</p>
          <div className="flex items-baseline gap-1 relative z-10">
             <p className="text-3xl font-black">{formatHoursDisplay(totalPermit)}</p>
          </div>
        </div>

        {/* Sick */}
        <div className="bg-gradient-to-br from-rose-400 to-rose-600 p-5 rounded-2xl shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-20 transform group-hover:scale-110 transition-transform">
             <MedKitIcon className="w-24 h-24" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Ore Malattia</p>
          <div className="flex items-baseline gap-1 relative z-10">
             <p className="text-3xl font-black">{formatHoursDisplay(totalSickHours)}</p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
        <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-slate-100 rounded-lg">
                <BarChartIcon className="w-5 h-5 text-slate-600" />
            </div>
            <h3 className="font-bold text-slate-800">Andamento Mensile</h3>
        </div>
        
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="day" 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                tickLine={false} 
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                tickLine={false} 
                axisLine={false}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <ReferenceLine y={STANDARD_HOURS} stroke="#cbd5e1" strokeDasharray="3 3" />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}/>
              <Bar dataKey="regular" stackId="a" name="Regolari" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={8} />
              <Bar dataKey="permit" stackId="a" name="Permesso" fill="#818cf8" radius={[0, 0, 0, 0]} barSize={8} />
              <Bar dataKey="overtime" stackId="a" name="Straordinari" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={8} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
                <BriefcaseIcon className="w-6 h-6 opacity-30" />
            </div>
            <span className="text-sm font-medium">Nessun dato questo mese</span>
          </div>
        )}
      </div>

      {/* History Section */}
      {historyKeys.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-slate-500" />
                <h3 className="font-bold text-slate-700">Storico Mesi</h3>
             </div>
             <div className="divide-y divide-slate-100">
                {historyKeys.map((key: string) => {
                    const [y, m] = key.split('-');
                    const date = new Date(Number(y), Number(m) - 1, 1);
                    
                    // Calc stats for this historical month
                    const histEntries = entries.filter(e => {
                        const d = new Date(e.date);
                        return d.getFullYear() === Number(y) && d.getMonth() === Number(m) - 1;
                    });
                    const hTotal = histEntries.reduce((acc, curr) => acc + calculateDayStats(curr).totalHours, 0);
                    const hOvertime = histEntries.reduce((acc, curr) => acc + calculateDayStats(curr).overtimeHours, 0);
                    
                    const hasVacation = histEntries.some(e => e.type === 'VACATION');
                    const hasSick = histEntries.some(e => e.type === 'SICK');

                    return (
                        <button 
                            key={key}
                            onClick={() => onSelectMonth(date)}
                            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                        >
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-800 capitalize">
                                    {date.toLocaleString('it-IT', { month: 'long', year: 'numeric' })}
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-slate-400 font-medium">
                                        {histEntries.length} record
                                    </span>
                                    {hasVacation && <SunIcon className="w-3 h-3 text-emerald-500" />}
                                    {hasSick && <MedKitIcon className="w-3 h-3 text-rose-500" />}
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <div className="text-sm font-bold text-slate-700">{formatHoursDisplay(hTotal)}</div>
                                    <div className="text-[10px] text-amber-600 font-semibold">
                                        {hOvertime > 0 ? `+${formatHoursDisplay(hOvertime)} str.` : 'Nessun str.'}
                                    </div>
                                </div>
                                <ChevronRightIcon className="w-5 h-5 text-slate-300" />
                            </div>
                        </button>
                    );
                })}
             </div>
          </div>
      )}

    </div>
  );
};

export default StatsView;