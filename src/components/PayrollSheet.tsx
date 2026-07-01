/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Plus, 
  Trash2, 
  RotateCcw, 
  TrendingUp, 
  Info,
  DollarSign,
  Briefcase,
  Layers,
  Percent,
  CheckCircle,
  HelpCircle,
  Calendar,
  FileText
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Company } from '../types';

interface SheetRow {
  id: string;
  cedula: string;
  nombre: string;
  fechaIngreso: string;
  empresa: string;
  cargo: string;
  salarioUSD: number; // Column 1 - USD Reference
  diasHabiles: number; // DIAS HABILES
  diasLibresFer: number; // Dias Libres y Fer.
  horasExtrasDiurnas: number;
  horasExtrasNocturnas: number;
  horasExtrasFeriadoDom: number;
  bonoNocturnoDias: number;
  sabadoDomingoLaborado: number;
  feriadoLaborado: number;
  ausenciaInjustificada: number;
  permisoRemunerado: number;
  reposo: number;
  diasDisfrute: number;
  fechaInicioVac: string;
  fechaReincVac: string;
  asigEspecial: number;
  diferenciaSalario: number;
  otrasAsignaciones: number;
  asignaciones1raQna: number; // Input from 1st fortnight
  cantidadSSO: number; // Number of Mondays/weeks
  cantidadPIE: number; // Number of Mondays/weeks
  islrPercent: number; // e.g. 0.39 for 0.39%
  prestamosDeducciones: number;
  comentarios: string;
  horasExtrasDiurnasMontoOverride?: number;
  horasExtrasNocturnasMontoOverride?: number;
  horasExtrasFeriadoDomMontoOverride?: number;
  bonoNocturnoMontoOverride?: number;
  sabadoDomingoLaboradoMontoOverride?: number;
  feriadoLaboradoMontoOverride?: number;
  descansoLibresMontoOverride?: number;
  otrasAsignacionesOverride?: number;
}

// 9 Active Workers from the uploaded Excel
const INITIAL_SHEET_DATA: SheetRow[] = [
  {
    id: 'row-1',
    cedula: 'V-13.956.799',
    nombre: 'RINA MIRELLY GONZALEZ PARRA',
    fechaIngreso: '2016-01-01',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Coordinadora de Servicio',
    salarioUSD: 120,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 9,
    horasExtrasNocturnas: 4,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 34360.80,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.39,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-2',
    cedula: 'V-8.614.713',
    nombre: 'Placido RUIZ',
    fechaIngreso: '2019-01-02',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Coordinador de Suministros',
    salarioUSD: 100,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 54,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 26030.91,
    cantidadSSO: 4,
    cantidadPIE: 4,
    islrPercent: 0.41,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-3',
    cedula: 'V-11.744.955',
    nombre: 'ASTERISCO Israel PEREZ',
    fechaIngreso: '2020-09-16',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Consultor TI',
    salarioUSD: 125,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 0,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 35792.50,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.42,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-4',
    cedula: 'V-7.158.132',
    nombre: 'CESAR OSWALDO APONTE QUINTERO',
    fechaIngreso: '2023-08-09',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Mecánico',
    salarioUSD: 120,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 39,
    horasExtrasNocturnas: 5,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 56792.94,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.32,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-5',
    cedula: 'V-11.097.545',
    nombre: 'German PATRICIO',
    fechaIngreso: '2024-03-25',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Ayudante de Mecánico',
    salarioUSD: 80,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 41,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 31887.86,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.08,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-6',
    cedula: 'V-8.612.695',
    nombre: 'ROBERT GREGORIO CHIRINOS POLANCO',
    fechaIngreso: '2024-05-14',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Asistente de Mantenimiento',
    salarioUSD: 60,
    diasHabiles: 5,
    diasLibresFer: 3,
    horasExtrasDiurnas: 0,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 16,
    fechaInicioVac: '2026-06-01',
    fechaReincVac: '2026-06-23',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 0,
    cantidadSSO: 1,
    cantidadPIE: 1,
    islrPercent: 0.38,
    prestamosDeducciones: 0,
    comentarios: 'Reintegro de Vacaciones 23/06/2026'
  },
  {
    id: 'row-7',
    cedula: 'V-10.253.750',
    nombre: 'José DIAZ',
    fechaIngreso: '2024-07-26',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Mecánico',
    salarioUSD: 120,
    diasHabiles: 5,
    diasLibresFer: 3,
    horasExtrasDiurnas: 0,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 16,
    fechaInicioVac: '2026-06-01',
    fechaReincVac: '2026-06-23',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 0,
    cantidadSSO: 1,
    cantidadPIE: 1,
    islrPercent: 0.36,
    prestamosDeducciones: 0,
    comentarios: 'Reintegro de Vacaciones 23/06/2026'
  },
  {
    id: 'row-8',
    cedula: 'V-19.567.323',
    nombre: 'WILLIAN GOMEZ',
    fechaIngreso: '2024-09-12',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Operario de Logística y Suministros',
    salarioUSD: 60,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 54,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 17180.40,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.32,
    prestamosDeducciones: 0,
    comentarios: ''
  },
  {
    id: 'row-9',
    cedula: 'V-17.615.025',
    nombre: 'Víctor SOLANO',
    fechaIngreso: '2025-01-16',
    empresa: 'TRANSPORTE MARIA',
    cargo: 'Jefe de Transporte',
    salarioUSD: 50,
    diasHabiles: 10,
    diasLibresFer: 5,
    horasExtrasDiurnas: 0,
    horasExtrasNocturnas: 0,
    horasExtrasFeriadoDom: 0,
    bonoNocturnoDias: 0,
    sabadoDomingoLaborado: 0,
    feriadoLaborado: 0,
    ausenciaInjustificada: 0,
    permisoRemunerado: 0,
    reposo: 0,
    diasDisfrute: 0,
    fechaInicioVac: '',
    fechaReincVac: '',
    asigEspecial: 0,
    diferenciaSalario: 0,
    otrasAsignaciones: 0,
    asignaciones1raQna: 14317.00,
    cantidadSSO: 5,
    cantidadPIE: 5,
    islrPercent: 0.33,
    prestamosDeducciones: 0,
    comentarios: ''
  }
];

interface PayrollSheetProps {
  selectedCompanyId?: string;
  companies?: Company[];
}

export default function PayrollSheet({ selectedCompanyId = 'company-1', companies = [] }: PayrollSheetProps) {
  const [bcvUSDExchangeRate, setBcvUSDExchangeRate] = useState<number>(() => {
    const stored = localStorage.getItem('bcv_usd_exchange_rate');
    return stored ? parseFloat(stored) : 36.50;
  });
  const [fechaDesde, setFechaDesde] = useState<string>('2026-06-16');
  const [fechaHasta, setFechaHasta] = useState<string>('2026-06-30');
  const [rows, setRows] = useState<SheetRow[]>(() => {
    const stored = localStorage.getItem(`vzl_payroll_sheet_rows_${selectedCompanyId}`);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }
    return INITIAL_SHEET_DATA;
  });
  const [editingCell, setEditingCell] = useState<{ id: string; field: keyof SheetRow } | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  const [companyUtilityDaysState, setCompanyUtilityDaysState] = useState<number>(() => {
    const stored = localStorage.getItem(`company_utility_days_${selectedCompanyId}`);
    return stored ? parseInt(stored, 10) : 120;
  });

  // Save rows to localStorage on change
  useEffect(() => {
    localStorage.setItem(`vzl_payroll_sheet_rows_${selectedCompanyId}`, JSON.stringify(rows));
  }, [rows, selectedCompanyId]);

  // Load rows when selectedCompanyId changes
  useEffect(() => {
    const stored = localStorage.getItem(`vzl_payroll_sheet_rows_${selectedCompanyId}`);
    if (stored) {
      try {
        setRows(JSON.parse(stored));
      } catch (e) {
        setRows(INITIAL_SHEET_DATA);
      }
    } else {
      setRows(INITIAL_SHEET_DATA);
    }
  }, [selectedCompanyId]);

  // Sync rows from other tabs
  useEffect(() => {
    const handleSyncRows = () => {
      const stored = localStorage.getItem(`vzl_payroll_sheet_rows_${selectedCompanyId}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (JSON.stringify(parsed) !== JSON.stringify(rows)) {
            setRows(parsed);
          }
        } catch (e) {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleSyncRows);
    const interval = setInterval(handleSyncRows, 1000);
    return () => {
      window.removeEventListener('storage', handleSyncRows);
      clearInterval(interval);
    };
  }, [rows, selectedCompanyId]);

  // Save rate to localStorage
  useEffect(() => {
    localStorage.setItem('bcv_usd_exchange_rate', bcvUSDExchangeRate.toString());
  }, [bcvUSDExchangeRate]);

  // Sync rate from external updates
  useEffect(() => {
    const handleSyncRate = () => {
      const stored = localStorage.getItem('bcv_usd_exchange_rate');
      if (stored) {
        const parsed = parseFloat(stored);
        if (parsed !== bcvUSDExchangeRate) {
          setBcvUSDExchangeRate(parsed);
        }
      }
    };
    window.addEventListener('storage', handleSyncRate);
    const interval = setInterval(handleSyncRate, 1000);
    return () => {
      window.removeEventListener('storage', handleSyncRate);
      clearInterval(interval);
    };
  }, [bcvUSDExchangeRate]);

  useEffect(() => {
    const loadDays = () => {
      try {
        const stored = localStorage.getItem(`company_utility_days_${selectedCompanyId}`);
        if (stored) {
          setCompanyUtilityDaysState(parseInt(stored, 10));
        } else {
          setCompanyUtilityDaysState(120);
        }
      } catch (e) {
        // ignore
      }
    };
    loadDays();
    window.addEventListener('storage', loadDays);
    return () => window.removeEventListener('storage', loadDays);
  }, [selectedCompanyId]);

  // Calculations for each row
  const computedRows = useMemo(() => {
    const companyUtilityDays = companyUtilityDaysState;

    return rows.map((row) => {
      // 1. Salario Mensual VES
      const salarioMensualVES = row.salarioUSD * bcvUSDExchangeRate;
      const salarioDiario = salarioMensualVES / 30;
      const salarioHorario = salarioDiario / 8;

      // Calculate seniority at the period end to find vacation bonus days
      let years = 2; // Default fallback
      try {
        const hireDate = new Date(row.fechaIngreso);
        const endDateObj = new Date(fechaHasta);
        if (!isNaN(hireDate.getTime()) && !isNaN(endDateObj.getTime())) {
          years = endDateObj.getFullYear() - hireDate.getFullYear();
          const months = endDateObj.getMonth() - hireDate.getMonth();
          if (months < 0 || (months === 0 && endDateObj.getDate() < hireDate.getDate())) {
            years--;
          }
          years = Math.max(0, years);
        }
      } catch (e) {
        // ignore
      }
      
      const vacationDays = years < 1 ? 15 : Math.min(30, 15 + (years - 1));
      const vacationBonusDays = vacationDays;

      // Aliquots and Salario Integral
      const utilityAliquot = (salarioDiario * companyUtilityDays) / 360;
      const vacationBonusAliquot = (salarioDiario * vacationBonusDays) / 360;
      const salarioIntegralDiario = salarioDiario + utilityAliquot + vacationBonusAliquot;
      const salarioIntegralMensual = salarioIntegralDiario * 30;

      // 2. Asignación Quincenal (según días hábiles laborados)
      const asignacionQuincenal = salarioDiario * row.diasHabiles;

      // 3. Montos por Horas Extras y Recargos (surcharges)
        const horasExtrasDiurnasMonto = row.horasExtrasDiurnasMontoOverride !== undefined ? row.horasExtrasDiurnasMontoOverride : (salarioHorario * 1.50 * row.horasExtrasDiurnas);
        const horasExtrasNocturnasMonto = row.horasExtrasNocturnasMontoOverride !== undefined ? row.horasExtrasNocturnasMontoOverride : (salarioHorario * 1.50 * 1.30 * row.horasExtrasNocturnas);
        const horasExtrasFeriadoDomMonto = row.horasExtrasFeriadoDomMontoOverride !== undefined ? row.horasExtrasFeriadoDomMontoOverride : (salarioHorario * 2.50 * row.horasExtrasFeriadoDom); // 150% recargo = 2.5x
        const sabadoDomingoLaboradoMonto = row.sabadoDomingoLaboradoMontoOverride !== undefined ? row.sabadoDomingoLaboradoMontoOverride : (salarioDiario * 2.50 * row.sabadoDomingoLaborado); // Día feriado/descanso trabajado = 150% recargo
        const feriadoLaboradoMonto = row.feriadoLaboradoMontoOverride !== undefined ? row.feriadoLaboradoMontoOverride : (salarioDiario * 2.50 * row.feriadoLaborado);
        const bonoNocturnoMonto = row.bonoNocturnoMontoOverride !== undefined ? row.bonoNocturnoMontoOverride : (salarioDiario * 0.30 * row.bonoNocturnoDias); // (Salario Mensual Base / 30) * 0.3 * Cantidad de Horas

       // Suma de Horas Extras y Recargos
       const totalHorasExtrasMonto = 
         horasExtrasDiurnasMonto + 
         horasExtrasNocturnasMonto + 
         horasExtrasFeriadoDomMonto + 
         sabadoDomingoLaboradoMonto + 
         feriadoLaboradoMonto + 
         bonoNocturnoMonto;

       // 4. Pago de Días de Descanso e incidencias (Días Libres y Fer.)
       // AD4 = H.E. Diurnas + H.E. Nocturnas + Sábado/Domingo/Feriado Laborado + Bono Nocturno + Asignación Especial + Diferencia Salario
       const ad4 = row.otrasAsignacionesOverride !== undefined ? row.otrasAsignacionesOverride : (
         horasExtrasDiurnasMonto + 
         horasExtrasNocturnasMonto + 
         horasExtrasFeriadoDomMonto + 
         sabadoDomingoLaboradoMonto + 
         feriadoLaboradoMonto + 
         bonoNocturnoMonto + 
         row.asigEspecial + 
         row.diferenciaSalario
       );

       // H4 = (Sueldo Base / 30) * Días Hábiles
       const h4 = asignacionQuincenal;

       // I4 = Días de descanso / libres
       const i4 = row.diasLibresFer;

       // Días de Descanso = ((AD4 + H4) / Días Hábiles) * Días Libres
       const descansoLibresMonto = row.descansoLibresMontoOverride !== undefined ? row.descansoLibresMontoOverride : (
         row.diasHabiles > 0
           ? ((ad4 + h4) / row.diasHabiles) * i4
           : 0
       );


      // 5. Total de asignaciones de la quincena
      const otrasAsignaciones = ad4;
      const totalAsignaciones2daQna = 
        asignacionQuincenal + 
        descansoLibresMonto + 
        otrasAsignaciones;

      // 6. Base total para deducciones (1ra quincena + 2da quincena)
      const totalAsignacionesMesDeducciones = row.asignaciones1raQna + totalAsignaciones2daQna;

      // 7. Deducciones Parafiscales (fórmula exacta de la sábana de Excel del usuario)
      const ssoMonto = row.cantidadSSO * 6.00; // SSO = CANTIDAD * 6.00 Bs.
      const pieMonto = row.cantidadPIE * 1.50; // PIE = CANTIDAD * 1.50 Bs.
      const faovMonto = totalAsignacionesMesDeducciones * 0.01; // FAOV = 1% de la base mensual acumulada
      const islrMonto = totalAsignacionesMesDeducciones * (row.islrPercent / 100);

      const totalDeducciones = ssoMonto + pieMonto + faovMonto + islrMonto;

      // 8. Neto a Pagar 2da Quincena
      const totalAPagar2daQna = totalAsignaciones2daQna - totalDeducciones - row.prestamosDeducciones;

      return {
        ...row,
        salarioMensualVES,
        salarioDiario,
        salarioIntegralDiario,
        salarioIntegralMensual,
        utilityDays: companyUtilityDays,
        asignacionQuincenal,
        horasExtrasDiurnasMonto,
        horasExtrasNocturnasMonto,
        horasExtrasFeriadoDomMonto,
        sabadoDomingoLaboradoMonto,
        feriadoLaboradoMonto,
        bonoNocturnoMonto,
        totalHorasExtrasMonto,
        descansoLibresMonto,
        otrasAsignaciones,
        totalAsignaciones2daQna,
        totalAsignacionesMesDeducciones,
        ssoMonto,
        pieMonto,
        faovMonto,
        islrMonto,
        totalDeducciones,
        totalAPagar2daQna
      };
    });
  }, [rows, bcvUSDExchangeRate, fechaHasta, companyUtilityDaysState]);

  // Column totals
  const totals = useMemo(() => {
    return computedRows.reduce((acc, curr) => {
      acc.salarioUSD += curr.salarioUSD;
      acc.salarioMensualVES += curr.salarioMensualVES;
      acc.asignacionQuincenal += curr.asignacionQuincenal;
      acc.feriadoLaboradoMonto += curr.feriadoLaboradoMonto;
      acc.sabadoDomingoLaboradoMonto += curr.sabadoDomingoLaboradoMonto;
      acc.bonoNocturnoMonto += curr.bonoNocturnoMonto;
      acc.horasExtrasDiurnasMonto += curr.horasExtrasDiurnasMonto;
      acc.horasExtrasNocturnasMonto += curr.horasExtrasNocturnasMonto;
      acc.horasExtrasFeriadoDomMonto += curr.horasExtrasFeriadoDomMonto;
      acc.asigEspecial += curr.asigEspecial;
      acc.diferenciaSalario += curr.diferenciaSalario;
      acc.otrasAsignaciones += curr.otrasAsignaciones;
      acc.totalHorasExtrasMonto += curr.totalHorasExtrasMonto;
      acc.descansoLibresMonto += curr.descansoLibresMonto;
      acc.totalAsignaciones2daQna += curr.totalAsignaciones2daQna;
      acc.asignaciones1raQna += curr.asignaciones1raQna;
      acc.totalAsignacionesMesDeducciones += curr.totalAsignacionesMesDeducciones;
      acc.ssoMonto += curr.ssoMonto;
      acc.pieMonto += curr.pieMonto;
      acc.faovMonto += curr.faovMonto;
      acc.islrMonto += curr.islrMonto;
      acc.totalDeducciones += curr.totalDeducciones;
      acc.totalAPagar2daQna += curr.totalAPagar2daQna;
      return acc;
    }, {
      salarioUSD: 0,
      salarioMensualVES: 0,
      asignacionQuincenal: 0,
      feriadoLaboradoMonto: 0,
      sabadoDomingoLaboradoMonto: 0,
      bonoNocturnoMonto: 0,
      horasExtrasDiurnasMonto: 0,
      horasExtrasNocturnasMonto: 0,
      horasExtrasFeriadoDomMonto: 0,
      asigEspecial: 0,
      diferenciaSalario: 0,
      otrasAsignaciones: 0,
      totalHorasExtrasMonto: 0,
      descansoLibresMonto: 0,
      totalAsignaciones2daQna: 0,
      asignaciones1raQna: 0,
      totalAsignacionesMesDeducciones: 0,
      ssoMonto: 0,
      pieMonto: 0,
      faovMonto: 0,
      islrMonto: 0,
      totalDeducciones: 0,
      totalAPagar2daQna: 0
    });
  }, [computedRows]);

  const handleEditCell = (id: string, field: keyof SheetRow, val: any) => {
    setEditingCell({ id, field });
    setTempValue(String(val));
  };

  const handleSaveCell = () => {
    if (!editingCell) return;
    const { id, field } = editingCell;
    setRows(prev => prev.map(row => {
      if (row.id === id) {
        let cleanValue: any = tempValue;
        if (typeof row[field] === 'number') {
          cleanValue = parseFloat(tempValue) || 0;
        }
        return {
          ...row,
          [field]: cleanValue,
          ...(field === 'horasExtrasDiurnas' ? { horasExtrasDiurnasMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'horasExtrasNocturnas' ? { horasExtrasNocturnasMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'horasExtrasFeriadoDom' ? { horasExtrasFeriadoDomMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'bonoNocturnoDias' ? { bonoNocturnoMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'sabadoDomingoLaborado' ? { sabadoDomingoLaboradoMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'feriadoLaborado' ? { feriadoLaboradoMontoOverride: undefined, otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'asigEspecial' ? { otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'diferenciaSalario' ? { otrasAsignacionesOverride: undefined } : {}),
          ...(field === 'diasHabiles' || field === 'diasLibresFer' ? { descansoLibresMontoOverride: undefined } : {})
        };
      }
      return row;
    }));
    setEditingCell(null);
  };

  const handleReset = () => {
    if (window.confirm('¿Está seguro de que desea restablecer la sábana a los valores de la hoja de Excel original?')) {
      setRows(INITIAL_SHEET_DATA);
      setBcvUSDExchangeRate(617.64);
      setFechaDesde('2026-06-16');
      setFechaHasta('2026-06-30');
    }
  };

  const handleAddRow = () => {
    const newRow: SheetRow = {
      id: `row-${Date.now()}`,
      cedula: 'V-00.000.000',
      nombre: 'Nuevo Trabajador',
      fechaIngreso: '2025-01-01',
      empresa: 'TRANSPORTE MARIA',
      cargo: 'Operador',
      salarioUSD: 80,
      diasHabiles: 10,
      diasLibresFer: 5,
      horasExtrasDiurnas: 0,
      horasExtrasNocturnas: 0,
      horasExtrasFeriadoDom: 0,
      bonoNocturnoDias: 0,
      sabadoDomingoLaborado: 0,
      feriadoLaborado: 0,
      ausenciaInjustificada: 0,
      permisoRemunerado: 0,
      reposo: 0,
      diasDisfrute: 0,
      fechaInicioVac: '',
      fechaReincVac: '',
      asigEspecial: 0,
      diferenciaSalario: 0,
      otrasAsignaciones: 0,
      asignaciones1raQna: 20000,
      cantidadSSO: 5,
      cantidadPIE: 5,
      islrPercent: 0.20,
      prestamosDeducciones: 0,
      comentarios: ''
    };
    setRows([...rows, newRow]);
  };

  const handleDeleteRow = (id: string) => {
    if (window.confirm('¿Desea eliminar este registro de la nómina?')) {
      setRows(rows.filter(r => r.id !== id));
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Salario USD', 'Cedula', 'Nombre', 'Fecha de Ingreso', 'Empresa', 'Cargo', 
      'Salario Mensual VES', 'Salario Integral Diario VES', 'Días de Utilidades', 'Asignación Quincenal VES', 'Días Hábiles', 'Días Libres y Fer.', 
      'Horas Extras Diurnas (Hrs)', 'Horas Extras Nocturnas (Hrs)', 'Total Horas Extras Monto', 
      'Días de Descanso Monto', 'Total Asignaciones 2da Qna', 'Deducción SSO', 'Deducción PIE', 
      'Deducción FAOV (1%)', 'Deducción ISLR', 'Total Deducciones', 'Total Asignaciones Mes', 'Neto a Pagar 2da Qna'
    ];

    const content = computedRows.map(row => [
      row.salarioUSD,
      row.cedula,
      row.nombre,
      row.fechaIngreso,
      row.empresa,
      row.cargo,
      row.salarioMensualVES.toFixed(2),
      row.salarioIntegralDiario.toFixed(2),
      row.utilityDays,
      row.asignacionQuincenal.toFixed(2),
      row.diasHabiles,
      row.diasLibresFer,
      row.horasExtrasDiurnas,
      row.horasExtrasNocturnas,
      row.totalHorasExtrasMonto.toFixed(2),
      row.descansoLibresMonto.toFixed(2),
      row.totalAsignaciones2daQna.toFixed(2),
      row.ssoMonto.toFixed(2),
      row.pieMonto.toFixed(2),
      row.faovMonto.toFixed(2),
      row.islrMonto.toFixed(2),
      row.totalDeducciones.toFixed(2),
      row.totalAsignacionesMesDeducciones.toFixed(2),
      row.totalAPagar2daQna.toFixed(2)
    ]);

    const csvContent = [
      ['VARIACIONES Y SÁBANA DE NÓMINA DE TRABAJADORES ACTIVOS - TRANSPORTE MARIA'],
      [`Período de Nómina: Desde ${fechaDesde.split('-').reverse().join('/')} Hasta ${fechaHasta.split('-').reverse().join('/')}`],
      [`Tasa de Cambio Oficial BCV: Bs. ${bcvUSDExchangeRate}`],
      [],
      headers,
      ...content
    ].map(e => e.join(',')).join('\n');

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Sabana_Nomina_Quincenal_${fechaDesde}_al_${fechaHasta}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const companyName = companies.find(c => c.id === selectedCompanyId)?.name || 'TRANSPORTE MARIA';

      // 1. Add title and header metadata
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text('SÁBANA ANALÍTICA DE NÓMINA QUINCENAL', 148.5, 12, { align: 'center' });
      
      doc.setFontSize(10);
      doc.text(companyName, 148.5, 17, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105); // slate-600
      const rangeText = `Período de Nómina: Desde ${fechaDesde.split('-').reverse().join('/')} Hasta ${fechaHasta.split('-').reverse().join('/')}`;
      const rateText = `Tasa Oficial BCV: Bs. ${bcvUSDExchangeRate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      doc.text(`${rangeText}  |  ${rateText}`, 148.5, 22, { align: 'center' });

      // 2. Prepare columns and rows
      const pdfHeaders = [
        'Cédula', 
        'Nombre', 
        'Cargo', 
        'Ref. USD', 
        'Sueldo VES', 
        'Asig. Qna', 
        'Días Háb.', 
        'H.E. Diur', 
        'H.E. Noct', 
        'Monto H.E.', 
        'Días Desc.', 
        'Total Asig 2daQ', 
        'SSO (Bs.)', 
        'PIE (Bs.)', 
        'FAOV (Bs.)', 
        'Deducc.', 
        'Neto Pagar 2daQ'
      ];

      const body = computedRows.map(row => [
        row.cedula,
        row.nombre,
        row.cargo,
        `$${row.salarioUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        row.salarioMensualVES.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.asignacionQuincenal.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.diasHabiles,
        row.horasExtrasDiurnas,
        row.horasExtrasNocturnas,
        row.totalHorasExtrasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.descansoLibresMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.totalAsignaciones2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.ssoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.pieMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.faovMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.totalDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        row.totalAPagar2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      ]);

      // Add totals row
      const totalsRow = [
        'TOTALES',
        '',
        '',
        `$${totals.salarioUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        totals.salarioMensualVES.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.asignacionQuincenal.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        '',
        '',
        '',
        totals.totalHorasExtrasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.descansoLibresMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.totalAsignaciones2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.ssoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.pieMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.faovMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.totalDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        totals.totalAPagar2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      ];
      body.push(totalsRow);

      // 3. Render table with custom styling
      autoTable(doc, {
        head: [pdfHeaders],
        body: body,
        startY: 26,
        theme: 'striped',
        headStyles: {
          fillColor: [15, 23, 42], // deep slate colors matching the app's palette
          textColor: [255, 255, 255],
          fontSize: 6,
          fontStyle: 'bold',
          halign: 'center',
          valign: 'middle'
        },
        bodyStyles: {
          fontSize: 5.5,
          textColor: [51, 65, 85],
          valign: 'middle'
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          0: { cellWidth: 15, halign: 'center' }, // Cédula
          1: { cellWidth: 30 },                  // Nombre
          2: { cellWidth: 20 },                  // Cargo
          3: { cellWidth: 14, halign: 'right' },  // Ref USD
          4: { cellWidth: 18, halign: 'right' },  // Sueldo VES
          5: { cellWidth: 16, halign: 'right' },  // Asig Qna
          6: { cellWidth: 10, halign: 'center' }, // Días Háb.
          7: { cellWidth: 10, halign: 'center' }, // H.E. Diur
          8: { cellWidth: 10, halign: 'center' }, // H.E. Noct
          9: { cellWidth: 18, halign: 'right' },  // Monto H.E.
          10: { cellWidth: 18, halign: 'right' }, // Días Desc.
          11: { cellWidth: 22, halign: 'right', fontStyle: 'bold' }, // Total Asig 2daQ
          12: { cellWidth: 14, halign: 'right' }, // SSO
          13: { cellWidth: 14, halign: 'right' }, // PIE
          14: { cellWidth: 14, halign: 'right' }, // FAOV
          15: { cellWidth: 18, halign: 'right' }, // Deducciones
          16: { cellWidth: 24, halign: 'right', fontStyle: 'bold', textColor: [15, 23, 42] } // Neto Pagar 2daQ
        },
        didParseCell: function(data: any) {
          // Format totals row specially
          if (data.row.index === body.length - 1) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fillColor = [226, 232, 240]; // light grey background for totals
            data.cell.styles.textColor = [15, 23, 42];
          }
        },
        margin: { top: 10, right: 6, bottom: 25, left: 6 }
      });

      // 4. Add footer signatures/authorizations
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(148, 163, 184);
        
        // Document page numbers
        doc.text(`Página ${i} de ${pageCount}`, 297 - 15, 210 - 6, { align: 'right' });
        doc.text('Generado automáticamente por Sistema de Nómina Quincenal LOTTT - TRANSPORTE MARIA', 15, 210 - 6);

        // Signatures area (only on the last page)
        if (i === pageCount) {
          const startY = 210 - 22;
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.25);
          
          // Prepared by
          doc.line(20, startY, 80, startY);
          doc.setTextColor(71, 85, 105);
          doc.text('Elaborado por (Firma/Fecha)', 50, startY + 4, { align: 'center' });
          
          // Approved by
          doc.line(110, startY, 170, startY);
          doc.text('Revisado / Aprobado por', 140, startY + 4, { align: 'center' });
          
          // Received by
          doc.line(200, startY, 260, startY);
          doc.text('Recibido Conforme (Administración)', 230, startY + 4, { align: 'center' });
        }
      }

      // 5. Download the PDF
      doc.save(`Sabana_Nomina_Quincenal_${fechaDesde}_al_${fechaHasta}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar el archivo PDF de la nómina.');
    }
  };

  return (
    <div className="bg-white rounded border border-slate-300 shadow-sm p-4 space-y-4" id="payroll-sheet-container">
      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-3 gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-slate-900 rounded text-white">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-sm uppercase tracking-tight text-slate-900 flex items-center gap-2 flex-wrap">
              Sábana Analítica de Nómina Quincenal
              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 text-[9px] font-bold px-1.5 py-0.5 rounded font-mono">
                {fechaDesde ? fechaDesde.split('-').reverse().join('/') : ''} al {fechaHasta ? fechaHasta.split('-').reverse().join('/') : ''}
              </span>
              <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono">
                Excel Compatible
              </span>
            </h3>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              Análisis, recálculo, indexación cambiaria multimoneda e incidencia del Art. 119/120 LOTTT en días de descanso.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Fecha Desde / Hasta Input fields */}
          <div className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1 flex items-center gap-2 shadow-2xs">
            <span className="text-[9px] font-bold uppercase text-slate-600 font-sans flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /> Fecha Desde:
            </span>
            <input 
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="bg-white border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-xs text-slate-800 focus:outline-none focus:border-slate-800"
            />
            <span className="text-[9px] font-bold uppercase text-slate-400 font-sans">Hasta:</span>
            <input 
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="bg-white border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-xs text-slate-800 focus:outline-none focus:border-slate-800"
            />
          </div>

          <div className="bg-slate-50 border border-slate-300 rounded px-2 py-1 flex items-center gap-2 shadow-2xs">
            <span className="text-[9px] font-bold uppercase text-slate-500 font-sans flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" /> Tasa Cambiaria BCV (Bs./USD):
            </span>
            <input 
              type="number"
              step="0.01"
              value={bcvUSDExchangeRate}
              onChange={(e) => setBcvUSDExchangeRate(Math.max(1, parseFloat(e.target.value) || 0))}
              className="w-20 bg-white border border-slate-300 px-1.5 py-0.5 rounded font-mono font-bold text-xs text-slate-800 focus:outline-none focus:border-slate-800 text-right"
            />
          </div>

          <button 
            onClick={handleAddRow}
            className="bg-slate-950 hover:bg-black text-white px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Agregar Fila
          </button>

          <button 
            onClick={handleExportCSV}
            className="bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow cursor-pointer"
          >
            <Download className="w-3 h-3" /> Exportar CSV
          </button>

          <button 
            onClick={handleExportPDF}
            className="bg-red-700 hover:bg-red-800 text-white px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow cursor-pointer"
            title="Exportar nómina analítica a formato PDF"
          >
            <FileText className="w-3 h-3" /> Exportar PDF
          </button>

          <button 
            onClick={handleReset}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
            title="Restablecer valores originales del Excel"
          >
            <RotateCcw className="w-3 h-3" /> Restablecer
          </button>
        </div>
      </div>

      {/* Info Warning Card on formulas */}
      <div className="bg-blue-50 border border-blue-200 p-3 rounded flex items-start gap-2 text-[10px] text-blue-900 leading-normal font-sans">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>
            <strong>Análisis de Fórmulas Aplicadas (Sábana de Transporte María):</strong>
          </p>
          <ul className="list-disc pl-4 space-y-0.5 font-mono text-[9px]">
            <li><strong>Salario Mensual VES</strong> = Salario Ref. USD * Tasa BCV ({bcvUSDExchangeRate} Bs.).</li>
            <li><strong>Asignación Quincenal 2da Qna</strong> = (Salario Mensual VES / 30) * Días Hábiles.</li>
            <li><strong>Horas Extras Surcharges</strong> = Diurnas (1.50x), Nocturnas (1.95x = 50% extra + 30% nocturno), Feriado/Domingo (2.50x).</li>
            <li><strong>Días de Descanso (Art. 119 LOTTT)</strong> = ((Suma de Horas Extras y Recargos AD4 + Asignación Quincenal H4) / Días Hábiles) * Días de Descanso I4.</li>
            <li><strong>Deducciones Parafiscales</strong> = Seguro Social (SSO) = Lunes * 6.00 Bs. | PIE = Lunes * 1.50 Bs. | FAOV = 1.00% del Salario Integral Mensual Acumulado (1ra Qna + 2da Qna).</li>
          </ul>
        </div>
      </div>

      {/* Editable Spreadsheet Stage */}
      <div className="overflow-x-auto border border-slate-300 rounded max-h-[500px]">
        <table className="min-w-full border-collapse font-sans text-[10px] text-slate-800">
          <thead className="bg-slate-900 text-white font-bold sticky top-0 z-10 text-[9px] uppercase tracking-wider">
            {/* Super Headers */}
            <tr className="border-b border-slate-700 divide-x divide-slate-700">
              <th colSpan={6} className="bg-slate-950 px-2 py-1 text-center">Datos del Trabajador</th>
              <th colSpan={8} className="bg-blue-950 px-2 py-1 text-center text-blue-200">Variaciones, Recargos y Horas Extras</th>
              <th colSpan={3} className="bg-purple-950 px-2 py-1 text-center text-purple-200">Variables / Bonos (Bs.)</th>
              <th colSpan={5} className="bg-emerald-950 px-2 py-1 text-center font-bold text-emerald-200">Asignaciones Calculadas (VES)</th>
              <th colSpan={5} className="bg-red-950 px-2 py-1 text-center text-red-200">Deducciones Parafiscales</th>
              <th colSpan={4} className="bg-slate-950 px-2 py-1 text-center text-yellow-400 font-extrabold">Totales Quincena & Mes</th>
            </tr>
            {/* Base Headers */}
            <tr className="divide-x divide-slate-700 text-center">
              <th className="px-1.5 py-1.5 text-left w-8">Acc</th>
              <th className="px-1.5 py-1.5 text-left min-w-[80px]">Cédula</th>
              <th className="px-2 py-1.5 text-left min-w-[120px]">Nombre</th>
              <th className="px-1.5 py-1.5">F. Ingreso</th>
              <th className="px-2 py-1.5 min-w-[100px]">Cargo</th>
              <th className="px-2 py-1.5 bg-yellow-900 text-yellow-100 font-extrabold font-mono text-center">Ref. USD</th>

              {/* Variations inputs */}
              <th className="px-1.5 py-1.5 bg-blue-900">Días Háb.</th>
              <th className="px-1.5 py-1.5 bg-blue-900" title="Descansos y Feriados de ley">Desc./Fer. (I4)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Feriado laborado (Días/Bs.)">Fer. Trab. (Días/Bs.)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Descanso/Sábado/Domingo laborado (Días/Bs.)">Desc. Trab. (Días/Bs.)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Bono nocturno (Horas/Bs.)">Bono Noct. (Horas/Bs.)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Horas extras diurnas (Hrs/Bs.)">H.E. Diur. (Horas/Bs.)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Horas extras nocturnas (Hrs/Bs.)">H.E. Noct. (Horas/Bs.)</th>
              <th className="px-2 py-1.5 bg-blue-900" title="Horas extras feriado/domingo (Hrs/Bs.)">H.E. Dom. (Horas/Bs.)</th>

              {/* Variables / Bonos */}
              <th className="px-2 py-1.5 bg-purple-900 text-purple-100 font-mono" title="Asignación Especial o Comisiones">Comis/Bonos (Bs)</th>
              <th className="px-2 py-1.5 bg-purple-900 text-purple-100 font-mono">Dif. Salario (Bs)</th>
              <th className="px-2 py-1.5 bg-purple-900 text-purple-100 font-mono" title="Otras Asignaciones Salariales (AD4)">Otras Asig. (Bs)</th>

              {/* Calculated assignations */}
              <th className="px-2 py-1.5 bg-emerald-900 font-mono">Sal. Mens.</th>
              <th className="px-2 py-1.5 bg-emerald-950 text-yellow-300 font-extrabold font-mono text-[9px] uppercase tracking-tighter" title="Salario Integral Diario">Sal. Integral</th>
              <th className="px-1 py-1.5 bg-emerald-950 text-indigo-300 font-bold font-mono text-[8px] uppercase tracking-tighter" title="Días de Utilidades de la Empresa">Días Util.</th>
              <th className="px-2 py-1.5 bg-emerald-900 font-mono">Asig. Quinc.</th>
              <th className="px-2 py-1.5 bg-emerald-900 font-mono" title="Monto de Días de Descanso y Libres">Días de Descanso</th>

              {/* Parafiscal deductions */}
              <th className="px-1 py-1.5 bg-red-900">SSO Lunes</th>
              <th className="px-2 py-1.5 bg-red-900">SSO Bs.</th>
              <th className="px-2 py-1.5 bg-red-900">PIE Bs.</th>
              <th className="px-2 py-1.5 bg-red-900 font-extrabold font-mono text-yellow-100 bg-red-950">FAOV 1%</th>
              <th className="px-2 py-1.5 bg-red-900">Ret. ISLR</th>

              {/* Monthly totals and Net */}
              <th className="px-2 py-1.5 font-mono text-slate-200">Total Deducc.</th>
              <th className="px-2 py-1.5 font-mono text-slate-200">Asig. 1ra Qna</th>
              <th className="px-2 py-1.5 font-mono text-yellow-400 font-extrabold bg-slate-900">Base Mes (1+2)</th>
              <th className="px-2.5 py-1.5 font-mono text-emerald-400 font-extrabold bg-slate-950">A Pagar 2da Qna.</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {computedRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 transition-colors divide-x divide-slate-200">
                {/* Actions */}
                <td className="px-1 py-1 text-center font-sans">
                  <button 
                    onClick={() => handleDeleteRow(row.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                    title="Eliminar registro"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>

                {/* General Info (Editable) */}
                <td className="px-2 py-1 font-mono font-bold text-slate-800 text-left">
                  {editingCell?.id === row.id && editingCell?.field === 'cedula' ? (
                    <input 
                      type="text" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-full bg-yellow-50 border border-slate-400 font-mono text-[10px] px-1 py-0.5"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'cedula', row.cedula)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded border border-transparent hover:border-slate-200 block"
                    >
                      {row.cedula}
                    </span>
                  )}
                </td>

                <td className="px-2 py-1 font-semibold text-left">
                  {editingCell?.id === row.id && editingCell?.field === 'nombre' ? (
                    <input 
                      type="text" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-full bg-yellow-50 border border-slate-400 text-[10px] px-1 py-0.5"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'nombre', row.nombre)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded border border-transparent hover:border-slate-200 block"
                    >
                      {row.nombre}
                    </span>
                  )}
                </td>

                <td className="px-1.5 py-1 text-center font-mono">
                  {editingCell?.id === row.id && editingCell?.field === 'fechaIngreso' ? (
                    <input 
                      type="date" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-full bg-yellow-50 border border-slate-400 text-[9px] font-mono px-1 py-0.5"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'fechaIngreso', row.fechaIngreso)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block text-[9px]"
                    >
                      {row.fechaIngreso.split('-').reverse().join('/')}
                    </span>
                  )}
                </td>

                <td className="px-2 py-1 text-slate-600 italic text-left">
                  {editingCell?.id === row.id && editingCell?.field === 'cargo' ? (
                    <input 
                      type="text" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-full bg-yellow-50 border border-slate-400 text-[10px] px-1 py-0.5"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'cargo', row.cargo)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block"
                    >
                      {row.cargo}
                    </span>
                  )}
                </td>

                {/* Base Salary USD (Primary Input) */}
                <td className="px-2 py-1 bg-yellow-50 font-mono font-extrabold text-right text-slate-800 text-xs">
                  {editingCell?.id === row.id && editingCell?.field === 'salarioUSD' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-full bg-yellow-100 border border-slate-400 font-mono text-[10px] px-1 py-0.5 text-right font-bold"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'salarioUSD', row.salarioUSD)}
                      className="cursor-pointer hover:bg-yellow-100 px-1 py-0.5 rounded border border-transparent block"
                    >
                      $ {row.salarioUSD.toFixed(2)}
                    </span>
                  )}
                </td>

                {/* Variations (Editable) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  {editingCell?.id === row.id && editingCell?.field === 'diasHabiles' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'diasHabiles', row.diasHabiles)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold"
                    >
                      {row.diasHabiles}
                    </span>
                  )}
                </td>

                <td className="px-1 py-1 text-center bg-blue-50/30">
                  {editingCell?.id === row.id && editingCell?.field === 'diasLibresFer' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'diasLibresFer', row.diasLibresFer)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold"
                    >
                      {row.diasLibresFer}
                    </span>
                  )}
                </td>

                {/* Fer. Trab. (Días/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'feriadoLaborado' ? (
                      <input 
                        type="number" 
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'feriadoLaborado', row.feriadoLaborado)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.feriadoLaborado > 0 ? 'text-red-700' : ''}`}
                      >
                        {row.feriadoLaborado || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.feriadoLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* Desc. Trab. (Días/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'sabadoDomingoLaborado' ? (
                      <input 
                        type="number" 
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'sabadoDomingoLaborado', row.sabadoDomingoLaborado)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.sabadoDomingoLaborado > 0 ? 'text-amber-700' : ''}`}
                      >
                        {row.sabadoDomingoLaborado || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.sabadoDomingoLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* Bono Noct. (Días/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'bonoNocturnoDias' ? (
                      <input 
                        type="number" 
                        step="0.01"
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'bonoNocturnoDias', row.bonoNocturnoDias)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.bonoNocturnoDias > 0 ? 'text-indigo-700' : ''}`}
                      >
                        {row.bonoNocturnoDias || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.bonoNocturnoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* H.E. Diur. (Horas/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'horasExtrasDiurnas' ? (
                      <input 
                        type="number" 
                        step="0.01"
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'horasExtrasDiurnas', row.horasExtrasDiurnas)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.horasExtrasDiurnas > 0 ? 'text-blue-700' : ''}`}
                      >
                        {row.horasExtrasDiurnas || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.horasExtrasDiurnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* H.E. Noct. (Horas/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'horasExtrasNocturnas' ? (
                      <input 
                        type="number" 
                        step="0.01"
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'horasExtrasNocturnas', row.horasExtrasNocturnas)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.horasExtrasNocturnas > 0 ? 'text-purple-700' : ''}`}
                      >
                        {row.horasExtrasNocturnas || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.horasExtrasNocturnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* H.E. Dom. (Horas/Bs) */}
                <td className="px-1 py-1 text-center bg-blue-50/30">
                  <div className="flex flex-col items-center">
                    {editingCell?.id === row.id && editingCell?.field === 'horasExtrasFeriadoDom' ? (
                      <input 
                        type="number" 
                        step="0.01"
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'horasExtrasFeriadoDom', row.horasExtrasFeriadoDom)}
                        className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold ${row.horasExtrasFeriadoDom > 0 ? 'text-emerald-700' : ''}`}
                      >
                        {row.horasExtrasFeriadoDom || 0}
                      </span>
                    )}
                    <span className="text-[8px] font-mono font-semibold text-amber-600">
                      +{row.horasExtrasFeriadoDomMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </td>

                {/* Comis/Bonos (Bs) */}
                <td className="px-2 py-1 text-right bg-purple-50/30 font-mono">
                  {editingCell?.id === row.id && editingCell?.field === 'asigEspecial' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-16 bg-yellow-50 border border-slate-400 text-right font-mono text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'asigEspecial', row.asigEspecial)}
                      className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-bold ${row.asigEspecial > 0 ? 'text-indigo-600' : ''}`}
                    >
                      {row.asigEspecial > 0 ? row.asigEspecial.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0,00'}
                    </span>
                  )}
                </td>

                {/* Dif. Salario (Bs) */}
                <td className="px-2 py-1 text-right bg-purple-50/30 font-mono">
                  {editingCell?.id === row.id && editingCell?.field === 'diferenciaSalario' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-16 bg-yellow-50 border border-slate-400 text-right font-mono text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'diferenciaSalario', row.diferenciaSalario)}
                      className={`cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-bold ${row.diferenciaSalario > 0 ? 'text-purple-600' : ''}`}
                    >
                      {row.diferenciaSalario > 0 ? row.diferenciaSalario.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0,00'}
                    </span>
                  )}
                </td>

                {/* Otras Asig. (Bs) */}
                <td className="px-2 py-1 text-right bg-purple-50/30 font-mono">
                  <span 
                    className={`px-1 py-0.5 rounded block font-extrabold text-indigo-700 bg-indigo-50/50`}
                    title="Otras Asignaciones (AD4): Suma automática de H.E. Diurnas/Nocturnas/Dom., Sábado/Domingo/Feriado Laborado, Bono Nocturno, Asignación Especial y Diferencia de Salario"
                  >
                    {row.otrasAsignaciones > 0 ? row.otrasAsignaciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0,00'}
                  </span>
                </td>

                {/* Calculated Earnings (Calculated) */}
                <td className="px-2 py-1 font-mono text-right bg-emerald-50 text-slate-700 font-medium">
                  {row.salarioMensualVES.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                <td className="px-2 py-1 font-mono text-right bg-emerald-950 text-yellow-300 font-bold text-[10px]">
                  Bs. {row.salarioIntegralDiario.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} /día
                </td>

                <td className="px-1.5 py-1 font-mono text-center bg-indigo-50 text-indigo-900 font-bold">
                  {row.utilityDays} d.
                </td>

                <td className="px-2 py-1 font-mono text-right bg-emerald-50 text-slate-800 font-bold">
                  {row.asignacionQuincenal.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                <td className="px-2 py-1 font-mono text-right bg-emerald-50 font-bold text-emerald-800">
                  {row.descansoLibresMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                {/* Parafiscal Deductions (Calculated / Editable) */}
                <td className="px-1 py-1 text-center bg-red-50/50">
                  {editingCell?.id === row.id && editingCell?.field === 'cantidadSSO' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-10 bg-yellow-50 border border-slate-400 text-center font-mono text-[10px]"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'cantidadSSO', row.cantidadSSO)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block font-mono font-bold"
                    >
                      {row.cantidadSSO}
                    </span>
                  )}
                </td>

                <td className="px-2 py-1 font-mono text-right bg-red-50 text-red-800">
                  {row.ssoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                <td className="px-2 py-1 font-mono text-right bg-red-50 text-red-800">
                  {row.pieMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                {/* FAOV 1% */}
                <td className="px-2 py-1 font-mono text-right bg-red-100 font-bold text-red-900 border-x-2 border-red-200">
                  {row.faovMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                {/* ISLR percent / amount */}
                <td className="px-2 py-1 bg-red-50 text-right">
                  <div className="flex flex-col items-end">
                    <span className="font-mono text-red-900 font-bold">{row.islrMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    {editingCell?.id === row.id && editingCell?.field === 'islrPercent' ? (
                      <input 
                        type="number" 
                        step="0.01"
                        value={tempValue} 
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={handleSaveCell}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                        className="w-12 bg-white border border-slate-400 font-mono text-[8px] text-right"
                        autoFocus
                      />
                    ) : (
                      <span 
                        onClick={() => handleEditCell(row.id, 'islrPercent', row.islrPercent)}
                        className="text-[8px] text-slate-400 font-mono font-bold cursor-pointer hover:underline"
                      >
                        ({row.islrPercent.toFixed(2)}%)
                      </span>
                    )}
                  </div>
                </td>

                {/* Totals & Net (Calculated / Editable 1st Qna) */}
                <td className="px-2 py-1 font-mono text-right bg-slate-100 font-semibold text-slate-700">
                  {row.totalDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                <td className="px-2 py-1 font-mono text-right bg-slate-50">
                  {editingCell?.id === row.id && editingCell?.field === 'asignaciones1raQna' ? (
                    <input 
                      type="number" 
                      value={tempValue} 
                      onChange={(e) => setTempValue(e.target.value)}
                      onBlur={handleSaveCell}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCell()}
                      className="w-20 bg-yellow-50 border border-slate-400 font-mono text-[9px] text-right"
                      autoFocus
                    />
                  ) : (
                    <span 
                      onClick={() => handleEditCell(row.id, 'asignaciones1raQna', row.asignaciones1raQna)}
                      className="cursor-pointer hover:bg-yellow-50 px-1 py-0.5 rounded block text-right font-bold"
                    >
                      {row.asignaciones1raQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                </td>

                {/* Base de Cálculo Mensual Acumulado */}
                <td className="px-2 py-1 font-mono text-right bg-slate-900 text-yellow-400 font-extrabold text-xs">
                  {row.totalAsignacionesMesDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>

                {/* Neto a Pagar 2da Quincena */}
                <td className="px-2.5 py-1 font-mono text-right bg-slate-950 text-emerald-400 font-extrabold text-xs">
                  {row.totalAPagar2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            ))}

            {/* Total Sum Row */}
            <tr className="bg-slate-900 text-white font-mono font-bold divide-x divide-slate-700 text-right text-[9px]">
              <td colSpan={5} className="px-2 py-2 text-left uppercase text-[9px] tracking-wider">TOTALES GENERALES</td>
              <td className="px-2 py-2">$ {totals.salarioUSD.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td colSpan={2} className="bg-blue-950"></td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.feriadoLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.sabadoDomingoLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.bonoNocturnoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.horasExtrasDiurnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.horasExtrasNocturnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-1.5 py-2 bg-blue-950 font-semibold text-amber-500">+{totals.horasExtrasFeriadoDomMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-purple-950 text-purple-300">{totals.asigEspecial.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-purple-950 text-purple-300">{totals.diferenciaSalario.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-purple-950 text-purple-300">{totals.otrasAsignaciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-emerald-950">{totals.salarioMensualVES.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td colSpan={2} className="bg-emerald-950"></td>
              <td className="px-2 py-2 bg-emerald-950">{totals.asignacionQuincenal.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-emerald-900 text-emerald-300">{totals.descansoLibresMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="bg-red-950"></td>
              <td className="px-2 py-2 bg-red-950 text-red-300">{totals.ssoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-red-950 text-red-300">{totals.pieMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-red-900 text-yellow-300 border-x-2 border-red-700">{totals.faovMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-red-950 text-red-300">{totals.islrMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-slate-800 text-slate-300">{totals.totalDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-slate-850">{totals.asignaciones1raQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2 py-2 bg-slate-950 text-yellow-400 font-extrabold text-xs">{totals.totalAsignacionesMesDeducciones.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-2.5 py-2 bg-black text-emerald-400 font-extrabold text-xs">{totals.totalAPagar2daQna.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="text-[10px] text-slate-500 italic flex items-center gap-1">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
        <span>Haga clic en cualquiera de las celdas de Cédula, Nombre, Cargo, Ref. USD, Variaciones (Hábiles, Descanso, Extras) o SSO para editarlas directamente. Los cálculos se actualizarán automáticamente.</span>
      </div>
    </div>
  );
}
