/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Holiday, PayrollPeriodCalculation } from '../types';

/**
 * Computes the Easter Sunday date for a given year using the Meeus/Jones/Butcher algorithm.
 */
export function getEasterSunday(year: number): Date {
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
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  
  return new Date(year, month - 1, day);
}

/**
 * Gets all Venezuelan holidays for a given year, including movable ones.
 */
export function getVenezuelanHolidays(year: number): Holiday[] {
  const holidays: Holiday[] = [];

  // Fixed Holidays
  holidays.push({ date: `${year}-01-01`, name: 'Año Nuevo', isNational: true });
  holidays.push({ date: `${year}-04-19`, name: 'Declaración de la Independencia', isNational: true });
  holidays.push({ date: `${year}-05-01`, name: 'Día del Trabajador', isNational: true });
  holidays.push({ date: `${year}-06-24`, name: 'Batalla de Carabobo', isNational: true });
  holidays.push({ date: `${year}-07-05`, name: 'Día de la Independencia', isNational: true });
  holidays.push({ date: `${year}-07-24`, name: 'Natalicio de Simón Bolívar', isNational: true });
  holidays.push({ date: `${year}-10-12`, name: 'Día de la Resistencia Indígena', isNational: true });
  holidays.push({ date: `${year}-12-24`, name: 'Víspera de Navidad (Feriado Bancario/Laboral)', isNational: true });
  holidays.push({ date: `${year}-12-25`, name: 'Navidad', isNational: true });
  holidays.push({ date: `${year}-12-31`, name: 'Fin de Año', isNational: true });

  // Movable Holidays based on Easter
  const easter = getEasterSunday(year);
  
  // Carnival Monday (48 days before Easter)
  const carnivalMon = new Date(easter);
  carnivalMon.setDate(easter.getDate() - 48);
  
  // Carnival Tuesday (47 days before Easter)
  const carnivalTue = new Date(easter);
  carnivalTue.setDate(easter.getDate() - 47);
  
  // Maundy Thursday (Jueves Santo - 3 days before Easter)
  const maundyThu = new Date(easter);
  maundyThu.setDate(easter.getDate() - 3);
  
  // Good Friday (Viernes Santo - 2 days before Easter)
  const goodFri = new Date(easter);
  goodFri.setDate(easter.getDate() - 2);

  const formatDate = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  holidays.push({ date: formatDate(carnivalMon), name: 'Lunes de Carnaval', isNational: true });
  holidays.push({ date: formatDate(carnivalTue), name: 'Martes de Carnaval', isNational: true });
  holidays.push({ date: formatDate(maundyThu), name: 'Jueves Santo', isNational: true });
  holidays.push({ date: formatDate(goodFri), name: 'Viernes Santo', isNational: true });

  // Sort holidays by date
  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Calculates working, rest and holidays breakdown in a date range.
 * Assumes Saturday and Sunday are rest days by default.
 */
export function calculatePeriodBreakdown(
  startDateStr: string,
  endDateStr: string,
  restDaysOption: 'sat-sun' | 'sun-only' = 'sat-sun'
): PayrollPeriodCalculation {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return {
      startDate: startDateStr,
      endDate: endDateStr,
      totalDays: 0,
      workingDaysCount: 0,
      restDaysCount: 0,
      holidaysCount: 0,
      workedHolidaysCount: 0,
      workedRestDaysCount: 0,
    };
  }

  // Generate holidays list for all years involved in the range
  const years: number[] = [];
  for (let y = start.getFullYear(); y <= end.getFullYear(); y++) {
    years.push(y);
  }
  const allHolidays = years.flatMap(y => getVenezuelanHolidays(y));
  const holidayDates = new Set(allHolidays.map(h => h.date));

  let totalDays = 0;
  let workingDaysCount = 0;
  let restDaysCount = 0;
  let holidaysCount = 0;

  const current = new Date(start);
  while (current <= end) {
    totalDays++;
    const formattedDate = current.toISOString().split('T')[0];
    const dayOfWeek = current.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    const isHoliday = holidayDates.has(formattedDate);
    const isRestDay = restDaysOption === 'sat-sun' 
      ? (dayOfWeek === 0 || dayOfWeek === 6) 
      : (dayOfWeek === 0);

    if (isHoliday) {
      holidaysCount++;
      // If holiday falls on rest day, technically it is a rest-holiday. Under LOTTT, both must be paid.
      // We prioritize showing it as Holiday, but it counts for pay.
    } else if (isRestDay) {
      restDaysCount++;
    } else {
      workingDaysCount++;
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return {
    startDate: startDateStr,
    endDate: endDateStr,
    totalDays,
    workingDaysCount,
    restDaysCount,
    holidaysCount,
    workedHolidaysCount: 0,
    workedRestDaysCount: 0,
  };
}

/**
 * Helper to calculate salary adjustments for working rest days / holidays (Art. 120 LOTTT).
 * "El trabajador que labore en día feriado o de descanso semanal tendrá derecho al salario
 * correspondiente a ese día y además al que le corresponda por el trabajo realizado, con un recargo de 50%".
 */
export function calculateSurcharges(
  dailyNormalSalary: number,
  workedHolidays: number,
  workedRestDays: number
): {
  holidayPay: number;
  restDayPay: number;
  totalSurcharges: number;
} {
  // Surcharge rate is 1.5 times the daily salary
  const holidayPay = workedHolidays * dailyNormalSalary * 1.5;
  const restDayPay = workedRestDays * dailyNormalSalary * 1.5;
  
  return {
    holidayPay,
    restDayPay,
    totalSurcharges: holidayPay + restDayPay,
  };
}
