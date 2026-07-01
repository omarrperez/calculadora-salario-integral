/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Info, 
  Calculator, 
  CheckCircle, 
  HelpCircle, 
  Coins, 
  Sliders, 
  ArrowRight,
  RefreshCw,
  FileSpreadsheet,
  Save,
  History,
  Trash2,
  FolderOpen,
  Percent,
  Lock,
  Unlock,
  Globe,
  Send,
  Copy,
  Check,
  Settings,
  Users,
  Download
} from 'lucide-react';
import { calculatePeriodBreakdown, getVenezuelanHolidays } from '../utils/calendarUtils';
import { Employee, Company } from '../types';
import { calculateSeniority, calculateVacationDays } from '../utils/salaryUtils';

interface SavedCalculation {
  id: string;
  timestamp: number;
  label: string;
  baseSalary: number;
  startDate: string;
  endDate: string;
  restOption: 'sat-sun' | 'sun-only';
  customDaysHabiles: number | null;
  customDaysLibres: number | null;
  heDiurnasHrs: number;
  heNocturnasHrs: number;
  heFeriadoDomHrs: number;
  overrideMontos: boolean;
  customHeDiurnasMonto: number;
  customHeNocturnasMonto: number;
  customHeFeriadoDomMonto: number;
  sabDomLaborado: number;
  feriadoLaborado: number;
  bonoNocturno: number;
  asigEspecial: number;
  diferenciaSalario: number;
  ad4: number;
  h4: number;
  i4: number;
  restDayPayment: number;
  empNombre?: string;
  empApellido?: string;
  empCedula?: string;
  customHireDate?: string;
  sabDomLaboradoCant?: number;
  feriadoLaboradoCant?: number;
  bonoNocturnoHrs?: number;
}

interface WorkDaysCalculatorProps {
  dailyNormalSalary: number;
  selectedEmployee?: Employee | null;
  employees?: Employee[];
  onSelectEmployee?: (employee: Employee | null) => void;
  companies?: Company[];
  selectedCompanyId?: string;
  onSelectCompanyId?: (companyId: string) => void;
}

export default function WorkDaysCalculator({ 
  dailyNormalSalary, 
  selectedEmployee,
  employees = [],
  onSelectEmployee,
  companies = [],
  selectedCompanyId = 'company-1',
  onSelectCompanyId
}: WorkDaysCalculatorProps) {
  // Primary States
  const [localCompanyId, setLocalCompanyId] = useState<string>(selectedCompanyId);

  useEffect(() => {
    if (selectedCompanyId) {
      setLocalCompanyId(selectedCompanyId);
    }
  }, [selectedCompanyId]);

  const companyEmployees = useMemo(() => {
    return employees.filter(emp => (emp.companyId || 'company-1') === localCompanyId);
  }, [employees, localCompanyId]);

  const [baseSalary, setBaseSalary] = useState<number>(74116.80); // Default to Rina Perez's salary
  const [startDate, setStartDate] = useState<string>('2026-06-16'); // Default to user's Excel period
  const [endDate, setEndDate] = useState<string>('2026-06-30');
  const [restOption, setRestOption] = useState<'sat-sun' | 'sun-only'>('sat-sun');

  // Employee details states
  const [empNombre, setEmpNombre] = useState<string>('Rina');
  const [empApellido, setEmpApellido] = useState<string>('Perez');
  const [empCedula, setEmpCedula] = useState<string>('V-15.123.456');

  // Company Utility Days setting
  const [companyUtilityDays, setCompanyUtilityDays] = useState<number>(120);

  // Local state for hire date when no employee is selected (defaults to 2 years seniority from end date)
  const [customHireDate, setCustomHireDate] = useState<string>('2024-06-16');

  // Synchronize base salary and employee details when selectedEmployee changes
  useEffect(() => {
    if (selectedEmployee) {
      setBaseSalary(selectedEmployee.baseSalary);
      setEmpNombre(selectedEmployee.firstName);
      setEmpApellido(selectedEmployee.lastName);
      setEmpCedula(`${selectedEmployee.documentType}-${selectedEmployee.documentNumber}`);
      setCustomHireDate(selectedEmployee.hireDate);
    }
  }, [selectedEmployee]);

  // Active hire date (uses customHireDate, which is updated when selectedEmployee changes)
  const activeHireDate = customHireDate;

  // Calculate seniority years from activeHireDate up to the calculation's endDate
  const seniority = useMemo(() => {
    try {
      return calculateSeniority(activeHireDate, endDate);
    } catch (e) {
      return { years: 0, months: 0, totalMonths: 0, fractionGreaterSixMonths: false };
    }
  }, [activeHireDate, endDate]);

  // Calculate vacation bonus days automatically (starts at 15, increases by 1 day per year, max 30)
  const vacationBonusDays = useMemo(() => {
    return calculateVacationDays(seniority.years);
  }, [seniority.years]);

  // Load from localStorage on mount or when localCompanyId changes
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`company_utility_days_${localCompanyId}`);
      if (stored) {
        setCompanyUtilityDays(parseInt(stored, 10));
      } else {
        setCompanyUtilityDays(120);
      }
    } catch (e) {
      // ignore
    }
  }, [localCompanyId]);

  const handleUpdateCompanyUtilityDays = (days: number) => {
    setCompanyUtilityDays(days);
    localStorage.setItem(`company_utility_days_${localCompanyId}`, days.toString());
    // Also trigger custom storage event so other components receive update immediately
    window.dispatchEvent(new Event('storage'));
  };

  // Override States for Days & Hours (Initialized to null, reset when date changes)
  const [customDaysHabiles, setCustomDaysHabiles] = useState<number | null>(null);
  const [customDaysLibres, setCustomDaysLibres] = useState<number | null>(null);

  // Hours
  const [heDiurnasHrs, setHeDiurnasHrs] = useState<number>(9);
  const [heNocturnasHrs, setHeNocturnasHrs] = useState<number>(4);
  const [heFeriadoDomHrs, setHeFeriadoDomHrs] = useState<number>(0);

  // Manual Override for computed Montos (no longer active for HE but kept for legacy loaded history support)
  const [overrideMontos, setOverrideMontos] = useState<boolean>(false); 
  const [customHeDiurnasMonto, setCustomHeDiurnasMonto] = useState<number>(4169.07); 
  const [customHeNocturnasMonto, setCustomHeNocturnasMonto] = useState<number>(2107.70); 
  const [customHeFeriadoDomMonto, setCustomHeFeriadoDomMonto] = useState<number>(0);

  // Quantities for automatic calculations
  const [sabDomLaboradoCant, setSabDomLaboradoCant] = useState<number>(0);
  const [feriadoLaboradoCant, setFeriadoLaboradoCant] = useState<number>(0);
  const [bonoNocturnoHrs, setBonoNocturnoHrs] = useState<number>(0);

  // Additional assignments in Bs. (Salarial elements that sum into AD4)
  const [asigEspecial, setAsigEspecial] = useState<number>(0);
  const [diferenciaSalario, setDiferenciaSalario] = useState<number>(0);

  // Automatically calculate stats when dates change
  const stats = useMemo(() => {
    return calculatePeriodBreakdown(startDate, endDate, restOption);
  }, [startDate, endDate, restOption]);

  const autoDaysHabiles = stats.workingDaysCount;
  // In the user's Excel, "Días Libres y Fer." is the sum of weekends (Rest) + Holidays
  const autoDaysLibres = stats.restDaysCount + stats.holidaysCount;

  // Resolve active days (either customized or automatic)
  const diasHabiles = customDaysHabiles !== null ? customDaysHabiles : autoDaysHabiles;
  const diasLibresFer = customDaysLibres !== null ? customDaysLibres : autoDaysLibres;

  // Reset custom overrides whenever date boundaries change, keeping experience fluid
  useEffect(() => {
    setCustomDaysHabiles(null);
    setCustomDaysLibres(null);
  }, [startDate, endDate, restOption]);

  // Handle Preset Ranges
  const applyPreset = (preset: '1q-jun' | '2q-jun' | 'full-jun') => {
    if (preset === '1q-jun') {
      setStartDate('2026-06-01');
      setEndDate('2026-06-15');
      setHeDiurnasHrs(0);
      setHeNocturnasHrs(0);
      setHeFeriadoDomHrs(0);
      setCustomHeDiurnasMonto(0);
      setCustomHeNocturnasMonto(0);
      setCustomHeFeriadoDomMonto(0);
    } else if (preset === '2q-jun') {
      setStartDate('2026-06-16');
      setEndDate('2026-06-30');
      setHeDiurnasHrs(9);
      setHeNocturnasHrs(4);
      setHeFeriadoDomHrs(0);
      setCustomHeDiurnasMonto(4169.07);
      setCustomHeNocturnasMonto(2107.70);
      setCustomHeFeriadoDomMonto(0);
    } else if (preset === 'full-jun') {
      setStartDate('2026-06-01');
      setEndDate('2026-06-30');
      setHeDiurnasHrs(9);
      setHeNocturnasHrs(4);
      setHeFeriadoDomHrs(0);
      setCustomHeDiurnasMonto(4169.07);
      setCustomHeNocturnasMonto(2107.70);
      setCustomHeFeriadoDomMonto(0);
    }
  };

  // Find holidays in the current range to display
  const localHolidays = useMemo(() => {
    if (!startDate || !endDate) return [];
    const startYear = new Date(startDate).getFullYear();
    const endYear = new Date(endDate).getFullYear();
    if (isNaN(startYear) || isNaN(endYear)) return [];

    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
    const allHolidays = years.flatMap(y => getVenezuelanHolidays(y));
    
    return allHolidays.filter(h => h.date >= startDate && h.date <= endDate);
  }, [startDate, endDate]);

  // Hourly base calculations
  const salarioDiario = baseSalary / 30;
  const salarioHorario = salarioDiario / 8;

  // Computed hourly extras montos
  const computedHeDiurnasMonto = salarioHorario * 1.50 * heDiurnasHrs;
  const computedHeNocturnasMonto = (salarioDiario / 8) * 1.50 * 1.30 * heNocturnasHrs; // ((Sueldo Mensual Base / 30) / 8) * 1.5 * 1.3 * Horas = 1.95x
  const computedHeFeriadoDomMonto = salarioHorario * 2.50 * heFeriadoDomHrs;

  // Computed other surcharges based on quantities
  const computedSabDomLaboradoMonto = sabDomLaboradoCant * salarioDiario * 1.50; // 50% surcharge (LOTTT Art 120)
  const computedFeriadoLaboradoMonto = feriadoLaboradoCant * salarioDiario * 1.50; // 50% surcharge (LOTTT Art 120)
  const computedBonoNocturnoMonto = salarioDiario * 0.30 * bonoNocturnoHrs; // (Salario Mensual Base / 30) * 0.3 * Cantidad de Horas

  // Final Montos (respect override flag)
  const heDiurnasMonto = overrideMontos ? customHeDiurnasMonto : computedHeDiurnasMonto;
  const heNocturnasMonto = overrideMontos ? customHeNocturnasMonto : computedHeNocturnasMonto;
  const heFeriadoDomMonto = overrideMontos ? customHeFeriadoDomMonto : computedHeFeriadoDomMonto;
  const sabDomLaboradoMonto = computedSabDomLaboradoMonto;
  const feriadoLaboradoMonto = computedFeriadoLaboradoMonto;
  const bonoNocturnoMonto = computedBonoNocturnoMonto;

  // AD4 Calculation = Sum of all other wages / surcharges
  const ad4 = useMemo(() => {
    return (
      heDiurnasMonto + 
      heNocturnasMonto + 
      heFeriadoDomMonto + 
      sabDomLaboradoMonto + 
      feriadoLaboradoMonto + 
      bonoNocturnoMonto + 
      asigEspecial + 
      diferenciaSalario
    );
  }, [
    heDiurnasMonto, 
    heNocturnasMonto, 
    heFeriadoDomMonto, 
    sabDomLaboradoMonto, 
    feriadoLaboradoMonto, 
    bonoNocturnoMonto, 
    asigEspecial, 
    diferenciaSalario
  ]);

  // H4 Calculation = (Sueldo Base / 30) * Días Hábiles
  const h4 = useMemo(() => {
    return salarioDiario * diasHabiles;
  }, [salarioDiario, diasHabiles]);

  // I4 is the rest days count
  const i4 = diasLibresFer;

  // Final Días de Descanso Payment calculation: ((AD4 + H4) / Días Hábiles) * Días Libres
  const restDayPayment = useMemo(() => {
    if (diasHabiles <= 0) return 0;
    return ((ad4 + h4) / diasHabiles) * i4;
  }, [ad4, h4, diasHabiles, i4]);

  // History and localStorage states
  const [history, setHistory] = useState<SavedCalculation[]>([]);
  const [saveLabel, setSaveLabel] = useState<string>('');

  // External sync states
  const [externalApiUrl, setExternalApiUrl] = useState<string>(() => {
    return localStorage.getItem('external_payroll_api_url') || 'https://api-nomina-venezuela.up.railway.app/api/descansos';
  });
  const [showApiSettings, setShowApiSettings] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [syncPayload, setSyncPayload] = useState<string>('');
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);

  // Save external API URL whenever it changes
  useEffect(() => {
    localStorage.setItem('external_payroll_api_url', externalApiUrl);
  }, [externalApiUrl]);

  const handleSyncToExternalPayroll = async () => {
    setSyncStatus('sending');
    setSyncMessage('Iniciando transmisión de datos...');
    setCopiedPayload(false);

    const payload = {
      cedula: empCedula,
      nombre: `${empNombre} ${empApellido}`.trim(),
      periodo_desde: startDate,
      periodo_hasta: endDate,
      sueldo_base: baseSalary,
      dias_habiles: diasHabiles,
      dias_libres_feriados: diasLibresFer,
      horas_extras_diurnas_hrs: heDiurnasHrs,
      horas_extras_nocturnas_hrs: heNocturnasHrs,
      horas_extras_feriado_dom_hrs: heFeriadoDomHrs,
      monto_ad4_recargos: Number(ad4.toFixed(2)),
      otras_asignaciones_salariales: Number(ad4.toFixed(2)),
      "Otras Asignaciones Salariales": Number(ad4.toFixed(2)),
      monto_h4_asignacion_basica: Number(h4.toFixed(2)),
      pago_descanso_calculado: Number(restDayPayment.toFixed(2)),
      timestamp: Date.now()
    };

    const payloadStr = JSON.stringify(payload, null, 2);
    setSyncPayload(payloadStr);

    try {
      const res = await fetch(externalApiUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: payloadStr
      });

      if (res.ok || res.status === 200 || res.status === 201) {
        setSyncStatus('success');
        setSyncMessage(`¡Éxito! Los cálculos del trabajador fueron transmitidos y sincronizados de manera automática en el hosting externo.`);
      } else {
        throw new Error(`El servidor de destino respondió con código de estado HTTP ${res.status}`);
      }
    } catch (err: any) {
      console.warn("Direct POST request failed:", err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Error de conexión / CORS. El servidor remoto no permitió la petición directa debido a políticas de CORS o problemas de red.');
    }
  };

  const handleDownloadJson = () => {
    const payload = {
      cedula: empCedula,
      nombre: `${empNombre} ${empApellido}`.trim(),
      periodo_desde: startDate,
      periodo_hasta: endDate,
      sueldo_base: baseSalary,
      dias_habiles: diasHabiles,
      dias_libres_feriados: diasLibresFer,
      horas_extras_diurnas_hrs: heDiurnasHrs,
      horas_extras_nocturnas_hrs: heNocturnasHrs,
      horas_extras_feriado_dom_hrs: heFeriadoDomHrs,
      monto_ad4_recargos: Number(ad4.toFixed(2)),
      otras_asignaciones_salariales: Number(ad4.toFixed(2)),
      "Otras Asignaciones Salariales": Number(ad4.toFixed(2)),
      monto_h4_asignacion_basica: Number(h4.toFixed(2)),
      pago_descanso_calculado: Number(restDayPayment.toFixed(2)),
      timestamp: Date.now()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = `${empNombre}_${empApellido}`.replace(/\s+/g, '_');
    link.download = `Export_Nomina_${safeName}_${startDate}_al_${endDate}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportToLocalSheet = () => {
    try {
      setSyncStatus('idle');
      
      // Load active exchange rate to sync wages accurately without rounding errors
      const storedRate = localStorage.getItem('bcv_usd_exchange_rate');
      const activeRate = storedRate ? parseFloat(storedRate) : 36.50;

      const stored = localStorage.getItem(`vzl_payroll_sheet_rows_${localCompanyId}`);
      let currentRows: any[] = [];
      if (stored) {
        try {
          currentRows = JSON.parse(stored);
        } catch (e) {
          // ignore
        }
      }

      const normEmpCedula = empCedula.replace(/[^0-9]/g, '');
      let targetRowIndex = -1;

      if (normEmpCedula !== '') {
        targetRowIndex = currentRows.findIndex(row => {
          const normRowCedula = (row.cedula || '').replace(/[^0-9]/g, '');
          return normRowCedula === normEmpCedula;
        });
      }

      if (targetRowIndex === -1) {
        const fullName = `${empNombre} ${empApellido}`.toLowerCase().trim();
        targetRowIndex = currentRows.findIndex(row => {
          const rowName = (row.nombre || '').toLowerCase().trim();
          return rowName.includes(empNombre.toLowerCase().trim()) || fullName.includes(rowName);
        });
      }

      const exportPayload = {
        cedula: empCedula || 'V-00.000.000',
        nombre: `${empNombre} ${empApellido}`.trim(),
        diasHabiles: diasHabiles,
        diasLibresFer: diasLibresFer,
        horasExtrasDiurnas: heDiurnasHrs,
        horasExtrasNocturnas: heNocturnasHrs,
        horasExtrasFeriadoDom: heFeriadoDomHrs,
        bonoNocturnoDias: bonoNocturnoHrs,
        sabadoDomingoLaborado: sabDomLaboradoCant,
        feriadoLaborado: feriadoLaboradoCant,
        asigEspecial: asigEspecial,
        diferenciaSalario: diferenciaSalario,
        otrasAsignaciones: Number(ad4.toFixed(2)),
        horasExtrasDiurnasMontoOverride: heDiurnasMonto,
        horasExtrasNocturnasMontoOverride: heNocturnasMonto,
        horasExtrasFeriadoDomMontoOverride: heFeriadoDomMonto,
        bonoNocturnoMontoOverride: bonoNocturnoMonto,
        sabadoDomingoLaboradoMontoOverride: sabDomLaboradoMonto,
        feriadoLaboradoMontoOverride: feriadoLaboradoMonto,
        descansoLibresMontoOverride: restDayPayment,
        otrasAsignacionesOverride: Number(ad4.toFixed(2)),
        timestamp: new Date().toISOString()
      };

      setSyncPayload(JSON.stringify(exportPayload, null, 2));

      if (targetRowIndex === -1) {
        // If not found, create a new row in the local sheet!
        const newRow = {
          id: `row-${Date.now()}`,
          cedula: empCedula || 'V-00.000.000',
          nombre: `${empNombre} ${empApellido}`.trim() || 'Nuevo Trabajador',
          fechaIngreso: '2025-01-01',
          empresa: companies.find(c => c.id === localCompanyId)?.name || 'TRANSPORTE MARIA',
          cargo: 'Operario',
          salarioUSD: Number((baseSalary / activeRate).toFixed(4)) || 100,
          diasHabiles: diasHabiles,
          diasLibresFer: diasLibresFer,
          horasExtrasDiurnas: heDiurnasHrs,
          horasExtrasNocturnas: heNocturnasHrs,
          horasExtrasFeriadoDom: heFeriadoDomHrs,
          bonoNocturnoDias: bonoNocturnoHrs,
          sabadoDomingoLaborado: sabDomLaboradoCant,
          feriadoLaborado: feriadoLaboradoCant,
          ausenciaInjustificada: 0,
          permisoRemunerado: 0,
          reposo: 0,
          diasDisfrute: 0,
          fechaInicioVac: '',
          fechaReincVac: '',
          asigEspecial: asigEspecial,
          diferenciaSalario: diferenciaSalario,
          otrasAsignaciones: Number(ad4.toFixed(2)),
          horasExtrasDiurnasMontoOverride: heDiurnasMonto,
          horasExtrasNocturnasMontoOverride: heNocturnasMonto,
          horasExtrasFeriadoDomMontoOverride: heFeriadoDomMonto,
          bonoNocturnoMontoOverride: bonoNocturnoMonto,
          sabadoDomingoLaboradoMontoOverride: sabDomLaboradoMonto,
          feriadoLaboradoMontoOverride: feriadoLaboradoMonto,
          descansoLibresMontoOverride: restDayPayment,
          otrasAsignacionesOverride: Number(ad4.toFixed(2)),
          asignaciones1raQna: Math.round((baseSalary / 2) * 0.40), // estimate quincena safely
          cantidadSSO: 5,
          cantidadPIE: 5,
          islrPercent: 0.00,
          prestamosDeducciones: 0,
          comentarios: 'Exportado de Control de Días'
        };
        currentRows.push(newRow);
        localStorage.setItem(`vzl_payroll_sheet_rows_${localCompanyId}`, JSON.stringify(currentRows));
        setSyncStatus('success');
        setSyncMessage(`¡Registro de ${empNombre} ${empApellido} no se encontró en la Sábana de Nómina local y fue creado con éxito con los datos actualizados!`);
      } else {
        // Update existing row
        const updatedRow = {
          ...currentRows[targetRowIndex],
          salarioUSD: Number((baseSalary / activeRate).toFixed(4)) || 100, // Sync base salary too!
          diasHabiles: diasHabiles,
          diasLibresFer: diasLibresFer,
          horasExtrasDiurnas: heDiurnasHrs,
          horasExtrasNocturnas: heNocturnasHrs,
          horasExtrasFeriadoDom: heFeriadoDomHrs,
          bonoNocturnoDias: bonoNocturnoHrs,
          sabadoDomingoLaborado: sabDomLaboradoCant,
          feriadoLaborado: feriadoLaboradoCant,
          asigEspecial: asigEspecial,
          diferenciaSalario: diferenciaSalario,
          otrasAsignaciones: Number(ad4.toFixed(2)), // new field value "Otras Asignaciones Salariales" mapped to otrasAsignaciones in sheet
          horasExtrasDiurnasMontoOverride: heDiurnasMonto,
          horasExtrasNocturnasMontoOverride: heNocturnasMonto,
          horasExtrasFeriadoDomMontoOverride: heFeriadoDomMonto,
          bonoNocturnoMontoOverride: bonoNocturnoMonto,
          sabadoDomingoLaboradoMontoOverride: sabDomLaboradoMonto,
          feriadoLaboradoMontoOverride: feriadoLaboradoMonto,
          descansoLibresMontoOverride: restDayPayment,
          otrasAsignacionesOverride: Number(ad4.toFixed(2)),
          comentarios: `Actualizado de Control de Días (${new Date().toLocaleDateString()})`
        };
        currentRows[targetRowIndex] = updatedRow;
        localStorage.setItem(`vzl_payroll_sheet_rows_${localCompanyId}`, JSON.stringify(currentRows));
        setSyncStatus('success');
        setSyncMessage(`¡Datos de ${empNombre} ${empApellido} exportados y actualizados con éxito en la Sábana de Nómina local!`);
      }
      
      // Dispatch storage event to make sure other windows or components receive it instantly
      window.dispatchEvent(new Event('storage'));
    } catch (err: any) {
      setSyncStatus('error');
      setSyncMessage(`Error al exportar: ${err.message}`);
    }
  };

  // Load history from localStorage on mount or when localCompanyId changes
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`work_days_calc_history_${localCompanyId}`);
      if (stored) {
        setHistory(JSON.parse(stored));
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.error("Error reading calculation history from localStorage", e);
    }
  }, [localCompanyId]);

  const saveHistory = (newHistory: SavedCalculation[]) => {
    setHistory(newHistory);
    localStorage.setItem(`work_days_calc_history_${localCompanyId}`, JSON.stringify(newHistory));
  };

  const handleSaveCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    const label = saveLabel.trim() || `Cálculo - ${new Date().toLocaleDateString('es-VE')} ${new Date().toLocaleTimeString('es-VE', {hour: '2-digit', minute:'2-digit'})}`;
    
    const newRecord: SavedCalculation = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      label,
      baseSalary,
      startDate,
      endDate,
      restOption,
      customDaysHabiles,
      customDaysLibres,
      heDiurnasHrs,
      heNocturnasHrs,
      heFeriadoDomHrs,
      overrideMontos,
      customHeDiurnasMonto,
      customHeNocturnasMonto,
      customHeFeriadoDomMonto,
      sabDomLaborado: sabDomLaboradoMonto,
      feriadoLaborado: feriadoLaboradoMonto,
      bonoNocturno: bonoNocturnoMonto,
      asigEspecial,
      diferenciaSalario,
      ad4,
      h4,
      i4,
      restDayPayment,
      empNombre,
      empApellido,
      empCedula,
      customHireDate,
      sabDomLaboradoCant,
      feriadoLaboradoCant,
      bonoNocturnoHrs
    };

    const updated = [newRecord, ...history];
    saveHistory(updated);
    setSaveLabel('');
  };

  const handleLoadCalculation = (calc: SavedCalculation) => {
    setBaseSalary(calc.baseSalary);
    setStartDate(calc.startDate);
    setEndDate(calc.endDate);
    setRestOption(calc.restOption);
    setCustomDaysHabiles(calc.customDaysHabiles);
    setCustomDaysLibres(calc.customDaysLibres);
    setHeDiurnasHrs(calc.heDiurnasHrs);
    setHeNocturnasHrs(calc.heNocturnasHrs);
    setHeFeriadoDomHrs(calc.heFeriadoDomHrs ?? 0);
    setOverrideMontos(false);
    setCustomHeDiurnasMonto(calc.customHeDiurnasMonto);
    setCustomHeNocturnasMonto(calc.customHeNocturnasMonto);
    setCustomHeFeriadoDomMonto(calc.customHeFeriadoDomMonto ?? 0);
    setAsigEspecial(calc.asigEspecial);
    setDiferenciaSalario(calc.diferenciaSalario);
    
    // Load new fields
    setEmpNombre(calc.empNombre ?? 'Rina');
    setEmpApellido(calc.empApellido ?? 'Perez');
    setEmpCedula(calc.empCedula ?? 'V-15.123.456');
    setCustomHireDate(calc.customHireDate ?? '2024-06-16');
    setSabDomLaboradoCant(calc.sabDomLaboradoCant ?? 0);
    setFeriadoLaboradoCant(calc.feriadoLaboradoCant ?? 0);
    setBonoNocturnoHrs(calc.bonoNocturnoHrs ?? 0);
  };

  const handleDeleteCalculation = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    saveHistory(updated);
  };

  const handleClearHistory = () => {
    if (window.confirm('¿Está seguro de que desea eliminar todo el historial de cálculos?')) {
      saveHistory([]);
    }
  };

  return (
    <div className="bg-white rounded border border-slate-300 shadow-md p-5 space-y-6 animate-fade-in" id="work-days-calculator-root">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-4 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-900 rounded text-white shadow-sm">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-sm uppercase tracking-tight text-slate-900 flex items-center gap-2">
              Control de Días Hábiles, Feriados y Descansos
              <span className="bg-blue-100 border border-blue-200 text-blue-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono">
                LOTTT Art. 119
              </span>
            </h3>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              Fórmula Real de Sábana de Nómina — Cálculo interactivo de incidencias sobre días de descanso.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-bold border border-amber-200 uppercase">
            {companies.find(c => c.id === localCompanyId)?.name || 'EMPRESA ACTIVA'}
          </span>
        </div>
      </div>

      {/* SECCIÓN DE SELECCIÓN RÁPIDA DE TRABAJADORES */}
      <div className="bg-indigo-50/50 border border-indigo-200 rounded p-4 space-y-3 shadow-xs">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 flex items-center justify-between font-sans">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-600" /> SELECCIÓN RÁPIDA DE TRABAJADOR (CÁLCULO AUTOMÁTICO)
          </span>
          <span className="bg-indigo-100 text-indigo-800 text-[8px] font-extrabold px-1.5 py-0.5 rounded font-mono uppercase">
            {companyEmployees.length} Registrados
          </span>
        </h4>
        
        {companyEmployees.length === 0 ? (
          <div className="text-center py-4 bg-white/50 border border-dashed border-indigo-200 rounded text-[11px] text-slate-500 font-sans">
            No hay trabajadores registrados en esta empresa. Registre personal en la pestaña "Trabajadores" para usar la selección rápida aquí.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-[160px] overflow-y-auto pr-1">
            {companyEmployees.map((emp) => {
              const isSelected = selectedEmployee?.id === emp.id;
              return (
                <button
                  key={emp.id}
                  onClick={() => {
                    if (onSelectEmployee) {
                      onSelectEmployee(emp);
                    }
                  }}
                  className={`w-full text-left p-2.5 rounded border transition-all cursor-pointer flex flex-col justify-between h-full group ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-700 text-white ring-2 ring-indigo-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/20 text-slate-800'
                  }`}
                  type="button"
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="font-sans font-bold text-xs uppercase truncate leading-tight">
                      {emp.firstName} {emp.lastName}
                    </div>
                    {isSelected && (
                      <span className="bg-white text-indigo-700 rounded-full p-0.5">
                        <Check className="w-3 h-3 text-indigo-600 font-bold" />
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-1.5 flex items-center justify-between w-full text-[9px] font-mono">
                    <span className={isSelected ? 'text-indigo-200' : 'text-slate-400'}>
                      {emp.documentType}-{emp.documentNumber}
                    </span>
                    <span className={`font-bold ${isSelected ? 'text-yellow-300' : 'text-indigo-600'}`}>
                      {emp.salaryCurrency === 'USD' 
                        ? `${emp.baseSalaryUSD?.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} USD`
                        : `Bs. ${emp.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
                      }
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Date Range Selector and Preset Buttons */}
      <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 font-sans">
            <CalendarIcon className="w-3.5 h-3.5 text-blue-600" /> 1. Definición del Período de Nómina
          </h4>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => applyPreset('1q-jun')} 
              className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                startDate === '2026-06-01' && endDate === '2026-06-15'
                  ? 'bg-slate-800 text-white border-slate-800' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              1ra Qna Junio
            </button>
            <button 
              onClick={() => applyPreset('2q-jun')} 
              className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                startDate === '2026-06-16' && endDate === '2026-06-30'
                  ? 'bg-slate-800 text-white border-slate-800' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              2da Qna Junio
            </button>
            <button 
              onClick={() => applyPreset('full-jun')} 
              className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                startDate === '2026-06-01' && endDate === '2026-06-30'
                  ? 'bg-slate-800 text-white border-slate-800' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Junio Completo
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans">
              Fecha Desde
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-white text-slate-800"
              id="period-start"
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-white text-slate-800"
              id="period-end"
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans">
              Jornada / Descansos
            </label>
            <select
              value={restOption}
              onChange={(e) => setRestOption(e.target.value as 'sat-sun' | 'sun-only')}
              className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-sans focus:outline-none focus:border-slate-800 transition-all bg-white text-slate-800 font-semibold"
              id="period-rest-option"
            >
              <option value="sat-sun">Lunes a Viernes (Sábado y Domingo Descanso)</option>
              <option value="sun-only">Lunes a Sábado (Solo Domingo Descanso)</option>
            </select>
          </div>
        </div>
      </div>

      {/* CONFIGURACIÓN DE UTILIDADES DE LA EMPRESA & CALCULADORA DE SALARIO INTEGRAL */}
      <div className="bg-indigo-50 border border-indigo-200 rounded p-4 space-y-4 shadow-sm" id="company-utility-days-config">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          {/* Left Column: Controls */}
          <div className="space-y-3.5 lg:w-1/2">
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 font-sans">
                <Percent className="w-4 h-4 text-indigo-600" /> 1. Días de Utilidades de la Empresa
              </h4>
              <p className="text-[11px] text-indigo-700 leading-relaxed">
                Seleccione los días de utilidades que se pagan en su empresa para el cálculo de la alícuota de utilidades.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded border border-indigo-200 shrink-0 shadow-xs">
              {[30, 60, 90, 120].map((days) => (
                <button
                  key={days}
                  onClick={() => handleUpdateCompanyUtilityDays(days)}
                  className={`px-3 py-1 text-xs font-bold font-mono rounded transition-all cursor-pointer ${
                    companyUtilityDays === days
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-indigo-700 hover:text-indigo-900'
                  }`}
                  type="button"
                  id={`btn-utilidades-${days}`}
                >
                  {days} días
                </button>
              ))}
              
              {/* Custom Input */}
              <div className="flex items-center border-l border-indigo-150 pl-2 ml-1">
                <input
                  type="number"
                  value={companyUtilityDays}
                  onChange={(e) => handleUpdateCompanyUtilityDays(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-12 text-center bg-indigo-50/50 border border-indigo-200 rounded text-xs font-bold text-indigo-900 font-mono focus:outline-none focus:border-indigo-600 py-0.5"
                  placeholder="Otro"
                  min="1"
                  max="360"
                  id="input-utilidades-custom"
                />
                <span className="text-[10px] font-bold text-indigo-700 ml-1 font-sans font-mono">d.</span>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 font-sans">
                <CalendarIcon className="w-4 h-4 text-indigo-600" /> 2. Datos del Trabajador & Bono Vacacional (LOTTT Art. 192)
              </h4>
              <p className="text-[11px] text-indigo-700 leading-relaxed">
                Ingrese los datos del trabajador para personalizar la base de cálculo y determinar su antigüedad y alícuota de bono vacacional de forma automática.
              </p>
            </div>

            <div className="bg-white p-3 rounded border border-indigo-150 shadow-2xs space-y-3">
              {/* Selector de Empresa */}
              <div className="space-y-1">
                <label className="block text-[8px] font-extrabold text-indigo-700 uppercase tracking-wider font-sans">
                  Seleccionar Empresa para ver sus empleados:
                </label>
                <select
                  value={localCompanyId}
                  onChange={(e) => {
                    const newCompanyId = e.target.value;
                    setLocalCompanyId(newCompanyId);
                    if (onSelectCompanyId) {
                      onSelectCompanyId(newCompanyId);
                    }
                    // Select first employee of this company
                    const companyEmps = employees.filter(x => (x.companyId || 'company-1') === newCompanyId);
                    if (onSelectEmployee) {
                      onSelectEmployee(companyEmps[0] || null);
                    }
                  }}
                  className="w-full text-xs font-bold bg-indigo-50/50 border border-indigo-200 rounded p-1.5 text-indigo-900 focus:outline-none focus:border-indigo-600 shadow-2xs cursor-pointer font-sans"
                  id="select-empresa-control-dias"
                >
                  {companies.map((comp) => (
                    <option key={comp.id} value={comp.id}>
                      🏢 {comp.name} ({comp.rif})
                    </option>
                  ))}
                </select>
              </div>

              {/* Selector de Trabajador Registrado */}
              <div className="space-y-1">
                <label className="block text-[8px] font-extrabold text-indigo-700 uppercase tracking-wider font-sans">
                  Seleccionar Trabajador de la Empresa Seleccionada:
                </label>
                <select
                  value={selectedEmployee ? selectedEmployee.id : 'manual'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'manual') {
                      if (onSelectEmployee) onSelectEmployee(null);
                    } else {
                      const emp = employees.find(x => x.id === val);
                      if (emp && onSelectEmployee) {
                        onSelectEmployee(emp);
                      }
                    }
                  }}
                  className="w-full text-xs font-bold bg-indigo-50/50 border border-indigo-200 rounded p-1.5 text-indigo-900 focus:outline-none focus:border-indigo-600 shadow-2xs cursor-pointer font-sans"
                  id="select-trabajador-control-dias"
                >
                  <option value="manual">✍️ SIMULACIÓN MANUAL (ESCRIBIR DATOS)</option>
                  {companyEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      👤 {emp.firstName} {emp.lastName} ({emp.documentType}-{emp.documentNumber})
                    </option>
                  ))}
                </select>
              </div>

              {selectedEmployee ? (
                <div className="flex items-center justify-between text-[10px] bg-green-50 px-2 py-1.5 rounded border border-green-200">
                  <span className="text-green-800 font-bold uppercase flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Sincronizado con Trabajador Activo
                  </span>
                  <span className="text-green-900 font-bold">{selectedEmployee.firstName} {selectedEmployee.lastName}</span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-[10px] bg-amber-50 px-2 py-1.5 rounded border border-amber-200">
                  <span className="text-amber-800 font-bold uppercase flex items-center gap-1">
                    <Unlock className="w-3.5 h-3.5" /> Modo Manual / Simulación Libre
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Nombre</label>
                  <input
                    type="text"
                    value={empNombre}
                    onChange={(e) => setEmpNombre(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:outline-none focus:border-indigo-600 shadow-2xs uppercase"
                    placeholder="Ej. Rina"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Apellido</label>
                  <input
                    type="text"
                    value={empApellido}
                    onChange={(e) => setEmpApellido(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:outline-none focus:border-indigo-600 shadow-2xs uppercase"
                    placeholder="Ej. Perez"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Cédula</label>
                  <input
                    type="text"
                    value={empCedula}
                    onChange={(e) => setEmpCedula(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:outline-none focus:border-indigo-600 shadow-2xs uppercase"
                    placeholder="Ej. V-15.123.456"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Fecha de Ingreso</label>
                  <input
                    type="date"
                    value={customHireDate}
                    onChange={(e) => setCustomHireDate(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:outline-none focus:border-indigo-600 shadow-2xs"
                    id="input-fecha-ingreso-calc"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center pt-2 border-t border-indigo-100">
                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                  <span className="text-[8px] font-bold text-slate-500 uppercase block font-sans">Antigüedad Calculada</span>
                  <span className="text-xs font-extrabold text-slate-800 font-mono">
                    {seniority.years} {seniority.years === 1 ? 'año' : 'años'} {seniority.months} {seniority.months === 1 ? 'mes' : 'meses'}
                  </span>
                </div>
                <div className="bg-indigo-50/50 p-2 rounded border border-indigo-100">
                  <span className="text-[8px] font-bold text-indigo-700 uppercase block font-sans">Bono Vacacional (Art. 192)</span>
                  <span className="text-xs font-extrabold text-indigo-900 font-mono">
                    {vacationBonusDays} días
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Calculations & Explanation */}
          <div className="bg-white border border-indigo-150 rounded p-4 lg:w-1/2 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between border-b border-indigo-100 pb-1.5 mb-2">
                <span className="text-[10px] font-bold text-indigo-900 uppercase font-sans tracking-wide">
                  Desglose Matemático del Salario Integral
                </span>
                <span className="text-[8px] bg-indigo-100 text-indigo-800 font-extrabold px-1.5 py-0.5 rounded font-mono uppercase">
                  Art. 122 LOTTT
                </span>
              </div>

              {/* Step-by-Step Math */}
              <div className="space-y-2 font-mono text-[11px] text-slate-700">
                <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded border border-slate-100">
                  <span>1. Salario Normal Diario:</span>
                  <span className="font-bold text-slate-900">
                    Bs. {salarioDiario.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}/día
                    <span className="text-[9px] text-slate-400 font-sans block text-right">({baseSalary.toLocaleString('es-VE')} / 30)</span>
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded border border-slate-100">
                  <span>2. Alícuota de Utilidades:</span>
                  <span className="font-bold text-slate-900">
                    + Bs. {((companyUtilityDays / 360) * salarioDiario).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}/día
                    <span className="text-[9px] text-slate-400 font-sans block text-right">({companyUtilityDays}d. / 360) * {salarioDiario.toLocaleString('es-VE', { maximumFractionDigits: 2 })}</span>
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded border border-slate-100">
                  <span>3. Alícuota Bono Vacacional:</span>
                  <span className="font-bold text-slate-900">
                    + Bs. {((vacationBonusDays / 360) * salarioDiario).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}/día
                    <span className="text-[9px] text-slate-400 font-sans block text-right">({vacationBonusDays}d. / 360) * {salarioDiario.toLocaleString('es-VE', { maximumFractionDigits: 2 })}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Total Results */}
            <div className="mt-4 pt-3 border-t border-indigo-100 grid grid-cols-2 gap-3 bg-indigo-50/40 p-2.5 rounded">
              <div className="text-center border-r border-indigo-100">
                <span className="text-[8px] font-bold text-indigo-700 uppercase block font-sans">S. Integral Diario</span>
                <span className="text-sm font-extrabold text-indigo-900 font-mono">
                  Bs. {(salarioDiario + ((companyUtilityDays / 360) * salarioDiario) + ((vacationBonusDays / 360) * salarioDiario)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="text-center">
                <span className="text-[8px] font-bold text-indigo-700 uppercase block font-sans">S. Integral Mensual</span>
                <span className="text-sm font-extrabold text-indigo-900 font-mono">
                  Bs. {((salarioDiario + ((companyUtilityDays / 360) * salarioDiario) + ((vacationBonusDays / 360) * salarioDiario)) * 30).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Theoretical Info Text from User */}
        <div className="border-t border-indigo-150 pt-2.5 text-[10px] text-indigo-800 leading-relaxed space-y-1.5 font-sans">
          <div className="flex gap-1.5 items-start">
            <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
            <p>
              <strong>Concepto Legal (LOTTT Art. 122):</strong> El Salario Integral es el monto que da como resultado la suma del salario normal más las alícuotas del bono vacacional y de utilidades. Es la base obligatoria para calcular las Prestaciones Sociales (Art. 142) y el aporte patronal y laboral al Fondo de Ahorro Obligatorio de Vivienda (FAOV).
            </p>
          </div>
          <p className="bg-white/50 border border-indigo-100 rounded px-2.5 py-1.5 text-slate-600 font-mono text-[9px]">
            <strong className="text-indigo-900">Ejemplo práctico de validación:</strong> Salario mensual de 130 Bs (diario 4.33 Bs). Alícuota Utilidades (30 días/360) = 0.36 Bs. Alícuota Bono Vacacional (15 días/360) = 0.18 Bs. Salario Integral Diario = 4.33 + 0.36 + 0.18 = <strong>4.87 Bs.</strong>
          </p>
        </div>
      </div>

      {/* Main Grid: Left calendar stats, Right real calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column: Calendar Days, Holidays & Overrides (4 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded p-4 space-y-3 shadow-2xs">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between font-sans border-b border-slate-100 pb-2">
              <span>2. Desglose del Período</span>
              <span className="text-[9px] font-mono text-slate-400 capitalize">Reales: {stats.totalDays} Días</span>
            </h4>

            {/* Micro Stats Row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 bg-slate-50 border border-slate-200 rounded text-center">
                <p className="text-[8px] font-bold text-slate-500 uppercase">Totales</p>
                <p className="text-sm font-extrabold text-slate-800 font-mono mt-0.5">{stats.totalDays}</p>
              </div>
              <div className="p-2 bg-blue-50 border border-blue-150 rounded text-center">
                <p className="text-[8px] font-bold text-blue-700 uppercase">Hábiles Aut.</p>
                <p className="text-sm font-extrabold text-blue-900 font-mono mt-0.5">{autoDaysHabiles}</p>
              </div>
              <div className="p-2 bg-emerald-50 border border-emerald-150 rounded text-center">
                <p className="text-[8px] font-bold text-emerald-700 uppercase">Libres Aut.</p>
                <p className="text-sm font-extrabold text-emerald-900 font-mono mt-0.5">{autoDaysLibres}</p>
              </div>
            </div>

            {/* Overrides / Manual inputs section */}
            <div className="bg-amber-50/50 border border-amber-200 rounded p-2.5 space-y-2">
              <div className="flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <p className="text-[9px] font-bold text-amber-800 uppercase font-sans">Ajustar / Forzar Días de Nómina</p>
              </div>
              <p className="text-[9px] text-amber-700 leading-normal">
                Modifica los días aquí para simular reincorporación, vacaciones parciales o forzar días exactos de nómina (ej: 10 hábiles / 5 libres).
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Días Hábiles (DIAS HABILES)</label>
                  <div className="flex items-center gap-1">
                    <input 
                      type="number" 
                      value={diasHabiles} 
                      onChange={(e) => setCustomDaysHabiles(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-amber-500 text-center"
                    />
                    {customDaysHabiles !== null && (
                      <button 
                        onClick={() => setCustomDaysHabiles(null)} 
                        className="text-[8px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 px-1 py-0.5 rounded"
                        title="Restaurar automático"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Días Libres y Fer (I4)</label>
                  <div className="flex items-center gap-1">
                    <input 
                      type="number" 
                      value={diasLibresFer} 
                      onChange={(e) => setCustomDaysLibres(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-amber-500 text-center"
                    />
                    {customDaysLibres !== null && (
                      <button 
                        onClick={() => setCustomDaysLibres(null)} 
                        className="text-[8px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 px-1 py-0.5 rounded"
                        title="Restaurar automático"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* List of coinciding holidays */}
            <div className="space-y-1.5">
              <p className="text-[9px] font-bold text-slate-500 uppercase font-sans">Feriados en el período ({localHolidays.length}):</p>
              {localHolidays.length > 0 ? (
                <div className="space-y-1">
                  {localHolidays.map((h) => (
                    <div key={h.date} className="flex justify-between items-center bg-red-50/50 border border-red-100 p-1.5 rounded text-[9px]">
                      <span className="font-semibold text-red-800 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                        {h.name}
                      </span>
                      <span className="font-mono text-red-600 font-bold">
                        {h.date.split('-').reverse().join('/')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[9px] text-slate-400 italic">No hay feriados nacionales en este período.</p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-250 p-2.5 rounded text-[9px] leading-relaxed text-blue-900">
              <div className="flex gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block mb-0.5 uppercase tracking-wider text-[8px]">Comportamiento de la Quincena:</strong>
                  En Venezuela, el salario mensual fijo ya incluye la remuneración básica de los días de descanso. La fórmula recalculada calcula cuánto más se debe pagar de descanso quincenal debido a la incidencia de recargos (como horas extras).
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Payroll REST Calculator (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 font-sans">
                <Coins className="w-4 h-4 text-emerald-600" /> 3. Calculadora de Incidencia de Descanso (Excel de Referencia)
              </h4>
              
              <div className="flex items-center gap-2">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase flex items-center gap-1 select-none">
                  <input 
                    type="checkbox" 
                    checked={overrideMontos}
                    onChange={(e) => setOverrideMontos(e.target.checked)}
                    className="rounded border-slate-300 focus:ring-0 text-slate-950"
                  />
                  Forzar Montos Exactos de Horas Extras
                </label>
              </div>
            </div>

            {/* Secciones de Entradas */}
            <div className="space-y-4">
              {/* Bloque 1: Salario Mensual Base */}
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <label className="block text-[9px] font-bold text-slate-700 uppercase mb-1 font-sans">
                  Sueldo Mensual Base (Bs.)
                </label>
                <div className="flex gap-3 items-center">
                  <input
                    type="number"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full max-w-xs rounded border border-slate-300 px-2.5 py-1 text-sm font-mono font-bold text-slate-800 bg-yellow-50 focus:outline-none focus:border-slate-800"
                  />
                  <div className="flex flex-col text-[8px] font-mono text-slate-500">
                    <span>Sueldo Diario Normal: <strong className="text-slate-800">{salarioDiario.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs.</strong></span>
                    <span>Valor Hora Ordinaria: <strong className="text-slate-800">{salarioHorario.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs.</strong></span>
                  </div>
                </div>
              </div>

              {/* Bloque 2: Calculadora de Horas Extras con recargos de ley */}
              <div className="bg-white border border-slate-200 rounded p-4 space-y-3.5">
                <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider font-sans border-b border-slate-100 pb-1.5">
                  Control de Horas Extras e Incidencias (LOTTT)
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Diurnas */}
                  <div className="space-y-2 bg-blue-50/30 p-2.5 border border-blue-100 rounded">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-blue-900 uppercase">1. H.E. Diurnas</span>
                      <span className="text-[8px] font-mono bg-blue-100 text-blue-800 px-1 py-0.2 rounded font-bold">1.50x (50%)</span>
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Horas realizadas</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={heDiurnasHrs}
                        onChange={(e) => setHeDiurnasHrs(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full border border-slate-300 bg-white rounded px-2 py-0.5 text-xs font-mono text-slate-800 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block uppercase">Monto Calculado</span>
                      <span className="text-xs font-mono font-extrabold text-blue-800">
                        {computedHeDiurnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs.
                      </span>
                    </div>
                    
                    {overrideMontos && (
                      <div className="pt-1.5 border-t border-blue-100">
                        <label className="block text-[8px] font-bold text-amber-700 uppercase mb-0.5">Monto Manual (Bs.)</label>
                        <input 
                          type="number"
                          step="0.01"
                          value={customHeDiurnasMonto}
                          onChange={(e) => setCustomHeDiurnasMonto(parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-amber-300 rounded px-1.5 py-0.5 text-xs font-mono text-slate-800 font-bold focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* Nocturnas */}
                  <div className="space-y-2 bg-purple-50/30 p-2.5 border border-purple-100 rounded">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-purple-900 uppercase">2. H.E. Nocturnas</span>
                      <span className="text-[8px] font-mono bg-purple-100 text-purple-800 px-1 py-0.2 rounded font-bold" title="1.50 * 1.30 (Recargo de Horas Extras Nocturnas)">1.95x (95%)</span>
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Horas realizadas</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={heNocturnasHrs}
                        onChange={(e) => setHeNocturnasHrs(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full border border-slate-300 bg-white rounded px-2 py-0.5 text-xs font-mono text-slate-800 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block uppercase">Monto Calculado</span>
                      <span className="text-xs font-mono font-extrabold text-purple-800">
                        {computedHeNocturnasMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs.
                      </span>
                    </div>

                    {overrideMontos && (
                      <div className="pt-1.5 border-t border-purple-100">
                        <label className="block text-[8px] font-bold text-amber-700 uppercase mb-0.5">Monto Manual (Bs.)</label>
                        <input 
                          type="number"
                          step="0.01"
                          value={customHeNocturnasMonto}
                          onChange={(e) => setCustomHeNocturnasMonto(parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-amber-300 rounded px-1.5 py-0.5 text-xs font-mono text-slate-800 font-bold focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* Feriados / Domingos */}
                  <div className="space-y-2 bg-rose-50/30 p-2.5 border border-rose-100 rounded">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-rose-900 uppercase">3. H.E. Feriado/Dom</span>
                      <span className="text-[8px] font-mono bg-rose-100 text-rose-800 px-1 py-0.2 rounded font-bold">2.50x (150%)</span>
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-500 uppercase mb-0.5">Horas realizadas</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={heFeriadoDomHrs}
                        onChange={(e) => setHeFeriadoDomHrs(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full border border-slate-300 bg-white rounded px-2 py-0.5 text-xs font-mono text-slate-800 font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block uppercase">Monto Calculado</span>
                      <span className="text-xs font-mono font-extrabold text-rose-800">
                        {computedHeFeriadoDomMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs.
                      </span>
                    </div>

                    {overrideMontos && (
                      <div className="pt-1.5 border-t border-rose-100">
                        <label className="block text-[8px] font-bold text-amber-700 uppercase mb-0.5">Monto Manual (Bs.)</label>
                        <input 
                          type="number"
                          step="0.01"
                          value={customHeFeriadoDomMonto}
                          onChange={(e) => setCustomHeFeriadoDomMonto(parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-amber-300 rounded px-1.5 py-0.5 text-xs font-mono text-slate-800 font-bold focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bloque 3: Otros Conceptos Salariales */}
              <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
                <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider font-sans border-b border-slate-100 pb-1.5">
                  Otros Conceptos Salariales Incorporados al Descanso
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {/* Sábado/Domingo */}
                  <div className="bg-slate-100/60 p-2 rounded border border-slate-200 space-y-1">
                    <label className="block text-[8px] text-slate-600 font-bold uppercase">Sábado/Dom Laborado</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium">Cant. (Días)</span>
                        <input 
                          type="number" 
                          value={sabDomLaboradoCant} 
                          onChange={(e) => setSabDomLaboradoCant(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium text-right">Monto (Bs.)</span>
                        <div className="w-full bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs font-mono font-bold text-slate-700 text-right select-none truncate">
                          {sabDomLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Feriado Laborado */}
                  <div className="bg-slate-100/60 p-2 rounded border border-slate-200 space-y-1">
                    <label className="block text-[8px] text-slate-600 font-bold uppercase">Feriado Laborado</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium">Cant. (Días)</span>
                        <input 
                          type="number" 
                          value={feriadoLaboradoCant} 
                          onChange={(e) => setFeriadoLaboradoCant(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium text-right">Monto (Bs.)</span>
                        <div className="w-full bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs font-mono font-bold text-slate-700 text-right select-none truncate">
                          {feriadoLaboradoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bono Nocturno */}
                  <div className="bg-slate-100/60 p-2 rounded border border-slate-200 space-y-1">
                    <label className="block text-[8px] text-slate-600 font-bold uppercase">Bono Nocturno</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium">Cant. (Horas)</span>
                        <input 
                          type="number" 
                          step="0.01"
                          value={bonoNocturnoHrs} 
                          onChange={(e) => setBonoNocturnoHrs(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <span className="block text-[7px] text-slate-400 font-medium text-right">Monto (Bs.)</span>
                        <div className="w-full bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs font-mono font-bold text-slate-700 text-right select-none truncate">
                          {bonoNocturnoMonto.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Asignación Especial */}
                  <div className="bg-amber-50/40 p-2 rounded border border-amber-200 space-y-1">
                    <label className="block text-[8px] text-amber-800 font-bold uppercase">Asignación Especial</label>
                    <span className="block text-[7px] text-amber-600 font-medium">Monto directo (Bs.)</span>
                    <input 
                      type="number" 
                      value={asigEspecial} 
                      onChange={(e) => setAsigEspecial(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full border border-amber-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-800 bg-white"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Diferencia Salario */}
                  <div className="bg-amber-50/40 p-2 rounded border border-amber-200 space-y-1">
                    <label className="block text-[8px] text-amber-800 font-bold uppercase">Diferencia Salario</label>
                    <span className="block text-[7px] text-amber-600 font-medium">Monto directo (Bs.)</span>
                    <input 
                      type="number" 
                      value={diferenciaSalario} 
                      onChange={(e) => setDiferenciaSalario(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full border border-amber-300 rounded px-2 py-1 text-xs font-mono font-bold text-slate-800 bg-white"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Otras Asignaciones Salariales */}
                  <div className="bg-indigo-50/60 p-2 rounded border border-indigo-200 space-y-1 sm:col-span-1 md:col-span-1">
                    <label className="block text-[8px] text-indigo-800 font-bold uppercase">Otras Asignaciones Salariales</label>
                    <span className="block text-[7px] text-indigo-600 font-medium">H.E. + Recargos + Asig. (Suma Bs.)</span>
                    <div className="w-full bg-white border border-indigo-300 rounded px-2 py-1 text-xs font-mono font-extrabold text-indigo-700 h-[26px] flex items-center justify-end">
                      {ad4.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step-by-Step Mathematical Resolve Showcase */}
            <div className="bg-slate-900 text-slate-100 rounded p-4 space-y-3 font-mono text-[10px] border border-slate-800 shadow-md">
              <p className="text-yellow-400 font-bold uppercase tracking-wider text-[9px] border-b border-slate-800 pb-1 flex items-center gap-1">
                <FileSpreadsheet className="w-3.5 h-3.5" /> FÓRMULA DE CÁLCULO ACTIVA (EXCEL TRANSPORTE MARÍA)
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-slate-800 pb-2">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-400 uppercase font-sans">1. Otras Asig. (AD4):</span>
                  <div className="text-slate-200 font-bold">
                    Bs. {ad4.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[8px] text-slate-500 font-sans block">Suma extras, bonos y diferenciales</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-400 uppercase font-sans">2. Asig. Quincenal (H4):</span>
                  <div className="text-slate-200 font-bold">
                    Bs. {h4.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[8px] text-slate-500 font-sans block">({baseSalary.toLocaleString('es-VE')} / 30) * {diasHabiles} hábiles</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-400 uppercase font-sans">3. Días de Descanso (I4):</span>
                  <div className="text-slate-200 font-bold">
                    {i4} Días de Descanso
                  </div>
                  <span className="text-[8px] text-slate-500 font-sans block">Días libres y feriados en el período</span>
                </div>
              </div>

              {/* Real equation presentation */}
              <div className="space-y-2 pt-1.5 leading-relaxed">
                <div>
                  <span className="text-blue-400">Ecuación Teórica (LOTTT Art. 119):</span>
                  <p className="text-white font-bold text-xs mt-0.5 font-mono">
                    Días de Descanso = ((AD4 + H4) / Días Hábiles) * I4
                  </p>
                </div>
                
                <div>
                  <span className="text-blue-400">Sustitución Numérica Actual:</span>
                  <p className="text-emerald-400 font-bold text-xs mt-0.5">
                    Descansos = [({ad4.toFixed(2)} + {h4.toFixed(2)}) / {diasHabiles}] * {i4}
                  </p>
                  <p className="text-yellow-400 mt-1 font-bold">
                    Descansos = [({(ad4 + h4).toFixed(2)}) / {diasHabiles}] * {i4}
                  </p>
                  <p className="text-yellow-300 font-bold">
                    Descansos = {((ad4 + h4) / (diasHabiles || 1)).toFixed(4)} * {i4}
                  </p>
                </div>
              </div>

              {/* Golden Success Total Display Card */}
              <div className="bg-slate-950 p-3 rounded border border-emerald-500/30 flex items-center justify-between gap-2 mt-2">
                <div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase">Monto Total de Días de Descanso a Pagar</p>
                  <p className="text-base font-extrabold text-emerald-400 font-mono mt-0.5">
                    Bs. {restDayPayment.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 font-sans">
                  <CheckCircle className="w-3.5 h-3.5" /> 100% Cuadrado
                </div>
              </div>
            </div>

            {/* Quick Demo verification with Rina Perez data */}
            <div className="border border-slate-200 rounded p-3 bg-slate-50 space-y-1">
              <p className="text-[9px] font-bold text-slate-600 uppercase flex items-center gap-1 font-sans">
                <Info className="w-3.5 h-3.5 text-slate-500" /> Caso de Demostración: Rina Perez (Imagen Excel)
              </p>
              <p className="text-[10px] text-slate-600 leading-normal font-sans">
                Para verificar que el cálculo es idéntico a su Excel: ingrese un sueldo mensual de <strong>74,116.80 Bs.</strong>, configure el período en <strong>2da quincena de junio (16 al 30)</strong>, lo que dará <strong>10 días hábiles</strong> y <strong>5 libres/feriados</strong>. Ingrese <strong>9 horas extras diurnas</strong> y <strong>4 nocturnas</strong>. Asegúrese de activar "Forzar montos exactos" con <strong>4,169.07 Bs.</strong> y <strong>2,107.70 Bs.</strong>. Verá que el total de descanso resultante es exactamente <strong>15,491.18 Bs.</strong>, idéntico al Excel de su analista.
              </p>
            </div>

            {/* Sincronización con Nómina Externa (Hosting) */}
            <div className="bg-slate-900 border border-indigo-500/30 text-white rounded p-4 space-y-3.5 shadow-md animate-fade-in" id="external-sync-card">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-extrabold text-indigo-200 uppercase tracking-wider font-sans">
                    Sincronización con Nómina en Hosting
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowApiSettings(!showApiSettings)}
                  className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white cursor-pointer"
                  title="Configurar URL de la API"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>

              {showApiSettings && (
                <div className="bg-slate-950 p-2.5 rounded border border-slate-800 space-y-2">
                  <label className="block text-[8px] font-bold text-slate-400 uppercase">
                    URL Endpoint del Hosting (POST)
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="url"
                      value={externalApiUrl}
                      onChange={(e) => setExternalApiUrl(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] font-mono text-indigo-300 focus:outline-none focus:border-indigo-500"
                      placeholder="https://su-hosting.com/api/descansos"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiSettings(false)}
                      className="bg-indigo-600 text-white text-[9px] font-bold px-2.5 py-1 rounded hover:bg-indigo-700 transition-all uppercase cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                  <p className="text-[8px] text-slate-500 font-sans">
                    Se enviará una petición HTTP POST con el desglose en formato JSON.
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-[9px] text-slate-400 font-sans">
                  Trabajador Activo a Sincronizar:
                </p>
                <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800/80">
                  <span className="text-[11px] font-bold text-slate-200 uppercase truncate max-w-[150px]">
                    👤 {empNombre} {empApellido}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {empCedula}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] bg-slate-950/50 p-2 rounded border border-slate-800 font-sans">
                <span className="text-slate-400">Total Días de Descanso:</span>
                <span className="font-extrabold text-emerald-400 font-mono text-xs">
                  Bs. {restDayPayment.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <button
                type="button"
                onClick={handleExportToLocalSheet}
                className="w-full py-2.5 px-3 rounded text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white border border-blue-500/50 hover:shadow-lg hover:shadow-indigo-500/15"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Sincronizar con Sábana de Nómina Local 📋
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSyncToExternalPayroll}
                  disabled={syncStatus === 'sending'}
                  className={`py-2 px-3 rounded text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all ${
                    syncStatus === 'sending'
                      ? 'bg-slate-800 text-slate-500 border border-slate-700/80 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/50 hover:shadow-indigo-500/10'
                  }`}
                >
                  {syncStatus === 'sending' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Transmitiendo...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Enviar Directo ⚡
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="py-2 px-3 rounded text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/50 hover:shadow-emerald-500/10"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar JSON 📥
                </button>
              </div>

              {syncStatus !== 'idle' && (
                <div className={`p-2.5 rounded border text-[10px] space-y-2 ${
                  syncStatus === 'success'
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                    : syncStatus === 'error'
                    ? 'bg-amber-950/40 border-amber-500/30 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}>
                  <p className="font-bold flex items-start gap-1 leading-normal">
                    {syncStatus === 'success' ? (
                      <Check className="w-4 h-4 text-emerald-400 font-extrabold shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <span>{syncMessage}</span>
                  </p>

                  {/* Fallback & JSON Copy Area */}
                  <div className="space-y-1.5 pt-1.5 border-t border-slate-800/80">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 font-mono">
                        Estructura JSON (Payload Transmitido)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(syncPayload);
                          setCopiedPayload(true);
                          setTimeout(() => setCopiedPayload(false), 2000);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-0.5 rounded text-[8px] font-mono flex items-center gap-1 border border-slate-700 cursor-pointer"
                        title="Copiar JSON"
                      >
                        {copiedPayload ? (
                          <>
                            <Check className="w-2.5 h-2.5 text-emerald-400 font-bold" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-2.5 h-2.5" />
                            Copiar JSON
                          </>
                        )}
                      </button>
                    </div>

                    <textarea
                      readOnly
                      value={syncPayload}
                      className="w-full h-24 bg-slate-950 text-emerald-400 font-mono text-[8px] p-2 rounded border border-slate-800 focus:outline-none scrollbar-thin select-all leading-normal"
                    />
                    <p className="text-[7.5px] text-slate-500 leading-tight font-sans">
                      {syncStatus === 'error' 
                        ? "Aviso de CORS / Seguridad: Es normal que el navegador bloquee la petición HTTP directa si el hosting remoto no tiene habilitados los encabezados de CORS. Use el botón 'Copiar JSON' para pegarlo o importarlo manualmente en su servidor."
                        : "El payload JSON fue transmitido con éxito. Puede copiarlo si requiere un respaldo local."
                      }
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* SECCIÓN: HISTORIAL DE CÁLCULOS GUARDADOS */}
      <div className="border-t border-slate-200 pt-6 space-y-4" id="calculation-history-section">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded shadow-sm">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-xs uppercase tracking-tight text-slate-800 flex items-center gap-2">
                Historial de Cálculos de Horas Extras
                <span className="bg-indigo-100 text-indigo-800 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono">
                  {history.length} {history.length === 1 ? 'Guardado' : 'Guardados'}
                </span>
              </h4>
              <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                Consulte, cargue o elimine simulaciones de horas extras guardadas localmente.
              </p>
            </div>
          </div>
          
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-red-600 hover:text-red-700 font-bold text-[10px] uppercase font-sans flex items-center gap-1 self-start sm:self-auto hover:underline"
              type="button"
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpiar Historial</span>
            </button>
          )}
        </div>

        {/* Formulario rápido para guardar el cálculo actual */}
        <form onSubmit={handleSaveCalculation} className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full space-y-1">
              <label className="block text-[9px] font-bold text-slate-600 uppercase font-sans">
                Nombre o etiqueta para guardar el cálculo actual
              </label>
              <input
                type="text"
                placeholder="Ej. Quincena 2da Junio - Rina Perez"
                value={saveLabel}
                onChange={(e) => setSaveLabel(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs font-sans text-slate-800 bg-white focus:outline-none focus:border-slate-800"
                required
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2 rounded transition duration-150 flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap h-[34px]"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar Cálculo</span>
            </button>
          </div>
          <p className="text-[8px] text-slate-400 font-mono">
            * Se guardarán todos los valores actuales: sueldo base, fechas, horas extras (diurnas: {heDiurnasHrs}h, nocturnas: {heNocturnasHrs}h, feriado: {heFeriadoDomHrs}h) y el resultado total (Bs. {restDayPayment.toLocaleString('es-VE', { minimumFractionDigits: 2 })}).
          </p>
        </form>

        {/* Lista de registros guardados */}
        {history.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-lg p-6 text-center text-slate-400 space-y-1">
            <History className="w-8 h-8 mx-auto text-slate-300 mb-1" />
            <p className="text-xs font-medium text-slate-600">No hay cálculos guardados en este navegador.</p>
            <p className="text-[10px] text-slate-400">Rellene el formulario de arriba para registrar la simulación actual.</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {history.map((calc) => (
              <div 
                key={calc.id} 
                className="border border-slate-200 rounded p-3 hover:shadow-sm transition bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 text-slate-700"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-800 text-xs">{calc.label}</span>
                    <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                      {new Date(calc.timestamp).toLocaleDateString('es-VE')} {new Date(calc.timestamp).toLocaleTimeString('es-VE', {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-[9px] text-slate-500 font-sans">
                    <div>
                      Período: <strong className="text-slate-700">{calc.startDate.split('-').reverse().join('/')} al {calc.endDate.split('-').reverse().join('/')}</strong>
                    </div>
                    <div>
                      Sueldo Base: <strong className="text-slate-700">Bs. {calc.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2 })}</strong>
                    </div>
                    <div>
                      Hábiles/Libres: <strong className="text-slate-700">{(calc.customDaysHabiles !== null ? calc.customDaysHabiles : 'Auto')} / {(calc.customDaysLibres !== null ? calc.customDaysLibres : 'Auto')} días</strong>
                    </div>
                    <div>
                      H. Extras: <strong className="text-slate-700">D: {calc.heDiurnasHrs}h | N: {calc.heNocturnasHrs}h | F: {calc.heFeriadoDomHrs}h</strong>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 justify-between md:justify-end border-t md:border-t-0 pt-2 md:pt-0 border-slate-100 min-w-[200px]">
                  <div className="text-left md:text-right">
                    <span className="text-[8px] text-slate-400 block uppercase font-sans font-medium">Pago Descanso (LOTTT)</span>
                    <span className="text-xs font-mono font-extrabold text-indigo-700">
                      Bs. {calc.restDayPayment.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleLoadCalculation(calc)}
                      className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded transition duration-150 flex items-center gap-1 text-[10px] font-bold font-sans"
                      title="Cargar cálculo en el simulador"
                      type="button"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Cargar</span>
                    </button>
                    <button
                      onClick={() => handleDeleteCalculation(calc.id)}
                      className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded transition duration-150"
                      title="Eliminar del historial"
                      type="button"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
