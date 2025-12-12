import { WorkEntry, DayCalculation } from './types';

export const STANDARD_HOURS = 8;

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

export const getTodayStr = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const timeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

export const minutesToTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

export const formatHoursDisplay = (decimalHours: number): string => {
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  return `${hours}h ${minutes}m`;
};

export const calculateDayStats = (entry: WorkEntry): DayCalculation => {
  // If it's not a work day (Vacation or Sick), return 0 hours
  if (entry.type && entry.type !== 'WORK') {
    return { 
      totalHours: 0, 
      regularHours: 0, 
      overtimeHours: 0, 
      isOvertime: false,
      permitHours: 0 
    };
  }

  const startMins = timeToMinutes(entry.startTime);
  const endMins = timeToMinutes(entry.endTime);
  
  if (endMins <= startMins) {
    return { 
      totalHours: 0, 
      regularHours: 0, 
      overtimeHours: 0, 
      isOvertime: false,
      permitHours: STANDARD_HOURS // If checked in but 0 hours, counts as full permit needed
    };
  }

  const durationMinutes = endMins - startMins - entry.breakMinutes;
  const totalHours = Math.max(0, durationMinutes / 60);
  
  const regularHours = Math.min(totalHours, STANDARD_HOURS);
  const overtimeHours = Math.max(0, totalHours - STANDARD_HOURS);
  
  // Calculate Permit Hours (Time needed to reach 8 hours)
  // Only applies if totalHours < 8
  const permitHours = totalHours < STANDARD_HOURS ? (STANDARD_HOURS - totalHours) : 0;

  return {
    totalHours,
    regularHours,
    overtimeHours,
    isOvertime: overtimeHours > 0,
    permitHours
  };
};

export const getMonthName = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleString('it-IT', { month: 'long', year: 'numeric' });
};

export const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

// Italian Holidays Logic
const getEasterDate = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
};

export const isItalianHoliday = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const d = date.getDate();
  const m = date.getMonth(); // 0-11
  const y = date.getFullYear();

  // Fixed holidays
  const fixedHolidays = [
    { d: 1, m: 0 },   // Capodanno
    { d: 6, m: 0 },   // Epifania
    { d: 25, m: 3 },  // Liberazione
    { d: 1, m: 4 },   // Festa del Lavoro
    { d: 2, m: 5 },   // Festa della Repubblica
    { d: 15, m: 7 },  // Ferragosto
    { d: 1, m: 9 },   // Ognissanti (Note: JS Month 9 is Oct? No. 0=Jan, 9=Oct, 10=Nov) -> 1 Nov is month 10
    { d: 8, m: 11 },  // Immacolata (Dec)
    { d: 25, m: 11 }, // Natale
    { d: 26, m: 11 }, // Santo Stefano
  ];

  // Fix Ognissanti check (Month 10 is Nov)
  if (d === 1 && m === 10) return true; 

  const isFixed = fixedHolidays.some(h => h.d === d && h.m === m);
  if (isFixed) return true;

  // Easter Monday (Pasquetta)
  const easter = getEasterDate(y);
  // Clone to avoid mutating
  const pasquetta = new Date(easter.getTime());
  pasquetta.setDate(easter.getDate() + 1);

  if (date.getDate() === pasquetta.getDate() && date.getMonth() === pasquetta.getMonth()) {
    return true;
  }

  return false;
};