/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Edit3, UserCheck, Shield, HelpCircle, RefreshCw } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeManagerProps {
  onSelectEmployee: (employee: Employee | null) => void;
  selectedEmployee: Employee | null;
  selectedCompanyId?: string;
}

const SAMPLE_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    firstName: 'Alejandro',
    lastName: 'Rodríguez',
    documentType: 'V',
    documentNumber: '19456789',
    hireDate: '2023-01-15',
    terminationDate: '',
    baseSalary: 45000,
    salaryPeriod: 'monthly',
    utilityDays: 90,
    vacationBonusDaysBase: 15,
    regularBonuses: 12000,
    hasSentencia523Exclusion: false, // Primacía de la Realidad
    dismissalType: 'resignation',
    advancesReceived: 10000
  },
  {
    id: 'emp-2',
    firstName: 'Mariana',
    lastName: 'Gómez',
    documentType: 'V',
    documentNumber: '21543876',
    hireDate: '2022-06-01',
    terminationDate: '2026-06-15',
    baseSalary: 60000,
    salaryPeriod: 'monthly',
    utilityDays: 120,
    vacationBonusDaysBase: 15,
    regularBonuses: 18000,
    hasSentencia523Exclusion: true, // Sentencia 523 Excluye Bonos
    dismissalType: 'unjustified', // Activará "El Doblete"
    advancesReceived: 25000
  }
];

export default function EmployeeManager({ onSelectEmployee, selectedEmployee, selectedCompanyId = 'company-1' }: EmployeeManagerProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const companyEmployees = React.useMemo(() => {
    return employees.filter(emp => (emp.companyId || 'company-1') === selectedCompanyId);
  }, [employees, selectedCompanyId]);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [docType, setDocType] = useState<'V' | 'E' | 'J' | 'P'>('V');
  const [docNumber, setDocNumber] = useState('');
  const [hireDate, setHireDate] = useState('2024-01-01');
  const [termDate, setTermDate] = useState('');
  const [baseSalary, setBaseSalary] = useState<number>(30000);
  const [period, setPeriod] = useState<'monthly' | 'fortnightly' | 'weekly'>('monthly');
  const [utilityDays, setUtilityDays] = useState<number>(30);
  const [regularBonuses, setRegularBonuses] = useState<number>(0);
  const [hasS523, setHasS523] = useState<boolean>(false);
  const [dismissal, setDismissal] = useState<'justified' | 'unjustified' | 'resignation'>('resignation');
  const [advances, setAdvances] = useState<number>(0);

  const [salaryCurrency, setSalaryCurrency] = useState<'VES' | 'USD'>('VES');
  const [baseSalaryUSD, setBaseSalaryUSD] = useState<number>(0);
  const [regularBonusesUSD, setRegularBonusesUSD] = useState<number>(0);

  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const stored = localStorage.getItem('bcv_usd_exchange_rate');
    return stored ? parseFloat(stored) : 36.50;
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync exchange rate
  useEffect(() => {
    const handleRateChange = () => {
      const stored = localStorage.getItem('bcv_usd_exchange_rate');
      if (stored) {
        setExchangeRate(parseFloat(stored));
      }
    };
    window.addEventListener('storage', handleRateChange);
    const interval = setInterval(handleRateChange, 1000);
    return () => {
      window.removeEventListener('storage', handleRateChange);
      clearInterval(interval);
    };
  }, []);

  // Load employees
  useEffect(() => {
    const stored = localStorage.getItem('vzl_sal_employees');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setEmployees(parsed);
        if (parsed.length > 0 && !selectedEmployee) {
          onSelectEmployee(parsed[0]);
        }
      } catch (e) {
        setEmployees([]);
      }
    } else {
      // Load sample ones
      setEmployees(SAMPLE_EMPLOYEES);
      localStorage.setItem('vzl_sal_employees', JSON.stringify(SAMPLE_EMPLOYEES));
      onSelectEmployee(SAMPLE_EMPLOYEES[0]);
    }
  }, []);

  const saveEmployeesToStorage = (newEmps: Employee[]) => {
    setEmployees(newEmps);
    localStorage.setItem('vzl_sal_employees', JSON.stringify(newEmps));
  };

  const loadSamples = () => {
    const companySamples = SAMPLE_EMPLOYEES.map(emp => ({
      ...emp,
      companyId: selectedCompanyId
    }));
    const otherCompaniesEmployees = employees.filter(emp => (emp.companyId || 'company-1') !== selectedCompanyId);
    const merged = [...otherCompaniesEmployees, ...companySamples];
    saveEmployeesToStorage(merged);
    onSelectEmployee(companySamples[0]);
    setShowForm(false);
    setEditingId(null);
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setDocType('V');
    setDocNumber('');
    setHireDate('2024-01-01');
    setTermDate('');
    setBaseSalary(30000);
    setPeriod('monthly');
    setUtilityDays(30);
    setRegularBonuses(0);
    setHasS523(false);
    setDismissal('resignation');
    setAdvances(0);
    setEditingId(null);
    setSalaryCurrency('VES');
    setBaseSalaryUSD(0);
    setRegularBonusesUSD(0);
    setFormError(null);
  };

  const handleEditClick = (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(emp.id);
    setFirstName(emp.firstName);
    setLastName(emp.lastName);
    setDocType(emp.documentType);
    setDocNumber(emp.documentNumber);
    setHireDate(emp.hireDate);
    setTermDate(emp.terminationDate || '');
    setBaseSalary(emp.baseSalary);
    setPeriod(emp.salaryPeriod);
    setUtilityDays(emp.utilityDays);
    setRegularBonuses(emp.regularBonuses);
    setHasS523(emp.hasSentencia523Exclusion);
    setDismissal(emp.dismissalType);
    setAdvances(emp.advancesReceived);
    setSalaryCurrency(emp.salaryCurrency || 'VES');
    setBaseSalaryUSD(emp.baseSalaryUSD || 0);
    setRegularBonusesUSD(emp.regularBonusesUSD || 0);
    setFormError(null);
    setShowForm(true);
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmId(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !docNumber) {
      setFormError('Por favor complete los campos obligatorios (*).');
      return;
    }

    const calculatedBaseVES = salaryCurrency === 'USD' ? baseSalaryUSD * exchangeRate : baseSalary;
    const calculatedBonusesVES = salaryCurrency === 'USD' ? regularBonusesUSD * exchangeRate : regularBonuses;

    const employeeData: Employee = {
      id: editingId || 'emp-' + Date.now(),
      companyId: editingId ? (employees.find(x => x.id === editingId)?.companyId || selectedCompanyId) : selectedCompanyId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      documentType: docType,
      documentNumber: docNumber.trim(),
      hireDate,
      terminationDate: termDate || undefined,
      baseSalary: calculatedBaseVES,
      salaryPeriod: period,
      utilityDays,
      vacationBonusDaysBase: 15,
      regularBonuses: calculatedBonusesVES,
      hasSentencia523Exclusion: hasS523,
      dismissalType: dismissal,
      advancesReceived: advances,
      salaryCurrency,
      baseSalaryUSD: salaryCurrency === 'USD' ? baseSalaryUSD : undefined,
      regularBonusesUSD: salaryCurrency === 'USD' ? regularBonusesUSD : undefined
    };

    let updatedList: Employee[];
    if (editingId) {
      updatedList = employees.map(emp => emp.id === editingId ? employeeData : emp);
    } else {
      updatedList = [...employees, employeeData];
    }

    saveEmployeesToStorage(updatedList);
    onSelectEmployee(employeeData);
    setShowForm(false);
    resetForm();
  };

  return (
    <div className="bg-white rounded border border-slate-300 p-4 space-y-4" id="employee-manager-container">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-slate-100 rounded text-slate-800">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-tight text-slate-800 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Datos de Trabajadores
            </h3>
            <p className="text-[10px] text-slate-400 font-sans">
              Ingrese los parámetros de nómina (LOTTT)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadSamples}
            className="flex items-center gap-1 text-[10px] text-slate-600 hover:text-slate-800 font-bold uppercase px-2 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer"
            title="Restaurar casos de prueba"
            id="load-samples-btn"
          >
            <RefreshCw className="w-3 h-3" />
            Demos
          </button>
          
          <button
            onClick={() => {
              if (showForm) {
                resetForm();
                setShowForm(false);
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
            className="flex items-center gap-1 bg-slate-900 hover:bg-black text-white px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
            id="toggle-employee-form-btn"
          >
            <Plus className="w-3 h-3" />
            {showForm ? 'Lista' : 'Nuevo'}
          </button>
        </div>
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} className="space-y-4" id="employee-inputs-form">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans">
            {editingId ? 'Editar Parámetros' : 'Registrar Trabajador'}
          </h4>

          {formError && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-[10px] font-bold p-2.5 rounded font-sans uppercase">
              ⚠️ {formError}
            </div>
          )}

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Nombres <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Juan"
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-sans focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Apellidos <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Pérez"
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-sans focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="col-span-1">
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                  Doc.
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as 'V' | 'E' | 'J' | 'P')}
                  className="w-full border border-slate-300 p-1.5 rounded text-xs font-sans bg-slate-50"
                >
                  <option value="V">V</option>
                  <option value="E">E</option>
                  <option value="J">J</option>
                  <option value="P">P</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                  Cédula <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="12345678"
                  className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Fecha Ingreso <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono bg-slate-50"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Fecha Egreso
              </label>
              <input
                type="date"
                value={termDate}
                onChange={(e) => setTermDate(e.target.value)}
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Egreso / Causa
              </label>
              <select
                value={dismissal}
                disabled={!termDate}
                onChange={(e) => setDismissal(e.target.value as 'justified' | 'unjustified' | 'resignation')}
                className={`w-full border border-slate-300 p-1.5 rounded text-xs font-sans ${!termDate ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-50'}`}
              >
                <option value="resignation">Renuncia / Mutuo Acuerdo</option>
                <option value="justified">Despido Justificado</option>
                <option value="unjustified">Injustificado (Art. 92 - Doble)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Moneda de Cálculo
              </label>
              <select
                value={salaryCurrency}
                onChange={(e) => setSalaryCurrency(e.target.value as 'VES' | 'USD')}
                className="w-full border border-indigo-200 p-1.5 rounded text-xs font-bold font-sans bg-indigo-50/50 text-indigo-900 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
              >
                <option value="VES">🇻🇪 Bolívares (VES)</option>
                <option value="USD">💵 Dólares (USD)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans flex items-center justify-between">
                <span>Salario Base ({salaryCurrency})</span>
                {salaryCurrency === 'USD' && (
                  <span className="text-[8px] text-indigo-600 font-bold font-mono">Tasa: Bs. {exchangeRate.toFixed(2)}</span>
                )}
              </label>
              {salaryCurrency === 'USD' ? (
                <div className="space-y-1">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={baseSalaryUSD}
                    onChange={(e) => setBaseSalaryUSD(parseFloat(e.target.value) || 0)}
                    placeholder="0.00 $"
                    className="w-full border border-blue-300 p-1.5 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none bg-blue-50/40 font-bold text-blue-900"
                  />
                  <div className="text-[9px] text-emerald-700 font-bold font-sans bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex justify-between select-none">
                    <span>Equiv. VES:</span>
                    <span>Bs. {(baseSalaryUSD * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              ) : (
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(parseFloat(e.target.value) || 0)}
                  className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50 font-bold"
                />
              )}
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Frecuencia Pago
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'monthly' | 'fortnightly' | 'weekly')}
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-sans bg-slate-50"
              >
                <option value="monthly">Mensual</option>
                <option value="fortnightly">Quincenal</option>
                <option value="weekly">Semanal</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans flex items-center gap-1">
                Días Utilidades
                <span className="text-slate-400 cursor-pointer" title="LOTTT Art. 131: Mínimo 30 días, Máximo 120 días">
                  <HelpCircle className="w-3 h-3" />
                </span>
              </label>
              <input
                type="number"
                min="30"
                max="120"
                value={utilityDays}
                onChange={(e) => setUtilityDays(Math.max(30, Math.min(120, parseInt(e.target.value) || 30)))}
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Bonos Mensuales ({salaryCurrency})
              </label>
              {salaryCurrency === 'USD' ? (
                <div className="space-y-1">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={regularBonusesUSD}
                    onChange={(e) => setRegularBonusesUSD(parseFloat(e.target.value) || 0)}
                    placeholder="0.00 $"
                    className="w-full border border-blue-300 p-1.5 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none bg-blue-50/40 font-bold text-blue-900"
                  />
                  <div className="text-[9px] text-emerald-700 font-bold font-sans bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex justify-between select-none">
                    <span>Equiv. VES:</span>
                    <span>Bs. {(regularBonusesUSD * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              ) : (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={regularBonuses}
                  onChange={(e) => setRegularBonuses(parseFloat(e.target.value) || 0)}
                  placeholder="Bono de Gestión"
                  className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono bg-slate-50"
                />
              )}
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-sans">
                Anticipos Prestaciones (VES)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={advances}
                onChange={(e) => setAdvances(parseFloat(e.target.value) || 0)}
                placeholder="Deducible"
                className="w-full border border-slate-300 p-1.5 rounded text-xs font-mono bg-slate-50"
              />
            </div>
          </div>

          {/* Legal Toggle - Sentencia 523 */}
          <div className="bg-amber-50 border border-amber-200 p-3 rounded flex items-start gap-3">
            <Shield className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-amber-950 uppercase tracking-wider font-sans">
                  Sentencia 523 (Exclusión de Bonos de Nómina)
                </span>
                <input
                  type="checkbox"
                  checked={hasS523}
                  onChange={(e) => setHasS523(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300"
                  id="sentencia-523-form-toggle"
                />
              </div>
              <p className="text-[10px] text-amber-800 leading-normal font-sans">
                <strong>Modo Sentencia 523:</strong> Excluye los bonos del salario integral. Desactivado: prevalece la <strong>Primacía de la Realidad</strong> (Art. 89 CRBV), sumándolos al Salario Normal.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-black text-white px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              {editingId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      ) : (
        /* Employee List */
        <div className="space-y-2">
          {companyEmployees.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2" id="employee-saved-list">
              {companyEmployees.map((emp) => {
                const isSelected = selectedEmployee?.id === emp.id;
                const statusBadge = emp.terminationDate 
                  ? <span className="bg-red-100 text-red-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">Liquidado</span>
                  : <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">Activo</span>;

                return (
                  <div
                    key={emp.id}
                    onClick={() => onSelectEmployee(emp)}
                    className={`p-3 rounded border transition-all cursor-pointer flex justify-between items-start ${
                      isSelected 
                        ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-500' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <UserCheck className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                        <h5 className="font-bold text-xs text-slate-900 font-sans uppercase">
                          {emp.firstName} {emp.lastName}
                        </h5>
                        {statusBadge}
                      </div>
                      
                      <div className="text-[10px] font-mono text-slate-500 space-y-0.5">
                        <p>{emp.documentType}-{emp.documentNumber}</p>
                        <p>Ingreso: {emp.hireDate.split('-').reverse().join('/')}</p>
                        <p>
                          Salario: {emp.salaryCurrency === 'USD' ? (
                            <span className="font-bold text-blue-600">
                              {emp.baseSalaryUSD?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                              <span className="text-[9px] font-normal text-slate-400 block sm:inline sm:ml-1 font-sans">
                                (Equiv: Bs. {emp.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                              </span>
                            </span>
                          ) : (
                            <span>Bs. {emp.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          )} ({emp.salaryPeriod === 'monthly' ? 'Mensual' : emp.salaryPeriod === 'fortnightly' ? 'Quincenal' : 'Semanal'})
                        </p>
                      </div>

                      {emp.hasSentencia523Exclusion && (
                        <span className="inline-block text-[9px] bg-amber-100 border border-amber-200 text-amber-800 px-1 py-0.5 rounded font-bold uppercase">
                          S523 Activa
                        </span>
                      )}
                    </div>

                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      {deleteConfirmId === emp.id ? (
                        <div className="flex items-center gap-1 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[9px] animate-fade-in">
                          <span className="text-red-800 font-bold font-sans uppercase">¿Eliminar?</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const filtered = employees.filter(x => x.id !== emp.id);
                              saveEmployeesToStorage(filtered);
                              if (selectedEmployee?.id === emp.id) {
                                const nextOfCompany = filtered.find(x => (x.companyId || 'company-1') === selectedCompanyId) || null;
                                onSelectEmployee(nextOfCompany);
                              }
                              setDeleteConfirmId(null);
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors uppercase"
                          >
                            Sí
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmId(null);
                            }}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors uppercase"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={(e) => handleEditClick(emp, e)}
                            className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded transition-all cursor-pointer"
                            title="Editar parámetros"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteClick(emp.id, e)}
                            className="p-1 hover:bg-slate-100 text-slate-500 hover:text-red-600 rounded transition-all cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-50 rounded border border-dashed border-slate-300">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-600 font-sans uppercase">No hay trabajadores</p>
              <p className="text-[10px] text-slate-400 font-sans">Cree uno nuevo o cargue los demos</p>
              <button
                onClick={loadSamples}
                className="mt-3 bg-slate-900 text-white font-bold text-[10px] px-3 py-1.5 rounded uppercase tracking-wider shadow hover:bg-black transition-all cursor-pointer"
              >
                Cargar Demos
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
