/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Landmark, TrendingUp, DollarSign, Plus, Edit2, Calendar, HelpCircle, Check, ArrowRightLeft } from 'lucide-react';
import { BCVRate } from '../types';

interface BCVRatesManagerProps {
  bcvRates: BCVRate[];
  onAddRate: (rate: BCVRate) => void;
  bcvUSDExchangeRate: number;
  onUpdateExchangeRate: (rate: number) => void;
}

export default function BCVRatesManager({
  bcvRates,
  onAddRate,
  bcvUSDExchangeRate,
  onUpdateExchangeRate,
}: BCVRatesManagerProps) {
  // Input states for new rate
  const [newYear, setNewYear] = useState<number>(2026);
  const [newMonth, setNewMonth] = useState<number>(7);
  const [newActive, setNewActive] = useState<number>(45.5);
  const [newPassive, setNewPassive] = useState<number>(36.0);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  // Conversion calculator states
  const [vesAmount, setVesAmount] = useState<string>('50000');
  const [usdAmount, setUsdAmount] = useState<string>('1369.86');

  const handleAddRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bcvRates.some(r => r.year === newYear && r.month === newMonth)) {
      alert('Ya existe una tasa registrada para este mes y año.');
      return;
    }
    
    const averageRate = (newActive + newPassive) / 2;
    onAddRate({
      year: newYear,
      month: newMonth,
      activeRate: newActive,
      passiveRate: newPassive,
      averageRate,
    });
    setShowAddForm(false);
  };

  const handleVesChange = (val: string) => {
    setVesAmount(val);
    const num = parseFloat(val) || 0;
    if (bcvUSDExchangeRate > 0) {
      setUsdAmount((num / bcvUSDExchangeRate).toFixed(2));
    }
  };

  const handleUsdChange = (val: string) => {
    setUsdAmount(val);
    const num = parseFloat(val) || 0;
    setVesAmount((num * bcvUSDExchangeRate).toFixed(2));
  };

  return (
    <div className="bg-white rounded border border-slate-300 p-4 space-y-4" id="bcv-rates-manager">
      
      {/* Multimoneda Conversor Section */}
      <div className="border-b border-slate-200 pb-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-slate-100 rounded text-slate-800">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-tight text-slate-900">
              Conversor Cambiario e Indexación
            </h3>
            <p className="text-[10px] text-slate-400 font-sans">
              Referencia cambiaria oficial según el Banco Central de Venezuela
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center bg-slate-50 p-3 rounded border border-slate-200">
          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans flex items-center gap-1">
              Tasa Cambiaria Oficial BCV (VES/USD)
              <DollarSign className="w-3 h-3 text-emerald-600" />
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-mono">Bs.</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={bcvUSDExchangeRate}
                onChange={(e) => onUpdateExchangeRate(Math.max(0.01, parseFloat(e.target.value) || 1))}
                className="w-full rounded border border-slate-300 pl-8 pr-2 py-1 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-white font-bold"
                id="bcv-exchange-rate-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans">
              Monto en Bolívares (VES)
            </label>
            <input
              type="number"
              value={vesAmount}
              onChange={(e) => handleVesChange(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-white"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1 font-sans">
              Equivalente en Dólares (USD)
            </label>
            <input
              type="number"
              value={usdAmount}
              onChange={(e) => handleUsdChange(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-mono focus:outline-none focus:border-slate-800 transition-all bg-white font-bold text-emerald-800"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* BCV Rates Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <h4 className="font-sans font-bold text-xs uppercase tracking-tight text-slate-800">
              Historial de Tasas de Interés BCV (Art. 143 LOTTT)
            </h4>
          </div>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 text-[10px] text-blue-700 hover:text-blue-800 font-bold uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            {showAddForm ? 'Cerrar' : 'Agregar Tasa'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddRateSubmit} className="grid grid-cols-2 md:grid-cols-5 gap-2 bg-slate-50 border border-slate-200 p-3 rounded items-end">
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5 font-sans">Año</label>
              <select
                value={newYear}
                onChange={(e) => setNewYear(parseInt(e.target.value))}
                className="w-full rounded border border-slate-300 p-1 text-xs font-mono bg-white"
              >
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5 font-sans">Mes</label>
              <select
                value={newMonth}
                onChange={(e) => setNewMonth(parseInt(e.target.value))}
                className="w-full rounded border border-slate-300 p-1 text-xs font-mono bg-white"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>{new Date(2026, m - 1, 1).toLocaleString('es-VE', { month: 'short' })}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5 font-sans">Tasa Activa (%)</label>
              <input
                type="number"
                step="0.01"
                value={newActive}
                onChange={(e) => setNewActive(parseFloat(e.target.value) || 0)}
                className="w-full rounded border border-slate-300 p-1 text-xs font-mono bg-white"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase mb-0.5 font-sans">Tasa Pasiva (%)</label>
              <input
                type="number"
                step="0.01"
                value={newPassive}
                onChange={(e) => setNewPassive(parseFloat(e.target.value) || 0)}
                className="w-full rounded border border-slate-300 p-1 text-xs font-mono bg-white"
              />
            </div>
            <div>
              <button
                type="submit"
                className="w-full bg-slate-950 hover:bg-black text-white py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 shadow"
              >
                <Check className="w-3 h-3" /> Registrar
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-72 overflow-y-auto pr-1">
          {bcvRates.map((rate) => (
            <div key={`${rate.year}-${rate.month}`} className="bg-white p-2.5 rounded border border-slate-200 space-y-1 hover:border-slate-400 transition-all">
              <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold font-sans">
                <span className="flex items-center gap-1 uppercase">
                  <Calendar className="w-3 h-3" /> {new Date(rate.year, rate.month - 1, 1).toLocaleString('es-VE', { month: 'short' })}
                </span>
                <span>{rate.year}</span>
              </div>
              <div className="space-y-0.5 border-t border-dashed border-slate-100 pt-1 font-mono text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Activa:</span>
                  <span className="font-bold text-slate-700">{rate.activeRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pasiva:</span>
                  <span className="font-bold text-slate-700">{rate.passiveRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-0.5 text-blue-700 font-bold">
                  <span>Prom:</span>
                  <span>{rate.averageRate.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
