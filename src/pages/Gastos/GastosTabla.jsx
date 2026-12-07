// src/pages/Gastos/GastosTabla.jsx
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { gastoService } from '../../services/gastoService';

const fmt = (n) => parseFloat(n || 0).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const inputCls = `w-full px-2 py-1.5 text-sm rounded-lg border border-brand-soft bg-brand-bg text-brand-text
    focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:opacity-40 disabled:cursor-not-allowed`;

const errorDe = (e) =>
    e.response?.data?.message || Object.values(e.response?.data?.errors || {})[0]?.[0] || 'No se pudo guardar.';

/**
 * Lista de categorías agrupadas por presupuesto.
 * Una categoría sin saldo queda deshabilitada, salvo la que ya usa este gasto.
 */
const CategoriaSelect = ({ categorias, value, onChange, onBlur, actualId, montoActual = 0, disabled }) => {
    const grupos = categorias.reduce((acc, c) => {
        (acc[c.presupuesto] ||= []).push(c);
        return acc;
    }, {});

    return (
        <select value={value} onChange={onChange} onBlur={onBlur} disabled={disabled} className={inputCls}>
            <option value="">Elige una categoría…</option>
            {Object.entries(grupos).map(([presupuesto, cats]) => (
                <optgroup key={presupuesto} label={presupuesto}>
                    {cats.map((c) => {
                        // Para el gasto que ya está en esta categoría, su propio monto cuenta como disponible
                        const saldo = c.saldo + (c.id === actualId ? montoActual : 0);
                        const agotada = saldo <= 0;
                        return (
                            <option key={c.id} value={c.id} disabled={agotada || (c.deuda && !c.deuda.proxima_cuota && c.id !== actualId)}>
                                {c.deuda ? '💳 ' : ''}{c.nombre} — {agotada ? 'sin saldo' : c.deuda && !c.deuda.proxima_cuota && c.id !== actualId ? (c.deuda.pagada ? 'deuda pagada' : 'sin cuotas libres') : `$${fmt(saldo)}`}
                            </option>
                        );
                    })}
                </optgroup>
            ))}
        </select>
    );
};

/* Fila de un gasto existente: se guarda al salir de cada campo ------------------ */
const GastoFila = ({ gasto, categorias, onGuardado }) => {
    const [form, setForm] = useState(gasto);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    // Si el servidor devuelve otra versión (tras recargar), sincronizamos
    useEffect(() => { setForm(gasto); }, [gasto]);

    const cambiar = (campo) => (e) => { setForm({ ...form, [campo]: e.target.value }); setError(null); };

    const guardar = async (siguiente = form) => {
        const cambio = ['descripcion', 'monto', 'fecha', 'presupuesto_item_id']
            .some((k) => String(siguiente[k]) !== String(gasto[k]));
        if (!cambio) return;

        setGuardando(true);
        try {
            await gastoService.update(gasto.id, {
                descripcion: siguiente.descripcion,
                monto: parseFloat(siguiente.monto),
                fecha: siguiente.fecha,
                presupuesto_item_id: Number(siguiente.presupuesto_item_id),
            });
            onGuardado();
        } catch (e) {
            setError(errorDe(e));
            setForm(gasto); // revertir al valor guardado
        } finally {
            setGuardando(false);
        }
    };

    const eliminar = async () => {
        if (!window.confirm(`¿Eliminar el gasto «${gasto.descripcion}»?`)) return;
        try {
            await gastoService.delete(gasto.id);
            onGuardado();
        } catch (e) {
            setError(errorDe(e));
        }
    };

    return (
        <>
            <tr className={`transition-colors hover:bg-brand-soft/20 ${guardando ? 'opacity-60' : ''}`}>
                <td className="px-3 py-2">
                    <input value={form.descripcion} onChange={cambiar('descripcion')} onBlur={() => guardar()}
                        className={inputCls} aria-label="Detalle" />
                </td>
                <td className="px-3 py-2">
                    <input type="number" step="0.01" min="0.01" value={form.monto} onChange={cambiar('monto')}
                        onBlur={() => guardar()} className={`${inputCls} text-right tabular-nums`} aria-label="Valor" />
                </td>
                <td className="px-3 py-2">
                    {gasto.numero_cuota && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-primary mb-1">Pago de la cuota {gasto.numero_cuota}</p>
                    )}
                    <CategoriaSelect categorias={categorias} value={form.presupuesto_item_id}
                        actualId={gasto.presupuesto_item_id} montoActual={parseFloat(gasto.monto)}
                        // Cambiar categoría guarda de inmediato
                        onChange={(e) => {
                            const sig = { ...form, presupuesto_item_id: e.target.value };
                            setForm(sig); setError(null); guardar(sig);
                        }} />
                </td>
                <td className="px-3 py-2">
                    <input type="date" value={form.fecha} onChange={cambiar('fecha')} onBlur={() => guardar()}
                        className={inputCls} aria-label="Fecha" />
                </td>
                <td className="px-3 py-2 text-center">
                    <button onClick={eliminar} title="Eliminar gasto"
                        className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition">
                        <Trash2 size={15} />
                    </button>
                </td>
            </tr>
            {error && (
                <tr><td colSpan={5} className="px-3 pb-2 text-xs text-red-500">{error}</td></tr>
            )}
        </>
    );
};

/* Fila para registrar un gasto nuevo -------------------------------------------- */
const NuevoGasto = ({ categorias, fechaPorDefecto, onGuardado }) => {
    const vacio = { descripcion: '', monto: '', presupuesto_item_id: '', fecha: fechaPorDefecto };
    const [form, setForm] = useState(vacio);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => { setForm((f) => ({ ...f, fecha: fechaPorDefecto })); }, [fechaPorDefecto]);

    const conSaldo = categorias.filter((c) => c.saldo > 0);
    const sinCategorias = conSaldo.length === 0;
    const elegida = categorias.find((c) => c.id === Number(form.presupuesto_item_id));

    const cambiar = (campo) => (e) => { setForm({ ...form, [campo]: e.target.value }); setError(null); };

    const agregar = async () => {
        if (!form.descripcion.trim()) return setError('Describe el gasto.');
        const monto = parseFloat(form.monto);
        if (!(monto > 0)) return setError('Ingresa un valor mayor a 0.');
        if (!elegida) return setError('Elige una categoría.');
        if (monto > elegida.saldo + 0.001) return setError(`El valor supera el saldo de «${elegida.nombre}» ($${fmt(elegida.saldo)}).`);

        setGuardando(true);
        try {
            await gastoService.create({ ...form, monto, presupuesto_item_id: elegida.id });
            setForm({ ...vacio, fecha: form.fecha });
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
                    <input value={form.descripcion} onChange={cambiar('descripcion')} onKeyDown={alEnter}
                        disabled={sinCategorias} placeholder="+ Detalle del gasto…" className={inputCls} />
                </td>
                <td className="px-3 py-2">
                    <input type="number" step="0.01" min="0.01" max={elegida?.saldo}
                        value={form.monto} onChange={cambiar('monto')} onKeyDown={alEnter}
                        disabled={sinCategorias} placeholder="0.00" className={`${inputCls} text-right tabular-nums`} />
                </td>
                <td className="px-3 py-2">
                    <CategoriaSelect categorias={categorias} value={form.presupuesto_item_id}
                        onChange={(e) => {
                            const cat = categorias.find((c) => c.id === Number(e.target.value));
                            // Pago de deuda: proponer la descripción y el valor de la próxima cuota
                            setForm({
                                ...form,
                                presupuesto_item_id: e.target.value,
                                ...(cat?.deuda?.proxima_cuota ? {
                                    monto: form.monto || String(Math.min(cat.deuda.cuota_sugerida, cat.saldo)),
                                    descripcion: form.descripcion || `Cuota ${cat.deuda.proxima_cuota} · ${cat.deuda.nombre}`,
                                } : {}),
                            });
                            setError(null);
                        }} disabled={sinCategorias} />
                    {elegida?.deuda?.proxima_cuota && (
                        <p className="text-[11px] text-brand-subtle mt-1">
                            Paga la cuota {elegida.deuda.proxima_cuota} de {elegida.deuda.meses} · sugerido ${fmt(elegida.deuda.cuota_sugerida)}.
                            Se registrará en Deudas.
                        </p>
                    )}
                </td>
                <td className="px-3 py-2">
                    <input type="date" value={form.fecha} onChange={cambiar('fecha')} onKeyDown={alEnter}
                        disabled={sinCategorias} className={inputCls} />
                </td>
                <td className="px-3 py-2 text-center">
                    <button onClick={agregar} disabled={sinCategorias || guardando} title="Agregar gasto"
                        className="p-1.5 rounded-lg bg-brand-primary text-white hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        <Plus size={15} />
                    </button>
                </td>
            </tr>
            {(error || sinCategorias) && (
                <tr>
                    <td colSpan={5} className={`px-3 pb-3 text-xs ${error ? 'text-red-500' : 'text-brand-muted'}`}>
                        {error ?? 'Todas las categorías de este mes ya no tienen saldo. No se pueden registrar más gastos.'}
                    </td>
                </tr>
            )}
        </>
    );
};

export const GastosTabla = ({ gastos, categorias, fechaPorDefecto, onGuardado }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm">
            <thead className="bg-brand-soft/40 text-brand-muted uppercase text-xs tracking-wider">
                <tr>
                    <th className="px-3 py-3 text-left">Detalle</th>
                    <th className="px-3 py-3 text-right w-32">Valor</th>
                    <th className="px-3 py-3 text-left w-64">Categoría</th>
                    <th className="px-3 py-3 text-left w-40">Fecha</th>
                    <th className="px-3 py-3 w-12"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-brand-soft">
                {gastos.length === 0 && (
                    <tr>
                        <td colSpan={5} className="px-3 py-6 text-center text-brand-subtle">
                            Aún no hay gastos este mes.
                        </td>
                    </tr>
                )}
                {gastos.map((g) => (
                    <GastoFila key={g.id} gasto={g} categorias={categorias} onGuardado={onGuardado} />
                ))}
                <NuevoGasto categorias={categorias} fechaPorDefecto={fechaPorDefecto} onGuardado={onGuardado} />
            </tbody>
        </table>
    </div>
);
