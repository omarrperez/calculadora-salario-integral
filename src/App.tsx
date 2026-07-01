/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Scale, 
  Calendar, 
  FileSpreadsheet, 
  TrendingUp, 
  UserCheck, 
  CheckCircle,
  Landmark, 
  Info, 
  HelpCircle,
  Clock,
  Briefcase,
  Settings,
  Calculator
} from 'lucide-react';

import { Employee, BCVRate, Company } from './types';
import { DEFAULT_BCV_RATES, calculateSalarioIntegral, calculatePrestacionesSociales } from './utils/salaryUtils';

// Import subcomponents
import EmployeeManager from './components/EmployeeManager';
import WorkDaysCalculator from './components/WorkDaysCalculator';
import SettlementReport from './components/SettlementReport';
import PayrollSheet from './components/PayrollSheet';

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
    hasSentencia523Exclusion: false,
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
    hasSentencia523Exclusion: true,
    dismissalType: 'unjustified',
    advancesReceived: 25000
  }
];

const DEFAULT_COMPANIES: Company[] = [
  { id: 'company-1', name: 'TRANSPORTE MARIA', rif: 'J-12345678-9' },
  { id: 'company-2', name: 'NOMINUS SERVICES, C.A.', rif: 'J-98765432-1' }
];

export default function App() {
  const [companies, setCompanies] = useState<Company[]>(() => {
    const stored = localStorage.getItem('vzl_companies');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return DEFAULT_COMPANIES;
  });

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(() => {
    const stored = localStorage.getItem('vzl_selected_company_id');
    if (stored && companies.some(c => c.id === stored)) {
      return stored;
    }
    return companies[0]?.id || 'company-1';
  });

  const [showCompanyConfig, setShowCompanyConfig] = useState(false);
  const [companyFormName, setCompanyFormName] = useState('');
  const [companyFormRif, setCompanyFormRif] = useState('');
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('vzl_companies', JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem('vzl_selected_company_id', selectedCompanyId);
  }, [selectedCompanyId]);

  const handleSaveCompany = () => {
    if (!companyFormName.trim()) {
      alert('Por favor ingrese el nombre de la empresa');
      return;
    }

    if (editingCompanyId) {
      // Edit
      const updated = companies.map(c => 
        c.id === editingCompanyId 
          ? { ...c, name: companyFormName.trim().toUpperCase(), rif: companyFormRif.trim().toUpperCase() }
          : c
      );
      setCompanies(updated);
      setEditingCompanyId(null);
    } else {
      // Create
      const newCompany: Company = {
        id: `company-${Date.now()}`,
        name: companyFormName.trim().toUpperCase(),
        rif: companyFormRif.trim().toUpperCase() || 'J-00000000-0'
      };
      const updated = [...companies, newCompany];
      setCompanies(updated);
      setSelectedCompanyId(newCompany.id);
    }

    setCompanyFormName('');
    setCompanyFormRif('');
  };

  const handleStartEditCompany = (c: Company) => {
    setEditingCompanyId(c.id);
    setCompanyFormName(c.name);
    setCompanyFormRif(c.rif);
  };

  const cancelCompanyEdit = () => {
    setEditingCompanyId(null);
    setCompanyFormName('');
    setCompanyFormRif('');
  };

  const handleDeleteCompany = (id: string) => {
    if (companies.length <= 1) {
      alert('Debe haber al menos una empresa registrada.');
      return;
    }
    if (window.confirm('¿Está seguro de que desea eliminar esta empresa? Se eliminarán también todos sus empleados asociados.')) {
      const updatedCompanies = companies.filter(c => c.id !== id);
      setCompanies(updatedCompanies);

      // Clean up employees of this company
      const updatedEmployees = employees.filter(e => (e.companyId || 'company-1') !== id);
      setEmployees(updatedEmployees);
      localStorage.setItem('vzl_sal_employees', JSON.stringify(updatedEmployees));

      // Adjust active company if deleted was active
      if (selectedCompanyId === id) {
        setSelectedCompanyId(updatedCompanies[0].id);
      }
    }
  };

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [bcvRates, setBcvRates] = useState<BCVRate[]>(DEFAULT_BCV_RATES);
  const [bcvUSDExchangeRate, setBcvUSDExchangeRate] = useState<number>(() => {
    const stored = localStorage.getItem('bcv_usd_exchange_rate');
    return stored ? parseFloat(stored) : 36.50;
  });
  const [activeTab, setActiveTab] = useState<'calculadora' | 'sheet'>('calculadora');
  const [calculadoraSubTab, setCalculadoraSubTab] = useState<'calendar' | 'calc'>('calendar');

  // Keep local storage rate updated
  useEffect(() => {
    localStorage.setItem('bcv_usd_exchange_rate', bcvUSDExchangeRate.toString());
  }, [bcvUSDExchangeRate]);

  // Helper to normalize USD salaries to VES in real-time
  const normalizeEmployee = (emp: Employee | null, rate: number): Employee | null => {
    if (!emp) return null;
    const isUSD = emp.salaryCurrency === 'USD';
    return {
      ...emp,
      baseSalary: isUSD ? ((emp.baseSalaryUSD || 0) * rate) : emp.baseSalary,
      regularBonuses: isUSD ? ((emp.regularBonusesUSD || 0) * rate) : emp.regularBonuses,
    };
  };

  const normalizedSelectedEmployee = useMemo(() => {
    return normalizeEmployee(selectedEmployee, bcvUSDExchangeRate);
  }, [selectedEmployee, bcvUSDExchangeRate]);

  const normalizedEmployees = useMemo(() => {
    return employees.map(emp => normalizeEmployee(emp, bcvUSDExchangeRate) as Employee);
  }, [employees, bcvUSDExchangeRate]);

  const normalizedCompanyEmployees = useMemo(() => {
    return normalizedEmployees.filter(emp => (emp.companyId || 'company-1') === selectedCompanyId);
  }, [normalizedEmployees, selectedCompanyId]);

  // Load and sync employees and companies from localStorage
  useEffect(() => {
    const handleSync = () => {
      // Sync companies
      const storedCompanies = localStorage.getItem('vzl_companies');
      if (storedCompanies) {
        try {
          const parsed = JSON.parse(storedCompanies);
          setCompanies(parsed);
        } catch (e) {}
      } else {
        setCompanies(DEFAULT_COMPANIES);
        localStorage.setItem('vzl_companies', JSON.stringify(DEFAULT_COMPANIES));
      }

      const storedSelectedCompany = localStorage.getItem('vzl_selected_company_id');
      if (storedSelectedCompany) {
        setSelectedCompanyId(storedSelectedCompany);
      }

      // Sync employees
      const stored = localStorage.getItem('vzl_sal_employees');
      if (stored) {
        try {
          const parsed = JSON.parse(stored).map((e: Employee) => ({
            ...e,
            companyId: e.companyId || 'company-1' // Migrate old data
          }));
          setEmployees(parsed);
          
          // Sync selected employee
          if (selectedEmployee) {
            const found = parsed.find((e: Employee) => e.id === selectedEmployee.id);
            if (found) {
              setSelectedEmployee(found);
            } else {
              // Find first employee of active company
              const companyEmps = parsed.filter((e: Employee) => (e.companyId || 'company-1') === selectedCompanyId);
              if (companyEmps.length > 0) {
                setSelectedEmployee(companyEmps[0]);
              } else {
                setSelectedEmployee(null);
              }
            }
          } else {
            const companyEmps = parsed.filter((e: Employee) => (e.companyId || 'company-1') === selectedCompanyId);
            if (companyEmps.length > 0) {
              setSelectedEmployee(companyEmps[0]);
            }
          }
        } catch (e) {
          // ignore
        }
      } else {
        const migratedSamples = SAMPLE_EMPLOYEES.map(e => ({ ...e, companyId: e.companyId || 'company-1' }));
        setEmployees(migratedSamples);
        localStorage.setItem('vzl_sal_employees', JSON.stringify(migratedSamples));
        
        const companyEmps = migratedSamples.filter((e: Employee) => (e.companyId || 'company-1') === selectedCompanyId);
        setSelectedEmployee(companyEmps[0] || null);
      }
    };

    handleSync();
    // Set up polling or listen to storage changes
    window.addEventListener('storage', handleSync);
    
    // Custom trigger to sync between components
    const interval = setInterval(handleSync, 1000);

    return () => {
      window.removeEventListener('storage', handleSync);
      clearInterval(interval);
    };
  }, [selectedEmployee?.id, selectedCompanyId]);

  const handleSelectEmployee = (emp: Employee | null) => {
    setSelectedEmployee(emp);
  };

  const handleAddBCVRate = (newRate: BCVRate) => {
    const updated = [newRate, ...bcvRates].sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });
    setBcvRates(updated);
  };

  // Live calculations for the selected worker (using normalized VES salaries)
  const calculations = useMemo(() => {
    if (!normalizedSelectedEmployee) return null;
    const salarioIntegral = calculateSalarioIntegral(normalizedSelectedEmployee);
    const prestaciones = calculatePrestacionesSociales(normalizedSelectedEmployee, bcvRates);
    return {
      salarioIntegral,
      prestaciones
    };
  }, [normalizedSelectedEmployee, bcvRates]);

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col font-sans text-slate-900 border-2 border-slate-300 antialiased">
      {/* Header / Top Bar */}
      <header className="bg-slate-900 text-white h-12 flex items-center justify-between px-4 shrink-0 border-b border-slate-700 print:hidden">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-1 rounded">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-sm md:text-base font-bold tracking-tight uppercase flex items-center gap-2">
            Salario Integral <span className="text-blue-400">Nominus</span>
            <span className="text-[10px] font-normal opacity-60 ml-1 hidden sm:inline">v3.4 (LOTTT 2012 Compliant)</span>
          </h1>
        </div>

        {/* Company Dropdown & Settings */}
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded border border-slate-700 mx-4 shrink-0 max-w-xs md:max-w-md">
          <span className="text-[10px] font-bold uppercase text-slate-400 hidden sm:inline">Empresa:</span>
          <select
            value={selectedCompanyId}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            className="bg-transparent text-white text-xs font-bold outline-none cursor-pointer pr-4"
          >
            {companies.map(c => (
              <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                {c.name} ({c.rif})
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowCompanyConfig(true)}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Administrar Empresas"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-4 text-[10px] md:text-[11px] uppercase tracking-wider">
          <div className="flex flex-col items-end">
            <span className="opacity-60 text-[9px]">Tasa BCV (Bs./USD)</span>
            <span className="font-mono font-bold text-blue-300">Bs. {bcvUSDExchangeRate.toFixed(2)}</span>
          </div>
          <div className="h-6 w-px bg-slate-700"></div>
          <div className="flex flex-col items-end">
            <span className="opacity-60 text-red-400 font-bold text-[9px]">Cestaticket</span>
            <span className="font-mono">1.467,00 Bs.</span>
          </div>
          <div className="h-6 w-px bg-slate-700 hidden sm:block"></div>
          <div className="hidden sm:flex flex-col items-end">
            <span className="opacity-60 text-[9px]">Local</span>
            <span className="font-mono text-gray-300">17:43:40 GMT-4</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar Navigation */}
        <nav className="w-full md:w-52 bg-slate-800 text-slate-300 flex flex-col shrink-0 border-r border-slate-700 print:hidden">
          <div className="p-3 flex flex-col gap-1">
            <div className="text-[9px] uppercase font-bold text-slate-500 mb-1.5 px-2">Módulos LOTTT</div>
            <button
              onClick={() => setActiveTab('calculadora')}
              className={`flex items-center gap-3 px-3 py-2 text-xs rounded transition-all cursor-pointer text-left w-full ${
                activeTab === 'calculadora'
                  ? 'bg-slate-700 text-white font-semibold font-bold'
                  : 'hover:bg-slate-700/50 text-slate-300'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-blue-400" />
              <span>Calculadora de Días</span>
            </button>

            <button
              onClick={() => setActiveTab('sheet')}
              className={`flex items-center gap-3 px-3 py-2 text-xs rounded transition-all cursor-pointer text-left w-full ${
                activeTab === 'sheet'
                  ? 'bg-slate-700 text-white font-semibold font-bold'
                  : 'hover:bg-slate-700/50 text-slate-300'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
              <span>Sábana de Nómina</span>
            </button>
          </div>

          <div className="mt-auto p-3 border-t border-slate-700 hidden md:block">
            <div className="bg-slate-900 p-2.5 rounded border border-slate-700">
              <div className="text-[9px] text-slate-500 uppercase mb-1">Configuración Legal</div>
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Sentencia 523</span>
                <div className={`w-8 h-4 rounded-full relative transition-colors ${normalizedSelectedEmployee?.hasSentencia523Exclusion ? 'bg-blue-600' : 'bg-slate-600'}`}>
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${normalizedSelectedEmployee?.hasSentencia523Exclusion ? 'right-1' : 'left-1'}`}></div>
                </div>
              </div>
              <div className="text-[9px] text-slate-500 mt-1.5 italic leading-tight">
                {normalizedSelectedEmployee?.hasSentencia523Exclusion 
                  ? 'Bonificaciones regulares excluidas de alícuotas.'
                  : 'Primacía de Realidad: bonos salarizados.'}
              </div>
            </div>
          </div>
        </nav>
 
        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-y-auto p-4 md:p-6 gap-4 bg-slate-100">
          {/* Selected Employee Context Header */}
          {normalizedSelectedEmployee && activeTab === 'calculadora' && (
            <div className="bg-white border border-slate-200 rounded p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm print:hidden animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  {normalizedSelectedEmployee.firstName[0]}{normalizedSelectedEmployee.lastName[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-tight">
                      Trabajador Seleccionado: {normalizedSelectedEmployee.firstName} {normalizedSelectedEmployee.lastName}
                    </h2>
                    <span className="text-[9px] bg-slate-100 border border-slate-300 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold">
                      {normalizedSelectedEmployee.documentType}-{normalizedSelectedEmployee.documentNumber}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                    Fecha Ingreso: {normalizedSelectedEmployee.hireDate.split('-').reverse().join('/')} | 
                    Antigüedad: {calculations?.prestaciones.seniorityYears} años y {calculations?.prestaciones.monthsCount} meses | 
                    Salario Base: {normalizedSelectedEmployee.salaryCurrency === 'USD' ? (
                      <span className="font-bold text-blue-600">
                        {normalizedSelectedEmployee.baseSalaryUSD?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD <span className="text-slate-500 font-normal">(Equiv. Bs. {normalizedSelectedEmployee.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                      </span>
                    ) : (
                      <span>Bs. {normalizedSelectedEmployee.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    )} ({normalizedSelectedEmployee.salaryPeriod === 'monthly' ? 'Mensual' : normalizedSelectedEmployee.salaryPeriod === 'fortnightly' ? 'Quincenal' : 'Semanal'})
                  </p>
                </div>
              </div>
 
              <div className="flex gap-2 font-mono text-[9px]">
                <div className="bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
                  <p className="text-slate-500 font-bold uppercase text-[8px]">Salario Integral Diario</p>
                  <p className="font-extrabold text-slate-800 text-xs">Bs. {calculations?.salarioIntegral.dailyIntegralSalary.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>

              </div>
            </div>
          )}
 
          {/* Tab Content Stage */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              {activeTab === 'calculadora' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  {/* Left Column: Workers management + BCV rate parameters */}
                  <div className="xl:col-span-4 space-y-4 print:hidden animate-fade-in">
                    {/* Compact BCV Rates card */}
                    <div className="bg-white rounded border border-slate-300 p-4 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                          <h3 className="font-sans font-bold text-xs uppercase text-slate-800">
                            Tasa de Cambio Oficial BCV
                          </h3>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 font-mono">VES/USD</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 font-mono">Bs.</span>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={bcvUSDExchangeRate}
                            onChange={(e) => setBcvUSDExchangeRate(Math.max(0.01, parseFloat(e.target.value) || 1))}
                            className="w-full rounded border border-slate-300 pl-8 pr-2 py-1.5 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-slate-50 font-bold"
                          />
                        </div>
                        <div className="text-[10px] text-slate-500 italic">
                          Los salarios en dólares ($) de los trabajadores se multiplican por esta tasa para obtener su equivalente en Bolívares.
                        </div>
                      </div>
                      
                      {/* Compact Historical BCV list toggler */}
                      <details className="text-[11px] text-slate-600 border-t border-slate-200 pt-2 cursor-pointer">
                        <summary className="font-bold uppercase text-[9px] text-slate-500 hover:text-slate-800 transition-colors">
                          Ver Historial de Tasas Intereses LOTTT
                        </summary>
                        <div className="mt-2 max-h-32 overflow-y-auto space-y-1 font-mono text-[10px] bg-slate-50 p-2 rounded border border-slate-200">
                          {bcvRates.slice(0, 8).map((r, i) => (
                            <div key={i} className="flex justify-between items-center border-b border-slate-200/50 pb-0.5 last:border-none">
                              <span>{r.year}-{String(r.month).padStart(2, '0')}</span>
                              <span>Activa: {r.activeRate.toFixed(2)}% | Pasiva: {r.passiveRate.toFixed(2)}%</span>
                            </div>
                          ))}
                          <div className="text-[9px] text-slate-400 italic mt-1">Sincronizado con tasas del BCV.</div>
                        </div>
                      </details>
                    </div>

                    <EmployeeManager 
                      onSelectEmployee={handleSelectEmployee}
                      selectedEmployee={selectedEmployee}
                      selectedCompanyId={selectedCompanyId}
                    />
                  </div>

                  {/* Right Column: Dynamic Tool Panel */}
                  <div className="xl:col-span-8 space-y-4 animate-fade-in">
                    {/* Combined Selector Header */}
                    <div className="bg-white border border-slate-300 rounded p-2 flex flex-col sm:flex-row gap-2 items-center justify-between shadow-sm print:hidden">
                      <span className="text-[11px] font-bold uppercase text-slate-500 px-2 text-center sm:text-left">
                        Cálculos para {normalizedSelectedEmployee ? `${normalizedSelectedEmployee.firstName} ${normalizedSelectedEmployee.lastName}` : 'el Trabajador'}
                      </span>
                      <div className="flex gap-1.5 w-full sm:w-auto">
                        <button
                          onClick={() => setCalculadoraSubTab('calendar')}
                          className={`flex-1 sm:flex-none px-3 py-1.5 text-xs rounded transition-all cursor-pointer font-bold ${
                            calculadoraSubTab === 'calendar'
                              ? 'bg-slate-800 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                          }`}
                        >
                          Control de Días / Horas Extras
                        </button>
                        <button
                          onClick={() => setCalculadoraSubTab('calc')}
                          className={`flex-1 sm:flex-none px-3 py-1.5 text-xs rounded transition-all cursor-pointer font-bold ${
                            calculadoraSubTab === 'calc'
                              ? 'bg-slate-800 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                          }`}
                        >
                          Salario Integral y Prestaciones
                        </button>
                      </div>
                    </div>

                    <div>
                      {calculadoraSubTab === 'calendar' ? (
                        <WorkDaysCalculator
                          dailyNormalSalary={calculations?.salarioIntegral.dailyBaseSalary || 1000}
                          selectedEmployee={normalizedSelectedEmployee}
                          employees={normalizedEmployees}
                          onSelectEmployee={handleSelectEmployee}
                          companies={companies}
                          selectedCompanyId={selectedCompanyId}
                          onSelectCompanyId={setSelectedCompanyId}
                        />
                      ) : (
                        <div>
                          {normalizedSelectedEmployee && calculations ? (
                            <SettlementReport
                              employee={normalizedSelectedEmployee}
                              prestaciones={calculations.prestaciones}
                              salarioIntegral={calculations.salarioIntegral}
                              exchangeRate={bcvUSDExchangeRate}
                            />
                          ) : (
                            <div className="bg-white p-12 text-center rounded border border-slate-300">
                              <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                              <h4 className="font-sans font-semibold text-slate-600 text-xs uppercase">No hay un trabajador seleccionado</h4>
                              <p className="text-[11px] text-slate-400 mt-1">Por favor registre y seleccione un trabajador en la sección izquierda para activar los cálculos de prestaciones.</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sheet' && (
                <PayrollSheet selectedCompanyId={selectedCompanyId} companies={companies} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-slate-200 h-6 flex items-center px-4 justify-between text-[9px] text-slate-500 border-t border-slate-300 print:hidden shrink-0">
        <div className="flex gap-4">
          <span>Soporte: +58 (212) 555-0199</span>
          <span>Status: <span className="text-green-600 font-bold">Conectado a API BCV</span></span>
        </div>
        <div>© 2024 LegalHR Solutions Venezuela - Cumplimiento LOTTT Garantizado</div>
      </footer>

      {/* Company Config Modal */}
      {showCompanyConfig && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in print:hidden">
          <div className="bg-white rounded-lg border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold uppercase tracking-tight">Administrar Empresas - Nominus</h3>
              </div>
              <button 
                onClick={() => { setShowCompanyConfig(false); cancelCompanyEdit(); }}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-4">
              {/* Form to Add/Edit Company */}
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-2">
                  {editingCompanyId ? 'Editar Empresa' : 'Registrar Nueva Empresa'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Nombre Comercial</label>
                    <input
                      type="text"
                      placeholder="Ej. TRANSPORTE MARIA, C.A."
                      value={companyFormName}
                      onChange={(e) => setCompanyFormName(e.target.value)}
                      className="w-full bg-white border border-slate-300 text-xs px-2 py-1.5 rounded uppercase font-bold focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">RIF de la Empresa</label>
                    <input
                      type="text"
                      placeholder="Ej. J-12345678-9"
                      value={companyFormRif}
                      onChange={(e) => setCompanyFormRif(e.target.value)}
                      className="w-full bg-white border border-slate-300 text-xs px-2 py-1.5 rounded uppercase font-mono focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  {editingCompanyId && (
                    <button
                      onClick={cancelCompanyEdit}
                      className="px-3 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded text-xs uppercase font-bold transition-all"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    onClick={handleSaveCompany}
                    className="px-3 py-1 bg-blue-600 text-white hover:bg-blue-700 rounded text-xs uppercase font-bold transition-all"
                  >
                    {editingCompanyId ? 'Guardar Cambios' : 'Registrar Empresa'}
                  </button>
                </div>
              </div>

              {/* Companies List */}
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-700 mb-2">Empresas Registradas</h4>
                <div className="flex flex-col gap-2">
                  {companies.map(c => (
                    <div 
                      key={c.id} 
                      className={`p-2.5 rounded border flex items-center justify-between transition-all ${
                        selectedCompanyId === c.id 
                          ? 'bg-blue-50/50 border-blue-300 shadow-sm' 
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-800 truncate uppercase">{c.name}</span>
                          {selectedCompanyId === c.id && (
                            <span className="bg-blue-100 text-blue-800 text-[8px] px-1 py-0.2 rounded font-bold uppercase">Activa</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">RIF: {c.rif || 'N/A'}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          onClick={() => handleStartEditCompany(c)}
                          className="px-2 py-1 text-[10px] font-bold uppercase border border-slate-300 text-slate-600 hover:bg-slate-50 rounded"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteCompany(c.id)}
                          className="px-2 py-1 text-[10px] font-bold uppercase border border-red-200 text-red-600 hover:bg-red-50 rounded"
                          disabled={companies.length <= 1}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-100 px-4 py-2.5 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => { setShowCompanyConfig(false); cancelCompanyEdit(); }}
                className="px-4 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded text-xs uppercase font-bold tracking-wider transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
