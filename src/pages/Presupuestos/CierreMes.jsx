// src/pages/Presupuestos/CierreMes.jsx
// Cierre de un mes pasado: lo que sobró pasa al mes siguiente y/o a ahorros.
import { useEffect, useState } from 'react';
import { Lock, Unlock, ArrowRightLeft, X, PiggyBank } from 'lucide-react';
import { presupuestoService } from '../../services/presupuestoService';
import { metaService } from '../../services/metaService';
import { fmtMoney, fmtMesLargo } from '../../components/dashboard/format';

const errorDe = (e) => e.response?.data?.message || 'No se pudo completar la operación.';

const CerrarModal = ({ mes, resumen, onClose, onHecho }) => {
    const [aAhorros, setAAhorros] = useState('0');
    const [metaId, setMetaId] = useState('');
    const [metas, setMetas] = useState([]);
    const [error, setError] = useState(null);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => { metaService.getAll().then(({ data }) => setMetas(data.metas)).catch(() => {}); }, []);

    const total = resumen.total;
    const ahorro = Math.min(total, Math.max(0, parseFloat(aAhorros) || 0));
    const siguiente = Math.round((total - ahorro) * 100) / 100;

    const cerrar = async () => {
        if ((parseFloat(aAhorros) || 0) > total + 0.001) return setError(`A ahorros no puede ir más de ${fmtMoney(total)}.`);
        setGuardando(true); setError(null);
        try {
            await presupuestoService.cerrarMes({ mes, a_ahorros: ahorro, meta_id: metaId ? Number(metaId) : null });
            onHecho(`${fmtMesLargo(mes)} cerrado. ${siguiente > 0 ? `${fmtMoney(siguiente)} pasaron a ${fmtMesLargo(resumen.siguiente)}` : ''}${siguiente > 0 && ahorro > 0 ? ' y ' : ''}${ahorro > 0 ? `${fmtMoney(ahorro)} a ahorros` : ''}.`);
        } catch (e) {
            setError(errorDe(e));
        } finally {
            setGuardando(false);
        }
    };

    const fila = (k, v, nota) => (
        <li className="flex justify-between gap-3 py-2">
            <span className="text-brand-text">{k}<span className="block text-[11px] text-brand-subtle">{nota}</span></span>
            <span className="tabular-nums font-semibold text-brand-text">{fmtMoney(v)}</span>
        </li>
    );
    const label = 'block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5';
    const input = 'w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary';

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-md p-6 border border-brand-soft max-h-full overflow-y-auto">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-lg font-bold text-brand-text">Cerrar {fmtMesLargo(mes)}</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle" aria-label="Cerrar"><X size={18} /></button>
                </div>
                <p className="text-xs text-brand-muted mb-4">
                    Lo que sobró este mes se reutiliza. Después de cerrarlo, el mes queda bloqueado (puedes reabrirlo si ese dinero no se usó todavía).
                </p>

                <ul className="divide-y divide-brand-soft text-sm mb-1">
                    {fila('Sin presupuestar', resumen.sin_presupuestar, 'ingresos que no se asignaron a ningún plan')}
                    {fila('Presupuestado y no gastado', resumen.sin_gastar, 'saldo de las categorías')}
                    {fila('Ahorro no depositado', resumen.ahorro_pendiente, 'planificado en Ahorros que no se registró')}
                </ul>
                <div className="flex justify-between py-2 border-t-2 border-brand-primary/30 text-sm font-bold">
                    <span className="text-brand-text">Sobrante total</span>
                    <span className="tabular-nums text-brand-primary">{fmtMoney(total)}</span>
                </div>

                {total > 0 && (
                    <div className="flex flex-col gap-4 mt-4">
                        <div>
                            <label className={label} htmlFor="cierre-ahorro">¿Cuánto envías a ahorros?</label>
                            <input id="cierre-ahorro" type="number" min="0" max={total} step="0.01" value={aAhorros}
                                onChange={(e) => { setAAhorros(e.target.value); setError(null); }} className={input} />
                            <div className="flex gap-2 mt-2 text-xs">
                                {[['Nada', 0], ['Mitad', total / 2], ['Todo', total]].map(([t, v]) => (
                                    <button key={t} type="button" onClick={() => setAAhorros((Math.round(v * 100) / 100).toFixed(2))}
                                        className="px-2.5 py-1 rounded-lg border border-brand-soft text-brand-muted hover:border-brand-primary hover:text-brand-primary">{t}</button>
                                ))}
                            </div>
                        </div>
                        {ahorro > 0 && (
                            <div>
                                <label className={label} htmlFor="cierre-meta">Asignar el ahorro a</label>
                                <select id="cierre-meta" value={metaId} onChange={(e) => setMetaId(e.target.value)} className={input}>
                                    <option value="">Ahorro general</option>
                                    {metas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                                </select>
                            </div>
                        )}
                        <div className="rounded-xl bg-brand-soft/50 p-3 text-sm grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-[11px] uppercase tracking-wider text-brand-subtle flex items-center gap-1"><ArrowRightLeft size={12} /> Pasa a {fmtMesLargo(resumen.siguiente)}</p>
                                <p className="font-bold tabular-nums text-brand-text">{fmtMoney(siguiente)}</p>
                            </div>
                            <div>
                                <p className="text-[11px] uppercase tracking-wider text-brand-subtle flex items-center gap-1"><PiggyBank size={12} /> A ahorros</p>
                                <p className="font-bold tabular-nums text-brand-text">{fmtMoney(ahorro)}</p>
                            </div>
                        </div>
                    </div>
                )}
                {error && <p className="text-red-500 text-xs mt-3">{error}</p>}

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">Cancelar</button>
                    <button onClick={cerrar} disabled={guardando}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                        {guardando ? 'Cerrando...' : 'Cerrar mes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/** Tarjeta de estado del mes: invita a cerrarlo (si ya pasó) o muestra el cierre con opción de reabrir. */
export const CierreMesCard = ({ mes, onCambio, onAviso }) => {
    const [estado, setEstado] = useState(null);
    const [modal, setModal] = useState(false);
    const [error, setError] = useState(null);
    const hoy = new Date();
    const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    const pasado = mes < mesActual;

    const cargar = () => {
        if (!pasado) { setEstado(null); return; }
        presupuestoService.getCierre(mes).then(({ data }) => setEstado(data)).catch(() => setEstado(null));
    };
    useEffect(cargar, [mes]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!pasado || !estado) return null;

    const reabrir = async () => {
        if (!window.confirm(`¿Reabrir ${fmtMesLargo(mes)}? Se quitará el saldo que pasó al mes siguiente y a ahorros.`)) return;
        try {
            const { data } = await presupuestoService.reabrirMes(mes);
            setError(null);
            onAviso?.(data.message);
            cargar(); onCambio?.();
        } catch (e) {
            setError(errorDe(e));
        }
    };

    if (estado.cerrado) {
        const c = estado.cierre;
        return (
            <div className="mb-6 p-4 rounded-2xl border border-brand-soft bg-brand-surface shadow flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                    <Lock size={18} className="text-brand-primary mt-0.5 shrink-0" />
                    <div className="text-sm">
                        <p className="font-semibold text-brand-text">{fmtMesLargo(mes)} está cerrado</p>
                        <p className="text-brand-muted">
                            Sobraron {fmtMoney(c.total)}: {fmtMoney(c.a_siguiente)} pasaron a {fmtMesLargo(estado.siguiente)}
                            {c.a_ahorros > 0 && <> y {fmtMoney(c.a_ahorros)} a ahorros</>}. Sus datos ya no se pueden modificar.
                        </p>
                        {!estado.puede_reabrir && <p className="text-xs text-brand-subtle mt-1">{estado.motivo}</p>}
                        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                    </div>
                </div>
                <button onClick={reabrir} disabled={!estado.puede_reabrir}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-soft text-sm text-brand-muted hover:text-brand-primary hover:border-brand-primary transition disabled:opacity-40 disabled:cursor-not-allowed">
                    <Unlock size={15} /> Reabrir mes
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="mb-6 p-4 rounded-2xl border border-brand-primary/40 bg-brand-primary/5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm">
                    <p className="font-semibold text-brand-text">Este mes ya terminó: sobraron {fmtMoney(estado.total)}</p>
                    <p className="text-brand-muted">Ciérralo para pasar el sobrante a {fmtMesLargo(estado.siguiente)} o enviarlo a ahorros.</p>
                    {!estado.puede_cerrar && <p className="text-xs text-brand-subtle mt-1">{estado.motivo}</p>}
                </div>
                <button onClick={() => setModal(true)} disabled={!estado.puede_cerrar}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                    <Lock size={15} /> Cerrar mes
                </button>
            </div>
            {modal && (
                <CerrarModal mes={mes} resumen={estado} onClose={() => setModal(false)}
                    onHecho={(msg) => { setModal(false); onAviso?.(msg); cargar(); onCambio?.(); }} />
            )}
        </>
    );
};
