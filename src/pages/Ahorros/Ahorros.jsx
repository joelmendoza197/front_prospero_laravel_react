// src/pages/Ahorros/Ahorros.jsx
import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { ahorroService } from '../../services/ahorroService';
import { AhorrosTabla, inputCls, errorDe } from './AhorrosTabla';
import { fmtMoney } from '../../components/dashboard/format';
import { Cargando, Skeleton, SkeletonTable } from '../../components/ui/Skeleton';

const hoyISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* Retirar: el dinero vuelve como ingreso "Retiro de ahorro" (solo para presupuestar) */
const RetiroModal = ({ data, onClose, onSaved }) => {
    const [form, setForm] = useState({ monto: '', fecha: hoyISO(), meta_id: '' });
    const [error, setError] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const origenSaldo = form.meta_id
        ? data.metas.find((m) => m.id === Number(form.meta_id))?.saldo ?? 0
        : data.saldo_general;

    const retirar = async () => {
        const monto = parseFloat(form.monto);
        if (!(monto > 0)) return setError('Ingresa el valor a retirar.');
        if (monto > origenSaldo + 0.001) return setError(`Solo hay ${fmtMoney(origenSaldo)} disponible en ese origen.`);
        setGuardando(true);
        try {
            await ahorroService.retirar({ monto, fecha: form.fecha, meta_id: form.meta_id ? Number(form.meta_id) : null });
            onSaved();
        } catch (e) {
            setError(errorDe(e));
        } finally {
            setGuardando(false);
        }
    };

    const label = 'block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5';

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" role="dialog" aria-modal="true">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-brand-soft">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-lg font-bold text-brand-text">Retirar ahorro</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle" aria-label="Cerrar"><X size={18} /></button>
                </div>
                <p className="text-xs text-brand-muted mb-5">
                    Se registrará en Ingresos como <strong>retiro de ahorro</strong>: quedará como saldo para presupuestar ese mes,
                    sin contar como un ingreso extra.
                </p>

                <div className="flex flex-col gap-4">
                    <div>
                        <label className={label}>Retirar de</label>
                        <select value={form.meta_id} onChange={(e) => { setForm({ ...form, meta_id: e.target.value }); setError(null); }} className={inputCls}>
                            <option value="">Ahorro general — {fmtMoney(data.saldo_general)}</option>
                            {data.metas.map((m) => (
                                <option key={m.id} value={m.id} disabled={m.saldo <= 0}>{m.nombre} — {fmtMoney(m.saldo)}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={label}>Valor</label>
                            <input type="number" step="0.01" min="0.01" max={origenSaldo} value={form.monto} autoFocus
                                onChange={(e) => { setForm({ ...form, monto: e.target.value }); setError(null); }}
                                className={`${inputCls} text-right`} placeholder="0.00" />
                        </div>
                        <div>
                            <label className={label}>Fecha</label>
                            <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className={inputCls} />
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-xs">{error}</p>}
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">Cancelar</button>
                    <button onClick={retirar} disabled={guardando}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                        {guardando ? 'Retirando...' : 'Retirar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const Ahorros = () => {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [retirando, setRetirando] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const { data: res } = await ahorroService.getAll();
            setData(res);
            setError(null);
        } catch (e) {
            console.error(e);
            setError('No se pudieron cargar los ahorros.');
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-text">Ahorros</h1>
                <p className="text-brand-muted text-sm">Lo que ahorras sale de la categoría Ahorros de tus presupuestos</p>
            </header>

            {error && (
                <div className="mb-6 p-4 rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400 text-sm">{error}</div>
            )}

            {!data ? (
                <Cargando etiqueta="Cargando ahorros…">
                    <div className="bg-brand-surface border border-brand-soft rounded-2xl p-6 mb-6 shadow flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <Skeleton className="h-3 w-36 mb-3" />
                            <Skeleton className="h-9 w-44 mb-3" />
                            <div className="flex gap-2"><Skeleton className="h-6 w-28" /><Skeleton className="h-6 w-28" /><Skeleton className="h-6 w-28" /></div>
                        </div>
                        <Skeleton className="h-10 w-40 rounded-xl" />
                    </div>
                    <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                        <div className="px-6 py-4 border-b border-brand-soft"><Skeleton className="h-5 w-44" /></div>
                        <SkeletonTable filas={5} columnas={4} />
                    </div>
                </Cargando>
            ) : (
                <>
                    {/* Saldo total + retirar */}
                    <div className="bg-brand-surface border border-brand-soft rounded-2xl p-6 mb-6 shadow flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <p className="text-xs text-brand-subtle uppercase tracking-wider mb-1">Saldo total ahorrado</p>
                            <p className="text-3xl font-bold text-brand-text tabular-nums">{fmtMoney(data.saldo_total)}</p>
                            <div className="flex flex-wrap gap-2 mt-3 text-xs">
                                <span className="px-2 py-1 rounded-lg bg-brand-soft text-brand-muted">
                                    General: <strong className="text-brand-text tabular-nums">{fmtMoney(data.saldo_general)}</strong>
                                </span>
                                {data.metas.map((m) => (
                                    <span key={m.id} className="px-2 py-1 rounded-lg bg-brand-soft text-brand-muted">
                                        {m.nombre}: <strong className="text-brand-text tabular-nums">{fmtMoney(m.saldo)}</strong>
                                    </span>
                                ))}
                            </div>
                        </div>
                        <button onClick={() => setRetirando(true)} disabled={data.saldo_total <= 0}
                            className="flex items-center gap-2 border border-brand-primary text-brand-primary px-4 py-2 rounded-xl hover:bg-brand-primary hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed">
                            <ArrowUpRight size={18} /> Retirar ahorro
                        </button>
                    </div>

                    <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                        <div className="px-6 py-4 border-b border-brand-soft">
                            <p className="font-bold text-brand-text">Registro de ahorros</p>
                        </div>
                        <AhorrosTabla movimientos={data.movimientos} categorias={data.categorias} metas={data.metas}
                            fechaPorDefecto={hoyISO()} onGuardado={fetchData} />
                    </div>
                </>
            )}

            {retirando && data && (
                <RetiroModal data={data} onClose={() => setRetirando(false)}
                    onSaved={() => { setRetirando(false); fetchData(); }} />
            )}
        </div>
    );
};

export default Ahorros;
