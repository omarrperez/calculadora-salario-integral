/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string;
  companyId?: string; // ID de la empresa a la que pertenece
  firstName: string;
  lastName: string;
  documentType: 'V' | 'E' | 'J' | 'P';
  documentNumber: string;
  hireDate: string;
  terminationDate?: string;
  baseSalary: number; // In VES
  salaryPeriod: 'monthly' | 'fortnightly' | 'weekly'; // Mensual, Quincenal, Semanal
  utilityDays: number; // Días de utilidades (normally 30 to 120 days)
  vacationBonusDaysBase: number; // Días base de bono vacacional (normally 15, increases with seniority)
  regularBonuses: number; // Bonos regulares mensuales (e.g. bono de gestión)
  hasSentencia523Exclusion: boolean; // Toggle for Sentencia 523
  dismissalType: 'justified' | 'unjustified' | 'resignation'; // Tipo de egreso
  advancesReceived: number; // Anticipos de prestaciones recibidos
  salaryCurrency?: 'VES' | 'USD'; // Moneda de salario
  baseSalaryUSD?: number; // Salario en USD
  regularBonusesUSD?: number; // Bonos en USD
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  isNational: boolean;
}

export interface BCVRate {
  year: number;
  month: number;
  activeRate: number; // Tasa activa (%)
  passiveRate: number; // Tasa pasiva (%)
  averageRate: number; // Tasa promedio (%)
}

export interface PayrollPeriodCalculation {
  startDate: string;
  endDate: string;
  totalDays: number;
  workingDaysCount: number;
  restDaysCount: number;
  holidaysCount: number;
  workedHolidaysCount: number; // Holidays actually worked
  workedRestDaysCount: number; // Rest days actually worked
}

export interface SalarioIntegralBreakdown {
  dailyBaseSalary: number;
  dailyRegularBonuses: number;
  utilityAliquot: number;
  vacationBonusAliquot: number;
  dailyIntegralSalary: number;
  monthlyIntegralSalary: number;
  seniorityYears: number;
  vacationDays: number;
  vacationBonusDays: number;
  utilityDays: number;
}

export interface PrestacionesSocialesResult {
  seniorityYears: number;
  monthsCount: number;
  fractionGreaterSixMonths: boolean;
  
  // Método A - Garantía (Art. 142-a, b)
  garantiaPrincipal: number; // 15 días por trimestre
  garantiaAdicional: number; // 2 días por año (segundo año en adelante)
  garantiaIntereses: number; // Intereses acumulados sobre garantía (Art. 143)
  garantiaTotal: number;
  garantiaQuarterlyBreakdown: Array<{
    quarter: number;
    date: string;
    days: number;
    integralSalary: number;
    accrued: number;
    interestRate: number;
    accruedInterest: number;
    accumulatedBalance: number;
  }>;
  
  // Método B - Retroactivo (Art. 142-c)
  retroactivoDays: number; // 30 días por año o fracción > 6 meses
  retroactivoTotal: number;
  
  // Comparación y Liquidación
  selectedMethod: 'A' | 'B';
  prestacionesBase: number; // El mayor entre A y B
  
  // Módulo El Doblete (Art. 92)
  isUnjustifiedDismissal: boolean;
  indemnityArt92: number; // Indemnización igual a las prestaciones brutas
  
  // Totales
  subtotalBruto: number; // Prestaciones + Indemnización Art 92 (si aplica)
  advancesDeducted: number; // Anticipos a restar
  netLiquidacion: number; // Neto final a pagar
}

export interface Company {
  id: string;
  name: string;
  rif: string;
}

