/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, SalarioIntegralBreakdown, PrestacionesSocialesResult, BCVRate } from '../types';

/**
 * Default BCV Interest Rates for VES (Simulated, based on typical BCV rates ~40%-55% annual, i.e., ~3.3%-4.5% monthly)
 */
export const DEFAULT_BCV_RATES: BCVRate[] = [
  { year: 2024, month: 1, activeRate: 52.4, passiveRate: 36.0, averageRate: 44.2 },
  { year: 2024, month: 2, activeRate: 53.1, passiveRate: 36.0, averageRate: 44.5 },
  { year: 2024, month: 3, activeRate: 51.8, passiveRate: 36.0, averageRate: 43.9 },
  { year: 2024, month: 4, activeRate: 50.5, passiveRate: 36.0, averageRate: 43.2 },
  { year: 2024, month: 5, activeRate: 49.8, passiveRate: 36.0, averageRate: 42.9 },
  { year: 2024, month: 6, activeRate: 49.2, passiveRate: 36.0, averageRate: 42.6 },
  { year: 2024, month: 7, activeRate: 48.7, passiveRate: 36.0, averageRate: 42.3 },
  { year: 2024, month: 8, activeRate: 48.1, passiveRate: 36.0, averageRate: 42.0 },
  { year: 2024, month: 9, activeRate: 47.9, passiveRate: 36.0, averageRate: 41.9 },
  { year: 2024, month: 10, activeRate: 48.5, passiveRate: 36.0, averageRate: 42.2 },
  { year: 2024, month: 11, activeRate: 49.3, passiveRate: 36.0, averageRate: 42.6 },
  { year: 2024, month: 12, activeRate: 50.1, passiveRate: 36.0, averageRate: 43.0 },
  
  { year: 2025, month: 1, activeRate: 50.8, passiveRate: 36.0, averageRate: 43.4 },
  { year: 2025, month: 2, activeRate: 51.2, passiveRate: 36.0, averageRate: 43.6 },
  { year: 2025, month: 3, activeRate: 50.9, passiveRate: 36.0, averageRate: 43.4 },
  { year: 2025, month: 4, activeRate: 49.5, passiveRate: 36.0, averageRate: 42.7 },
  { year: 2025, month: 5, activeRate: 48.2, passiveRate: 36.0, averageRate: 42.1 },
  { year: 2025, month: 6, activeRate: 47.5, passiveRate: 36.0, averageRate: 41.7 },
  { year: 2025, month: 7, activeRate: 46.8, passiveRate: 36.0, averageRate: 41.4 },
  { year: 2025, month: 8, activeRate: 46.2, passiveRate: 36.0, averageRate: 41.1 },
  { year: 2025, month: 9, activeRate: 45.9, passiveRate: 36.0, averageRate: 40.9 },
  { year: 2025, month: 10, activeRate: 46.5, passiveRate: 36.0, averageRate: 41.2 },
  { year: 2025, month: 11, activeRate: 47.3, passiveRate: 36.0, averageRate: 41.6 },
  { year: 2025, month: 12, activeRate: 48.1, passiveRate: 36.0, averageRate: 42.0 },
  
  { year: 2026, month: 1, activeRate: 48.5, passiveRate: 36.0, averageRate: 42.2 },
  { year: 2026, month: 2, activeRate: 48.9, passiveRate: 36.0, averageRate: 42.4 },
  { year: 2026, month: 3, activeRate: 48.2, passiveRate: 36.0, averageRate: 42.1 },
  { year: 2026, month: 4, activeRate: 47.5, passiveRate: 36.0, averageRate: 41.7 },
  { year: 2026, month: 5, activeRate: 46.9, passiveRate: 36.0, averageRate: 41.4 },
  { year: 2026, month: 6, activeRate: 46.2, passiveRate: 36.0, averageRate: 41.1 },
];

/**
 * Calculates Seniority (Antigüedad) in years and months
 */
export function calculateSeniority(hireDateStr: string, endDateStr?: string): {
  years: number;
  months: number;
  totalMonths: number;
  fractionGreaterSixMonths: boolean;
} {
  const hire = new Date(hireDateStr);
  const end = endDateStr ? new Date(endDateStr) : new Date();

  if (isNaN(hire.getTime()) || isNaN(end.getTime()) || hire > end) {
    return { years: 0, months: 0, totalMonths: 0, fractionGreaterSixMonths: false };
  }

  let years = end.getFullYear() - hire.getFullYear();
  let months = end.getMonth() - hire.getMonth();
  
  if (months < 0 || (months === 0 && end.getDate() < hire.getDate())) {
    years--;
    months += 12;
  }
  
  // Adjust day difference
  if (end.getDate() < hire.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months += 12;
    }
  }

  const totalMonths = years * 12 + months;
  const fractionGreaterSixMonths = months > 6;

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    totalMonths: Math.max(0, totalMonths),
    fractionGreaterSixMonths,
  };
}

/**
 * Calculates vacation days and vacation bonus days based on seniority under LOTTT Art. 190 & 192.
 * Starts at 15 days for year 1, and increases by 1 day per year of service, up to 30 days.
 */
export function calculateVacationDays(seniorityYears: number): number {
  if (seniorityYears < 1) return 15; // Minimum 15 days
  const extraDays = seniorityYears - 1;
  return Math.min(30, 15 + extraDays);
}

/**
 * Calculates Salario Integral (Comprehensive Salary) Breakdown
 */
export function calculateSalarioIntegral(
  employee: Employee,
  customSeniorityYears?: number
): SalarioIntegralBreakdown {
  // 1. Calculate Daily Base Salary
  let dailyBaseSalary = 0;
  if (employee.salaryPeriod === 'monthly') {
    dailyBaseSalary = employee.baseSalary / 30;
  } else if (employee.salaryPeriod === 'fortnightly') {
    dailyBaseSalary = employee.baseSalary / 15;
  } else {
    dailyBaseSalary = employee.baseSalary / 7;
  }

  // 2. Regular Monthly Bonuses daily equivalent
  const dailyRegularBonuses = employee.regularBonuses / 30;

  // 3. Determine Salario Normal Diario
  // Under Primacía de la Realidad, regular bonuses are salarized. Under Sentencia 523, they can be excluded.
  const dailyNormalSalary = employee.hasSentencia523Exclusion
    ? dailyBaseSalary
    : (dailyBaseSalary + dailyRegularBonuses);

  // 4. Calculate Seniority Years to determine Vacation Bonus Days
  const seniority = calculateSeniority(employee.hireDate, employee.terminationDate);
  const years = customSeniorityYears !== undefined ? customSeniorityYears : seniority.years;
  
  const vacationDays = calculateVacationDays(years);
  const vacationBonusDays = vacationDays; // Art. 192 LOTTT: vacation bonus days match vacation days.

  // 5. Aliquots
  let utilityDays = employee.utilityDays;
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('company_utility_days');
    if (stored) {
      utilityDays = parseInt(stored, 10);
    }
  }
  const utilityAliquot = (dailyNormalSalary * utilityDays) / 360;
  const vacationBonusAliquot = (dailyNormalSalary * vacationBonusDays) / 360;

  // 6. Salario Integral
  const dailyIntegralSalary = dailyNormalSalary + utilityAliquot + vacationBonusAliquot;
  const monthlyIntegralSalary = dailyIntegralSalary * 30;

  return {
    dailyBaseSalary,
    dailyRegularBonuses,
    utilityAliquot,
    vacationBonusAliquot,
    dailyIntegralSalary,
    monthlyIntegralSalary,
    seniorityYears: years,
    vacationDays,
    vacationBonusDays,
    utilityDays: utilityDays,
  };
}

/**
 * Calculates Social Benefits (Prestaciones Sociales) Dual System (Art. 142)
 */
export function calculatePrestacionesSociales(
  employee: Employee,
  bcvRates: BCVRate[] = DEFAULT_BCV_RATES
): PrestacionesSocialesResult {
  const seniority = calculateSeniority(employee.hireDate, employee.terminationDate);
  const { years, months, totalMonths, fractionGreaterSixMonths } = seniority;

  // 1. Calculate latest Salario Integral Breakdown
  const latestIntegral = calculateSalarioIntegral(employee);
  const lastDailyIntegral = latestIntegral.dailyIntegralSalary;

  // 2. METHOD A - GARANTÍA (Art. 142-a, b)
  // - 15 days of Salario Integral per quarter (Art. 142-a)
  // - 2 additional days per year cumulative up to 30 days starting from the second year (Art. 142-b)
  
  const completedQuarters = Math.floor(totalMonths / 3);
  let garantiaPrincipal = 0;
  let garantiaAdicional = 0;
  let accumulatedPrincipalDays = 0;
  let accumulatedAdicionalDays = 0;

  const quarterlyBreakdown: Array<{
    quarter: number;
    date: string;
    days: number;
    integralSalary: number;
    accrued: number;
    interestRate: number;
    accruedInterest: number;
    accumulatedBalance: number;
  }> = [];

  // Generate date markers for each quarter
  let currentBalance = 0;
  let accumulatedInterests = 0;
  const hireDate = new Date(employee.hireDate);

  for (let q = 1; q <= completedQuarters; q++) {
    const quarterMonths = q * 3;
    const quarterDate = new Date(hireDate);
    quarterDate.setMonth(hireDate.getMonth() + quarterMonths);
    const dateStr = quarterDate.toISOString().split('T')[0];

    // Find the year-month of this quarter to assign BCV interest rate
    const qYear = quarterDate.getFullYear();
    const qMonth = quarterDate.getMonth() + 1; // 1-indexed
    
    // Find BCV Rate, default to average rate from DEFAULT_BCV_RATES or standard 3.5% (approx 42% annual / 12)
    const rateObj = bcvRates.find(r => r.year === qYear && r.month === qMonth);
    const monthlyRate = rateObj ? (rateObj.averageRate / 100 / 12) : (42 / 100 / 12); // monthly rate

    // In a true system, the integral salary of that specific quarter is used.
    // We simulate this by adjusting slightly based on employee's current salary (or assuming constant for simplicity, which is standard)
    const quarterIntegralSalary = lastDailyIntegral; 
    const accrued = 15 * quarterIntegralSalary;
    accumulatedPrincipalDays += 15;
    garantiaPrincipal += accrued;

    // Additional Days calculation (Art. 142-b): 2 days per year completed cumulative
    // For simplicity of quarter breakdown, we can distribute or add them at the anniversary quarters
    let qAdicionalDays = 0;
    if (q % 4 === 0) { // Completed an anniversary year
      const completedYears = q / 4;
      if (completedYears >= 2) {
        // Year 2 completed gets 2 days, Year 3 gets 4 days, etc., up to 30 days max.
        qAdicionalDays = Math.min(30, (completedYears - 1) * 2);
        accumulatedAdicionalDays += qAdicionalDays;
        garantiaAdicional += qAdicionalDays * quarterIntegralSalary;
      }
    }

    const quarterAccruedTotal = accrued + (qAdicionalDays * quarterIntegralSalary);
    currentBalance += quarterAccruedTotal;

    // Calculate accrued interests for this quarter on the balance
    // Art. 143: interest is calculated monthly, here we simulate quarterly compounded
    const accruedInterest = currentBalance * monthlyRate * 3; // 3 months of interest
    accumulatedInterests += accruedInterest;
    currentBalance += accruedInterest;

    quarterlyBreakdown.push({
      quarter: q,
      date: dateStr,
      days: 15 + qAdicionalDays,
      integralSalary: quarterIntegralSalary,
      accrued: quarterAccruedTotal,
      interestRate: rateObj ? rateObj.averageRate : 42.0,
      accruedInterest,
      accumulatedBalance: currentBalance
    });
  }

  const garantiaTotal = garantiaPrincipal + garantiaAdicional + accumulatedInterests;

  // 3. METHOD B - RETROACTIVO (Art. 142-c)
  // - 30 days of Salario Integral per year of service or fraction > 6 months
  let retroactivoYears = years;
  if (months > 6) {
    retroactivoYears += 1;
  }
  // Minimum is fraction of year if less than 1 year?
  // LOTTT Art. 142-c: "Treinta días de salario por cada año de servicio o fracción superior a seis meses calculada al último salario"
  // If employee has < 6 months, technically what is the retroactive? Standard interpretation is that they get 15 days of garantía, but retroactivo B only triggers if they have a year or fraction > 6 months.
  const retroactivoDays = retroactivoYears * 30;
  const retroactivoTotal = retroactivoDays * lastDailyIntegral;

  // 4. COMPARISON DELTA (Art. 142-d)
  const selectedMethod = retroactivoTotal >= garantiaTotal ? 'B' : 'A';
  const prestacionesBase = Math.max(garantiaTotal, retroactivoTotal);

  // 5. MÓDULO EL DOBLETE (Art. 92)
  // In case of unjustified dismissal, worker gets double.
  // Indemnity is equal to the Prestaciones Sociales base.
  const isUnjustifiedDismissal = employee.dismissalType === 'unjustified';
  const indemnityArt92 = isUnjustifiedDismissal ? prestacionesBase : 0;

  // 6. TOTALS
  const subtotalBruto = prestacionesBase + indemnityArt92;
  const advancesDeducted = employee.advancesReceived;
  const netLiquidacion = subtotalBruto - advancesDeducted;

  return {
    seniorityYears: years,
    monthsCount: months,
    fractionGreaterSixMonths,
    garantiaPrincipal,
    garantiaAdicional,
    garantiaIntereses: accumulatedInterests,
    garantiaTotal,
    garantiaQuarterlyBreakdown: quarterlyBreakdown,
    retroactivoDays,
    retroactivoTotal,
    selectedMethod,
    prestacionesBase,
    isUnjustifiedDismissal,
    indemnityArt92,
    subtotalBruto,
    advancesDeducted,
    netLiquidacion
  };
}

/**
 * Validates BANAVIH/FAOV fields and prepares export rows
 */
export function validateAndFormatFAOVRow(
  employee: Employee,
  salarioIntegralMensual: number
): {
  isValid: boolean;
  errors: string[];
  row: string;
} {
  const errors: string[] = [];
  
  if (!employee.firstName || !employee.lastName) {
    errors.push('Nombre y Apellido son requeridos.');
  }
  if (!employee.documentNumber || !/^\d+$/.test(employee.documentNumber)) {
    errors.push('La Cédula/RIF debe contener solo números.');
  }
  if (salarioIntegralMensual <= 0) {
    errors.push('El Salario Integral Mensual debe ser mayor a cero.');
  }
  
  const formatDateForFAOV = (dateStr: string): string => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/AAAA
    }
    return '';
  };

  const formattedHireDate = formatDateForFAOV(employee.hireDate);
  const formattedEndDate = employee.terminationDate ? formatDateForFAOV(employee.terminationDate) : '';

  if (!formattedHireDate) {
    errors.push('Fecha de ingreso inválida o vacía.');
  }

  // Row format: Tipo Persona, Cédula/RIF, Nombre Completo, Salario Integral Mensual, Fecha Ingreso, Fecha Egreso
  const nombreCompleto = `${employee.firstName.trim()} ${employee.lastName.trim()}`.replace(/,/g, '');
  const salarioFormateado = salarioIntegralMensual.toFixed(2);
  const row = [
    employee.documentType,
    employee.documentNumber,
    nombreCompleto,
    salarioFormateado,
    formattedHireDate,
    formattedEndDate
  ].join(',');

  return {
    isValid: errors.length === 0,
    errors,
    row
  };
}

/**
 * Generates BANAVIH FAOV TXT File Name
 * N + [20 digits account] + [MM] + [AAAA]
 */
export function generateFAOVFilename(accountNumber: string, month: number, year: number): string {
  const cleanAccount = accountNumber.replace(/\D/g, '').padEnd(20, '0').substring(0, 20);
  const formattedMonth = String(month).padStart(2, '0');
  return `N${cleanAccount}${formattedMonth}${year}.txt`;
}
