// src/pages/Ahorros/AhorrosTabla.jsx
import { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUpRight } from 'lucide-react';
import { ahorroService } from '../../services/ahorroService';
import { fmtMoney, fmtMesLargo } from '../../components/dashboard/format';

export const inputCls = `w-full px-2 py-1.5 text-sm rounded-lg border border-brand-soft bg-brand-bg text-brand-text
    focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:opacity-40 disabled:cursor-not-allowed`;

export const errorDe = (e) =>
    e.response?.data?.message || Object.values(e.response?.data?.errors || {})[0]?.[0] || 'No se pudo guardar.';

/** Categoría "Ahorros" de un plan: de ahí sale el ahorro planificado. */
const PlanSelect = ({ categorias, value, onChange, actualId, montoActual = 0, disabled }) => (
    <select value={value} onChange={onChange} disabled={disabled} className={inputCls} aria-label="Plan">
        <option value="">Elige el plan…</option>
        {categorias.map((c) => {
            const saldo = c.saldo + (c.id === actualId ? montoActual : 0);
            return (
                <option key={c.id} value={c.id} disabled={saldo <= 0}>
                    {fmtMesLargo(c.mes)} · {c.plan}{c.es_fija ? '' : ` · ${c.nombre}`} — {c.cerrado ? 'mes cerrado' : saldo <= 0 ? 'sin saldo' : `${fmtMoney(saldo)} disponible`}
                </option>
            );
        })}
    </select>
);

const MetaSelect = ({ metas, value, onChange, disabled }) => (
    <select value={value ?? ''} onChange={onChange} disabled={disabled} className={inputCls} aria-label="Meta">
        <option value="">Ahorro general</option>
        {metas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
    </select>
);

/* Depósito existente: se guarda al salir de cada campo ------------------------- */
const DepositoFila = ({ mov, categorias, metas, onGuardado }) => {
    const [form, setForm] = useState(mov);
    const [error, setError] = useState(null);
    const [guardando, setGuardando] = useState(false);
    useEffect(() => { setForm(mov); }, [mov]);

    const cat = categorias.find((c) => c.id === Number(form.presupuesto_item_id));

    const guardar = async (sig = form) => {
        const cambio = ['fecha', 'monto', 'presupuesto_item_id', 'meta_id'].some((k) => String(sig[k] ?? '') !== String(mov[k] ?? ''));
        if (!cambio) return;
        setGuardando(true);
        try {
            await ahorroService.update(mov.id, {
                fecha: sig.fecha,
                monto: parseFloat(sig.monto),
                presupuesto_item_id: Number(sig.presupuesto_item_id),
                meta_id: sig.meta_id ? Number(sig.meta_id) : null,
            });
            onGuardado();
        } catch (e) {
            setError(errorDe(e));
            setForm(mov);
        } finally {
            setGuardando(false);
        }
    };

    const cambiarYGuardar = (campo) => (e) => {
        const sig = { ...form, [campo]: e.target.value };
        setForm(sig); setError(null); guardar(sig);
    };
    const cambiar = (campo) => (e) => { setForm({ ...form, [campo]: e.target.value }); setError(null); };

    return (
        <>
            <tr className={`hover:bg-brand-soft/20 transition-colors ${guardando ? 'opacity-60' : ''}`}
                title={mov.bloqueado ? 'El mes de este ahorro está cerrado' : undefined}>
                <td className="px-3 py-2">
                    <input type="date" value={form.fecha} onChange={cambiar('fecha')} onBlur={() => guardar()} disabled={mov.bloqueado} className={inputCls} aria-label="Fecha" />
                </td>
                <td className="px-3 py-2">
                    <PlanSelect categorias={categorias} value={form.presupuesto_item_id}
                        actualId={mov.presupuesto_item_id} montoActual={mov.monto} disabled={mov.bloqueado}
                        onChange={cambiarYGuardar('presupuesto_item_id')} />
                    {cat && <p className="mt-1 text-[11px] text-brand-subtle tabular-nums">Planificado: {fmtMoney(cat.presupuestado)}</p>}
                </td>
                <td className="px-3 py-2">
                    <input type="number" step="0.01" min="0.01" value={form.monto} onChange={cambiar('monto')} onBlur={() => guardar()}
                        disabled={mov.bloqueado} className={`${inputCls} text-right tabular-nums font-semibold`} aria-label="Ahorrado" />
                </td>
                <td className="px-3 py-2">
                    <MetaSelect metas={metas} value={form.meta_id} onChange={cambiarYGuardar('meta_id')} disabled={mov.bloqueado} />
                </td>
                <td className="px-3 py-2 text-center">
                    {!mov.bloqueado && <BorrarBtn mov={mov} onGuardado={onGuardado} onError={setError} />}
                </td>
            </tr>
            {error && <tr><td colSpan={5} className="px-3 pb-2 text-xs text-red-500">{error}</td></tr>}
        </>
    );
};

/* Depósito del sobrante de un mes cerrado: solo lectura ------------------------ */
const CierreFila = ({ mov }) => (
    <tr className="bg-brand-soft/10">
        <td className="px-3 py-2 text-brand-muted tabular-nums">{mov.fecha}</td>
        <td className="px-3 py-2">
            <span title="Se gestiona reabriendo ese mes en Presupuestos"
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-primary">
                Sobrante de {fmtMesLargo(mov.cierre_mes)}
            </span>
        </td>
        <td className="px-3 py-2 text-right font-semibold tabular-nums text-brand-text">{fmtMoney(mov.monto)}</td>
        <td className="px-3 py-2 text-brand-muted">{mov.meta ?? 'Ahorro general'}</td>
        <td className="px-3 py-2"></td>
    </tr>
);

/* Retiro: solo lectura (se elimina y se vuelve a registrar) -------------------- */
const RetiroFila = ({ mov, onGuardado }) => {
    const [error, setError] = useState(null);
    return (
        <>
            <tr className="bg-brand-soft/10">
                <td className="px-3 py-2 text-brand-muted tabular-nums">{mov.fecha}</td>
                <td className="px-3 py-2">
                    <span title="Este retiro se registró en Ingresos como saldo para presupuestar"
                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted">
                        <ArrowUpRight size={11} /> Retiro → Ingresos
                    </span>
                </td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums text-red-500 dark:text-red-400">−{fmtMoney(mov.monto)}</td>
                <td className="px-3 py-2 text-brand-muted">{mov.meta ?? 'Ahorro general'}</td>
                <td className="px-3 py-2 text-center">
                    <BorrarBtn mov={mov} onGuardado={onGuardado} onError={setError} />
                </td>
            </tr>
            {error && <tr><td colSpan={5} className="px-3 pb-2 text-xs text-red-500">{error}</td></tr>}
        </>
    );
};

const BorrarBtn = ({ mov, onGuardado, onError }) => {
    const eliminar = async () => {
        const txt = mov.tipo === 'retiro'
            ? '¿Eliminar este retiro? También se quitará su registro en Ingresos.'
            : '¿Eliminar este ahorro?';
        if (!window.confirm(txt)) return;
        try {
            await ahorroService.delete(mov.id);
            onGuardado();
        } catch (e) {
            onError(errorDe(e));
        }
    };
    return (
        <button onClick={eliminar} title="Eliminar"
            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition">
            <Trash2 size={15} />
        </button>
    );
};

/* Nuevo depósito ---------------------------------------------------------------- */
const NuevoDeposito = ({ categorias, metas, fechaPorDefecto, onGuardado }) => {
    const vacio = { fecha: fechaPorDefecto, presupuesto_item_id: '', monto: '', meta_id: '' };
    const [form, setForm] = useState(vacio);
    const [error, setError] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const conSaldo = categorias.filter((c) => c.saldo > 0);
    const bloqueado = conSaldo.length === 0;
    const cat = categorias.find((c) => c.id === Number(form.presupuesto_item_id));

    // Sugerir el plan del mes de la fecha elegida
    useEffect(() => {
        if (form.presupuesto_item_id) return;
        const delMes = conSaldo.find((c) => c.mes === form.fecha?.slice(0, 7));
        if (delMes) setForm((f) => ({ ...f, presupuesto_item_id: String(delMes.id) }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.fecha, categorias]);

    const cambiar = (campo) => (e) => { setForm({ ...form, [campo]: e.target.value }); setError(null); };

    const agregar = async () => {
        const monto = parseFloat(form.monto);
        if (!cat) return setError('Elige de qué plan sale el ahorro.');
        if (!(monto > 0)) return setError('Ingresa el valor ahorrado.');
        if (monto > cat.saldo + 0.001) return setError(`El valor supera lo disponible en ese plan (${fmtMoney(cat.saldo)}).`);
        setGuardando(true);
        try {
            await ahorroService.create({ ...form, monto, presupuesto_item_id: cat.id, meta_id: form.meta_id ? Number(form.meta_id) : null });
            setForm({ ...vacio, fecha: form.fecha, meta_id: form.meta_id });
            onGuardado();
        } catch (e) {
            setError(errorDe(e));
        } finally {
            setGuardando(false);
        }
    };
    const alEnter = (e) => e.key === 'Enter' && agregar();

    return (
        <>
            <tr className="bg-brand-soft/10 border-t-2 border-dashed border-brand-soft">
                <td className="px-3 py-2">
                    <input type="date" value={form.fecha} onChange={cambiar('fecha')} disabled={bloqueado} className={inputCls} />
                </td>
                <td className="px-3 py-2">
                    <PlanSelect categorias={categorias} value={form.presupuesto_item_id} onChange={cambiar('presupuesto_item_id')} disabled={bloqueado} />
                    {cat && <p className="mt-1 text-[11px] text-brand-subtle tabular-nums">Planificado: {fmtMoney(cat.presupuestado)}</p>}
                </td>
                <td className="px-3 py-2">
                    <input type="number" step="0.01" min="0.01" max={cat?.saldo} value={form.monto} onChange={cambiar('monto')}
                        onKeyDown={alEnter} disabled={bloqueado} placeholder="0.00" className={`${inputCls} text-right tabular-nums`} />
                </td>
                <td className="px-3 py-2">
                    <MetaSelect metas={metas} value={form.meta_id} onChange={cambiar('meta_id')} disabled={bloqueado} />
                </td>
                <td className="px-3 py-2 text-center">
                    <button onClick={agregar} disabled={bloqueado || guardando} title="Registrar ahorro"
                        className="p-1.5 rounded-lg bg-brand-primary text-white hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        <Plus size={15} />
                    </button>
                </td>
            </tr>
            {(error || bloqueado) && (
                <tr>
                    <td colSpan={5} className={`px-3 pb-3 text-xs ${error ? 'text-red-500' : 'text-brand-muted'}`}>
                        {error ?? 'No hay saldo planificado en ninguna categoría Ahorros. Asígnale un monto en Presupuestos para poder ahorrar.'}
                    </td>
                </tr>
            )}
        </>
    );
};

export const AhorrosTabla = ({ movimientos, categorias, metas, fechaPorDefecto, onGuardado }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm">
            <thead className="bg-brand-soft/40 text-brand-muted uppercase text-xs tracking-wider">
                <tr>
                    <th className="px-3 py-3 text-left w-40">Fecha</th>
                    <th className="px-3 py-3 text-left">Ahorro planificado</th>
                    <th className="px-3 py-3 text-right w-36">Ahorrado</th>
                    <th className="px-3 py-3 text-left w-48">Meta</th>
                    <th className="px-3 py-3 w-12"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-brand-soft">
                {movimientos.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-6 text-center text-brand-subtle">Aún no registras ahorros.</td></tr>
                )}
                {movimientos.map((m) => m.tipo === 'retiro'
                    ? <RetiroFila key={m.id} mov={m} onGuardado={onGuardado} />
                    : m.cierre_mes
                        ? <CierreFila key={m.id} mov={m} />
                        : <DepositoFila key={m.id} mov={m} categorias={categorias} metas={metas} onGuardado={onGuardado} />
                )}
                <NuevoDeposito categorias={categorias} metas={metas} fechaPorDefecto={fechaPorDefecto} onGuardado={onGuardado} />
            </tbody>
        </table>
    </div>
);
