/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Printer, FileText, CheckCircle, ShieldAlert, Award } from 'lucide-react';
import { Employee, PrestacionesSocialesResult, SalarioIntegralBreakdown } from '../types';

interface SettlementReportProps {
  employee: Employee;
  prestaciones: PrestacionesSocialesResult;
  salarioIntegral: SalarioIntegralBreakdown;
  exchangeRate: number;
}

export default function SettlementReport({
  employee,
  prestaciones,
  salarioIntegral,
  exchangeRate,
}: SettlementReportProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return dateStr.split('-').reverse().join('/');
  };

  const currentLocalTime = "2026-06-24T17:43:40-07:00"; // Based on metadata
  const printDate = new Date(currentLocalTime).toLocaleDateString('es-VE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="bg-white rounded border border-slate-300 p-4 space-y-4" id="settlement-report-section">
      {/* Printable Sheet */}
      <div 
        ref={printRef} 
        className="p-4 bg-white border border-slate-200 rounded space-y-4 print:border-0 print:p-0 font-sans text-[11px] text-slate-800"
        id="printable-sheet-doc"
      >
        {/* Printable Header */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-3 flex-wrap gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                CÁLCULO DETALLADO DE SALARIO INTEGRAL
              </h2>
            </div>
            <p className="text-[9px] text-slate-400 font-mono font-bold">REPÚBLICA BOLIVARIANA DE VENEZUELA — CONFORME A LA LOTTT (MAYO 2012)</p>
          </div>
          <div className="text-right text-[9px] text-slate-400 font-mono space-y-0.5">
            <p>Emisión: {printDate}</p>
            <p>Ref: CALC-{employee.documentNumber}-{new Date().getFullYear()}</p>
          </div>
        </div>

        {/* Worker & Company Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3 rounded border border-slate-200 print:bg-white print:p-0 print:border-0">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 uppercase text-[9px] tracking-wider border-b border-slate-200 pb-0.5">
              DATOS DEL TRABAJADOR
            </h4>
            <table className="w-full text-left font-sans text-[10px] leading-relaxed">
              <tbody>
                <tr>
                  <td className="text-slate-500 w-28 py-0.5">Nombres y Apellidos:</td>
                  <td className="font-bold text-slate-800">{employee.firstName} {employee.lastName}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Cédula de Identidad:</td>
                  <td className="font-bold text-slate-800 font-mono">{employee.documentType}-{employee.documentNumber}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Fecha de Ingreso:</td>
                  <td className="font-bold text-slate-800 font-mono">{formattedDate(employee.hireDate)}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Fecha de Egreso:</td>
                  <td className="font-bold text-slate-800 font-mono">{formattedDate(employee.terminationDate)}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Antigüedad Total:</td>
                  <td className="font-bold text-slate-800 font-mono">{prestaciones.seniorityYears} años y {prestaciones.monthsCount} meses</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-slate-800 uppercase text-[9px] tracking-wider border-b border-slate-200 pb-0.5">
              PARÁMETROS DE NÓMINA
            </h4>
            <table className="w-full text-left font-sans text-[10px] leading-relaxed">
              <tbody>
                <tr>
                  <td className="text-slate-500 w-32 py-0.5">Salario Base Devengado:</td>
                  <td className="font-bold text-slate-800 font-mono">Bs. {employee.baseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2 })} ({employee.salaryPeriod === 'monthly' ? 'Mensual' : employee.salaryPeriod === 'fortnightly' ? 'Quincenal' : 'Semanal'})</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Salario Diario Normal:</td>
                  <td className="font-bold text-slate-800 font-mono">Bs. {salarioIntegral.dailyBaseSalary.toLocaleString('es-VE', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Bonos Mensuales:</td>
                  <td className="font-bold text-slate-800 font-mono">Bs. {employee.regularBonuses.toLocaleString('es-VE', { minimumFractionDigits: 2 })} / mes</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Sentencia 523:</td>
                  <td className="font-bold font-mono text-slate-800">
                    {employee.hasSentencia523Exclusion ? 'Bonos Excluidos de Alícuota' : 'Bonos en Salario Integral'}
                  </td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-0.5">Tipo de Egreso:</td>
                  <td className="font-bold uppercase font-mono text-blue-700">
                    {employee.dismissalType === 'unjustified' 
                      ? 'Injustificado (Doble Indemnización)' 
                      : employee.dismissalType === 'justified' 
                        ? 'Despido Justificado' 
                        : 'Renuncia / Mutuo Acuerdo'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Aliquots Breakdown Sheet */}
        <div className="space-y-1">
          <h4 className="font-bold text-slate-800 uppercase text-[9px] tracking-wider border-b border-slate-200 pb-0.5">
            CÁLCULO DEL SALARIO INTEGRAL (Art. 122 LOTTT)
          </h4>
          <p className="text-[9px] text-slate-400 mb-1 leading-normal">
            Compuesto por el salario diario normal más la alícuota legal correspondiente de utilidades y bono vacacional.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <div className="p-2 bg-slate-50 rounded border border-slate-200 text-center font-mono">
              <span className="text-[9px] text-slate-500 block">Salario Normal Diario</span>
              <span className="font-bold text-slate-800 text-[11px]">
                Bs. {((employee.hasSentencia523Exclusion ? salarioIntegral.dailyBaseSalary : (salarioIntegral.dailyBaseSalary + salarioIntegral.dailyRegularBonuses))).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded border border-slate-200 text-center font-mono">
              <span className="text-[9px] text-slate-500 block">Alícuota Utilidades</span>
              <span className="text-slate-400 block text-[8px]">({salarioIntegral.utilityDays} días / 360)</span>
              <span className="font-bold text-slate-800 text-[11px]">
                + Bs. {salarioIntegral.utilityAliquot.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded border border-slate-200 text-center font-mono">
              <span className="text-[9px] text-slate-500 block">Alícuota Bono Vacac.</span>
              <span className="text-slate-400 block text-[8px]">({salarioIntegral.vacationBonusDays} días / 360)</span>
              <span className="font-bold text-slate-800 text-[11px]">
                + Bs. {salarioIntegral.vacationBonusAliquot.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-2 bg-blue-50 rounded border border-blue-200 text-center font-mono">
              <span className="text-[9px] text-blue-700 block font-bold">Salario Integral</span>
              <span className="text-slate-400 block text-[8px]">Base de Cálculo</span>
              <span className="font-bold text-blue-900 text-xs">
                Bs. {salarioIntegral.dailyIntegralSalary.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
