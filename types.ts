export type EntryType = 'WORK' | 'VACATION' | 'SICK';

export interface WorkEntry {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  type?: EntryType; // Optional for backward compatibility
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  breakMinutes: number;
  notes: string;
}

export interface DayCalculation {
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  isOvertime: boolean;
  permitHours: number; // Hours needed to reach 8h standard
}

export interface MonthSummary {
  totalWorkDays: number;
  totalHours: number;
  totalOvertime: number;
  averageHoursPerDay: number;
}

export interface AppSettings {
  reminderEnabled: boolean;
  reminderTime: string; // HH:mm
}

export enum ViewState {
  CALENDAR = 'CALENDAR',
  ENTRY_FORM = 'ENTRY_FORM',
  STATS = 'STATS',
}