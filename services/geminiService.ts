import { GoogleGenAI } from "@google/genai";
import { WorkEntry, DayCalculation } from "../types";
import { calculateDayStats, formatHoursDisplay } from "../utils";

export const generateMonthlyInsight = async (entries: WorkEntry[], currentMonthName: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Prepare data summary for the prompt
    let totalOvertime = 0;
    let totalHours = 0;
    let vacationDays = 0;
    let sickDays = 0;
    const workingDays = entries.filter(e => !e.type || e.type === 'WORK').length;
    
    const details = entries.map(entry => {
        if (entry.type === 'VACATION') {
            vacationDays++;
            return `Data: ${entry.date}: FERIE`;
        }
        if (entry.type === 'SICK') {
            sickDays++;
            return `Data: ${entry.date}: MALATTIA`;
        }

        const stats = calculateDayStats(entry);
        totalOvertime += stats.overtimeHours;
        totalHours += stats.totalHours;
        return `Data: ${entry.date}, Ore totali: ${stats.totalHours.toFixed(1)}, Straordinari: ${stats.overtimeHours.toFixed(1)}`;
    }).join('\n');

    const prompt = `
      Sei un assistente HR amichevole e utile. Analizza questi dati lavorativi per il mese di ${currentMonthName}.
      
      Dati riassuntivi:
      - Giorni lavorati: ${workingDays}
      - Giorni ferie: ${vacationDays}
      - Giorni malattia: ${sickDays}
      - Ore lavorate totali: ${formatHoursDisplay(totalHours)}
      - Ore di straordinario totali: ${formatHoursDisplay(totalOvertime)}
      
      Dettaglio giornaliero:
      ${details}
      
      Compito:
      Fornisci un breve resoconto (max 80 parole) in italiano.
      1. Evidenzia se il carico di lavoro è equilibrato.
      2. Se ci sono giorni di ferie, commenta positivamente sul riposo.
      3. Se ci sono troppi straordinari, suggerisci cautela.
      4. Se ci sono malattie, augura salute o commenta brevemente.
      Usa un tono professionale ma empatico. Non usare markdown, solo testo semplice.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Non sono riuscito a generare un'analisi al momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Si è verificato un errore durante l'analisi dei dati. Riprova più tardi.";
  }
};