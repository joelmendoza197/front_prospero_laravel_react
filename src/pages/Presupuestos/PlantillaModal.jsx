// src/pages/Presupuestos/PlantillaModal.jsx
// Guarda las categorías de un plan como plantilla: por porcentaje o por monto fijo.
import { useState } from 'react';
import { X, PiggyBank, CreditCard } from 'lucide-react';
import { presupuestoService } from '../../services/presupuestoService';

export const PlantillaModal = ({ presupuesto, onClose, onSaved }) => {
    const [nombre, setNombre] = useState(presupuesto.nombre);
    const [modo, setModo] = useState('porcentaje'); // porcentaje | monto
    const [error, setError] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const asignado = parseFloat(presupuesto.monto_asignado) || 0;
    const pct = (i) => i.porcentaje !== null && i.porcentaje !== undefined
        ? parseFloat(i.porcentaje)
        : asignado > 0 ? (parseFloat(i.monto_presupuestado) / asignado) * 100 : 0;
    const monto = (i) => parseFloat(i.monto_presupuestado) || 0;
    const total = presupuesto.items.reduce((s, i) => s + pct(i), 0);
    const totalMontos = presupuesto.items.reduce((s, i) => s + monto(i), 0);
    const fmt = (n) => n.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const guardar = async () => {
        if (!nombre.trim()) return setError('Ponle un nombre a la plantilla.');
        setGuardando(true);
        try {
            await presupuestoService.guardarPlantilla(presupuesto.id, nombre.trim(), modo);
            onSaved(nombre.trim());
        } catch (e) {
            setError(e.response?.data?.message || 'No se pudo guardar la plantilla.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-brand-soft">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-lg font-bold text-brand-text">Guardar como plantilla</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle" aria-label="Cerrar"><X size={18} /></button>
                </div>
                <p className="text-xs text-brand-muted mb-4">
                    Se guardan las categorías. Elige cómo se repartirá el dinero al crear un plan con esta plantilla.
                </p>

                {/* Modo */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-brand-soft/60 mb-2" role="radiogroup" aria-label="Modo de la plantilla">
                    {[['porcentaje', 'Porcentajes'], ['monto', 'Montos fijos']].map(([v, t]) => (
                        <button key={v} type="button" role="radio" aria-checked={modo === v} onClick={() => setModo(v)}
                            className={`py-1.5 rounded-lg text-sm transition ${modo === v ? 'bg-brand-surface text-brand-text font-semibold shadow-sm' : 'text-brand-muted'}`}>
                            {t}
                        </button>
                    ))}
                </div>
                <p className="text-[11px] text-brand-subtle mb-4">
                    {modo === 'porcentaje'
                        ? 'Cada categoría recibirá su % del monto que asignes al nuevo plan.'
                        : 'Cada categoría recibirá siempre el mismo monto. El plan nuevo deberá tener al menos el total.'}
                </p>

                <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">Nombre</label>
                <input value={nombre} autoFocus onChange={(e) => { setNombre(e.target.value); setError(null); }}
                    onKeyDown={(e) => e.key === 'Enter' && guardar()}
                    className="w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

                <ul className="mt-4 max-h-56 overflow-y-auto divide-y divide-brand-soft rounded-xl border border-brand-soft text-sm">
                    {presupuesto.items.map((i) => (
                        <li key={i.id} className="flex justify-between gap-3 px-3 py-2">
                            <span className="text-brand-text truncate flex items-center gap-1.5">
                                {i.es_ahorro && <PiggyBank size={13} className="text-brand-primary shrink-0" />}{i.deuda_id && <CreditCard size={13} className="text-brand-primary shrink-0" />}{i.nombre}
                            </span>
                            <span className="tabular-nums text-brand-muted">{modo === 'monto' ? `$${fmt(monto(i))}` : `${pct(i).toFixed(2)}%`}</span>
                        </li>
                    ))}
                </ul>
                {modo === 'monto' ? (
                    <p className="text-xs mt-2 text-right tabular-nums text-brand-subtle">Total: ${fmt(totalMontos)}</p>
                ) : (
                    <p className={`text-xs mt-2 text-right tabular-nums ${total > 100.01 ? 'text-red-500' : 'text-brand-subtle'}`}>
                        Total: {total.toFixed(2)}%{total < 99.99 ? ` · ${(100 - total).toFixed(2)}% quedará sin categoría` : ''}{total > 100.01 ? ' · supera el 100%' : ''}
                    </p>
                )}

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">Cancelar</button>
                    <button onClick={guardar} disabled={guardando}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                        {guardando ? 'Guardando...' : 'Guardar plantilla'}
                    </button>
                </div>
            </div>
        </div>
    );
};
