// src/pages/Metas/MetaModal.jsx
import { useState } from 'react';
import { X } from 'lucide-react';
import { metaService } from '../../services/metaService';
import { fmtMoney, fmtMesLargo } from '../../components/dashboard/format';
import { aporteMensual, mesesNecesarios, proyectar } from './prediccion';

const hoyISO = () => new Date().toISOString().slice(0, 10);

const inputCls = `w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text text-sm
    focus:outline-none focus:ring-2 focus:ring-brand-primary`;
const label = 'block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5';

/** Crear / editar meta, con la predicción en vivo mientras se escribe. */
export const MetaModal = ({ meta, ingresoPromedio, onClose, onSaved }) => {
    const [form, setForm] = useState(meta ? {
        nombre: meta.nombre, monto_objetivo: meta.monto_objetivo, fecha_inicio: meta.fecha_inicio,
        modo: meta.modo, aporte_valor: meta.aporte_valor, ingreso_referencia: meta.ingreso_referencia ?? ingresoPromedio ?? '',
    } : {
        nombre: '', monto_objetivo: '', fecha_inicio: hoyISO(), modo: 'monto', aporte_valor: '', ingreso_referencia: ingresoPromedio || '',
    });
    const [errors, setErrors] = useState({});
    const [guardando, setGuardando] = useState(false);

    const set = (campo) => (e) => { setForm({ ...form, [campo]: e.target.value }); setErrors({ ...errors, [campo]: null }); };

    const aporte = aporteMensual(form);
    const meses = mesesNecesarios(form.monto_objetivo, aporte);
    const ultimo = meses && form.fecha_inicio
        ? proyectar({ objetivo: form.monto_objetivo, aporte, fechaInicio: form.fecha_inicio }).at(-1)
        : null;

    const guardar = async () => {
        setGuardando(true);
        try {
            const payload = { ...form, ingreso_referencia: form.modo === 'porcentaje' ? form.ingreso_referencia : null };
            meta ? await metaService.update(meta.id, payload) : await metaService.create(payload);
            onSaved();
        } catch (e) {
            if (e.response?.status === 422) setErrors(e.response.data.errors || {});
        } finally {
            setGuardando(false);
        }
    };

    const err = (k) => errors[k] && <p className="text-red-500 text-xs mt-1">{errors[k][0]}</p>;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-md p-6 border border-brand-soft max-h-full overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-brand-text">{meta ? 'Editar meta' : 'Nueva meta'}</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle" aria-label="Cerrar"><X size={18} /></button>
                </div>

                <div className="flex flex-col gap-4">
                    <div>
                        <label className={label}>Nombre</label>
                        <input value={form.nombre} onChange={set('nombre')} className={inputCls} placeholder="Ej: Viaje a la playa" autoFocus />
                        {err('nombre')}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={label}>¿Cuánto necesitas?</label>
                            <input type="number" min="0.01" step="0.01" value={form.monto_objetivo} onChange={set('monto_objetivo')} className={inputCls} placeholder="0.00" />
                            {err('monto_objetivo')}
                        </div>
                        <div>
                            <label className={label}>Desde</label>
                            <input type="date" value={form.fecha_inicio} onChange={set('fecha_inicio')} className={inputCls} />
                            {err('fecha_inicio')}
                        </div>
                    </div>

                    <div>
                        <label className={label}>¿Cuánto puedes ahorrar al mes?</label>
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-brand-soft/60 mb-3" role="radiogroup">
                            {[['monto', 'Monto fijo'], ['porcentaje', '% de mi ingreso']].map(([v, t]) => (
                                <button key={v} type="button" role="radio" aria-checked={form.modo === v}
                                    onClick={() => setForm({ ...form, modo: v })}
                                    className={`py-1.5 rounded-lg text-sm transition ${form.modo === v ? 'bg-brand-surface text-brand-text font-semibold shadow-sm' : 'text-brand-muted'}`}>
                                    {t}
                                </button>
                            ))}
                        </div>
                        {form.modo === 'monto' ? (
                            <>
                                <input type="number" min="0.01" step="0.01" value={form.aporte_valor} onChange={set('aporte_valor')} className={inputCls} placeholder="$ al mes" />
                                {err('aporte_valor')}
                            </>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <input type="number" min="0.01" max="100" step="0.01" value={form.aporte_valor} onChange={set('aporte_valor')} className={inputCls} placeholder="%" />
                                    {err('aporte_valor')}
                                </div>
                                <div>
                                    <input type="number" min="0.01" step="0.01" value={form.ingreso_referencia} onChange={set('ingreso_referencia')} className={inputCls} placeholder="Ingreso mensual" />
                                    <p className="text-[11px] text-brand-subtle mt-1">Ingreso mensual de referencia{ingresoPromedio > 0 ? ` (promedio últimos 3 meses: ${fmtMoney(ingresoPromedio)})` : ''}</p>
                                    {err('ingreso_referencia')}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Predicción en vivo */}
                    <div className="rounded-xl bg-brand-soft/50 p-4 text-sm">
                        {meses ? (
                            <p className="text-brand-text">
                                Ahorrando <strong className="tabular-nums">{fmtMoney(aporte)}</strong> al mes alcanzas la meta en{' '}
                                <strong>{meses} {meses === 1 ? 'mes' : 'meses'}</strong>
                                {ultimo && <> — en <strong>{fmtMesLargo(ultimo.mes)}</strong></>}.
                            </p>
                        ) : (
                            <p className="text-brand-muted">Completa el objetivo y el aporte para ver cuánto tiempo necesitas.</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">Cancelar</button>
                    <button onClick={guardar} disabled={guardando}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                        {guardando ? 'Guardando...' : meta ? 'Guardar cambios' : 'Crear meta'}
                    </button>
                </div>
            </div>
        </div>
    );
};
