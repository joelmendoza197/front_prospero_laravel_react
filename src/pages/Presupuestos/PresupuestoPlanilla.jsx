// src/pages/Presupuestos/PresupuestoPlanilla.jsx
import { useState, useEffect } from 'react';
import { presupuestoService } from '../../services/presupuestoService';
import { Plus, Trash2, Check, PiggyBank, Lock, CreditCard } from 'lucide-react';

export const PresupuestoPlanilla = ({ presupuesto, totalIngresos, onActualizado, onSaldoChange, deudas = [] }) => {
    const [items, setItems] = useState(presupuesto.items || []);
    const [nuevoNombre, setNuevoNombre] = useState('');
    const [nuevoTipo, setNuevoTipo] = useState('normal');   // normal | ahorro | deuda
    const [nuevaDeuda, setNuevaDeuda] = useState('');
    const [errorNuevo, setErrorNuevo] = useState(null);
    const [guardando, setGuardando] = useState(null); // id del item guardando
    const sobrante = parseFloat(presupuesto.monto_asignado || 0) -
    items.reduce((s, i) => s + parseFloat(i.monto_presupuestado || 0), 0);
    const sobrantePct = parseFloat(presupuesto.monto_asignado) > 0
        ? (sobrante / parseFloat(presupuesto.monto_asignado)) * 100
        : 0;
    const total = parseFloat(presupuesto.monto_asignado) || 0;
    const fmt = (n) => parseFloat(n || 0).toLocaleString('es-EC', { minimumFractionDigits: 2 });
    // Saldo = presupuestado - gastado. Se calcula en vivo para reflejar ediciones del monto.
    // "gastado" lo envía el backend (0 hasta que exista el módulo de gastos).
    const saldoItem = (item) => parseFloat(item.monto_presupuestado || 0) - parseFloat(item.gastado || 0);

    // Actualización local optimista
    const actualizarLocal = (id, campo, valor) => {
        setItems(prev => prev.map(item => {
            if (item.id !== id) return item;
            const updated = { ...item, [campo]: valor };
            // Si se edita %, calcular monto
            if (campo === 'porcentaje' && total > 0) {
                updated.monto_presupuestado = ((parseFloat(valor) || 0) / 100) * total;
                updated._editadoPor = 'porcentaje';
            }
            // Si se edita monto, calcular %
            if (campo === 'monto_presupuestado' && total > 0) {
                updated.porcentaje = ((parseFloat(valor) || 0) / total) * 100;
                updated._editadoPor = 'monto';
            }
            return updated;
        }));
    };

    const guardarItem = async (item) => {
        setGuardando(item.id);
        try {
            await presupuestoService.updateItem(presupuesto.id, item.id, {
                nombre:               item.nombre,
                porcentaje:           item.porcentaje,
                monto_presupuestado:  item.monto_presupuestado,
                completado:           item.completado,
                orden:                item.orden,
            });
            // ✅ NO llama onActualizado() — solo actualiza el estado local
        } catch (e) {
            console.error('Error al guardar:', e);
            // Ej.: el monto quedó por debajo de lo ya gastado en la categoría
            window.alert(e.response?.data?.message || 'No se pudo guardar el cambio.');
            onActualizado(); // recarga para revertir el valor
        } finally {
            setGuardando(null);
        }
    };

    const toggleCompletado = async (item) => {
        const updated = { ...item, completado: !item.completado };
        // Actualiza local inmediatamente
        setItems(prev => prev.map(i => i.id === item.id ? updated : i));
        // Guarda en background sin recargar
        setGuardando(item.id);
        try {
            await presupuestoService.updateItem(presupuesto.id, item.id, {
                nombre:               updated.nombre,
                porcentaje:           updated.porcentaje,
                monto_presupuestado:  updated.monto_presupuestado,
                completado:           updated.completado,
                orden:                updated.orden,
            });
        } catch (e) {
            // Revertir si falla
            setItems(prev => prev.map(i => i.id === item.id ? item : i));
        } finally {
            setGuardando(null);
        }
    };

    const deudaElegida = deudas.find(d => d.id === Number(nuevaDeuda));

    const agregarItem = async () => {
        setErrorNuevo(null);
        if (nuevoTipo === 'deuda' && !deudaElegida) return setErrorNuevo('Elige la deuda que se pagará con esta categoría.');
        // Nombre por defecto según el tipo
        const nombre = nuevoNombre.trim()
            || (nuevoTipo === 'deuda' ? `Pago: ${deudaElegida.nombre}` : nuevoTipo === 'ahorro' ? 'Ahorro adicional' : '');
        if (!nombre) return;
        try {
            const { data: nuevoItem } = await presupuestoService.createItem(presupuesto.id, {
                nombre,
                porcentaje:          0,
                monto_presupuestado: 0,
                completado:          false,
                tipo:                nuevoTipo,
                deuda_id:            nuevoTipo === 'deuda' ? deudaElegida.id : null,
            });
            setItems(prev => [...prev, nuevoItem]);
            setNuevoNombre(''); setNuevoTipo('normal'); setNuevaDeuda('');
        } catch (e) {
            setErrorNuevo(e.response?.data?.message || 'No se pudo crear la categoría.');
        }
    };

    const eliminarItem = async (itemId) => {
        setItems(prev => prev.filter(i => i.id !== itemId));
        try {
            await presupuestoService.deleteItem(presupuesto.id, itemId);
            //onActualizado(); // Sincroniza con padre
        } catch (e) {
            // Ej.: la categoría tiene gastos registrados
            window.alert(e.response?.data?.message || 'No se pudo eliminar la categoría.');
            onActualizado(); // revertir
        }
    };

    const totalPresupuestado = items.reduce((s, i) => s + parseFloat(i.monto_presupuestado || 0), 0);
    
    
    // Saldo total del plan = saldo de cada categoría + sobrante sin asignar
    const totalSaldo = items.reduce((s, i) => s + saldoItem(i), 0) + sobrante;

    useEffect(() => {
        onSaldoChange?.(presupuesto.id, totalSaldo);
    }, [totalSaldo]);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-brand-soft/40 text-brand-muted uppercase text-xs tracking-wider">
                    <tr>
                        <th className="px-4 py-3 text-right w-20">%</th>
                        <th className="px-4 py-3 text-right w-32">Presupuestado</th>
                        <th className="px-4 py-3 text-right w-32">Saldo</th>
                        <th className="px-4 py-3 text-left">Categoría</th>
                        <th className="px-4 py-3 text-center w-20">✓</th>
                        <th className="px-4 py-3 w-10"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-brand-soft">
                    {items.map(item => (
                        <tr key={item.id}
                            className={`transition-colors ${item.completado ? 'opacity-60' : 'hover:bg-brand-soft/20'}
                            ${guardando === item.id ? 'opacity-70' : ''}`}>

                            <td className="px-4 py-2 text-right">
                                <input
                                    type="number" step="0.01"
                                    value={parseFloat(item.porcentaje || 0).toFixed(2)}
                                    onChange={e => actualizarLocal(item.id, 'porcentaje', e.target.value)}
                                    onBlur={() => guardarItem(item)}
                                    disabled={item.completado}
                                    className="w-16 text-right px-2 py-1 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text disabled:opacity-40 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                                />
                                <span className="text-brand-subtle ml-1 text-xs">%</span>
                            </td>

                            {/* Monto presupuestado */}
                            <td className="px-4 py-2 text-right">
                                <input
                                    type="number" step="0.01"
                                    value={parseFloat(item.monto_presupuestado || 0).toFixed(2)}
                                    onChange={e => actualizarLocal(item.id, 'monto_presupuestado', e.target.value)}
                                    onBlur={() => guardarItem(item)}
                                    disabled={item.completado}
                                    className="w-24 text-right px-2 py-1 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text disabled:opacity-40 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                                />
                            </td>

                            {/* Saldo (solo lectura): presupuestado - gastado */}
                            <td className="px-4 py-2 text-right">
                                <span
                                    title="Se calcula automáticamente: presupuestado − gastos de esta categoría"
                                    className={`inline-block w-24 text-right px-2 py-1 text-xs font-semibold tabular-nums
                                        ${saldoItem(item) < 0 ? 'text-red-400' : 'text-brand-text'}`}>
                                    {fmt(saldoItem(item))}
                                </span>
                            </td>

                            {/* Nombre */}
                            <td className="px-4 py-2 text-brand-text font-medium">
                                <div className="flex items-center gap-2">
                                    {item.es_ahorro && <PiggyBank size={15} className="text-brand-primary shrink-0" />}
                                    {item.deuda_id && <CreditCard size={15} className="text-brand-primary shrink-0" />}
                                    {item.nombre}
                                    {item.es_ahorro && !item.es_fija && (
                                        <span title="Ahorro adicional: se registra desde el módulo de Ahorros"
                                            className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted">
                                            Ahorro
                                        </span>
                                    )}
                                    {item.deuda_id && (
                                        <span title="Pago de deuda: sus gastos registran cuotas en el módulo de Deudas"
                                            className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted">
                                            Pago de deuda
                                        </span>
                                    )}
                                    {item.es_fija && (
                                        <span title="Categoría fija: se usa desde el módulo de Ahorros. Puedes editar su % y monto."
                                            className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted">
                                            Fija
                                        </span>
                                    )}
                                    {guardando === item.id && (
                                        <span className="text-xs text-brand-subtle animate-pulse">guardando...</span>
                                    )}
                                </div>
                            </td>

                            {/* Checkbox */}
                            <td className="px-4 py-2 text-center">
                                <button onClick={() => toggleCompletado(item)}
                                    className={`w-6 h-6 rounded border-2 flex items-center justify-center mx-auto transition
                                        ${item.completado
                                            ? 'bg-brand-primary border-brand-primary text-white'
                                            : 'border-brand-subtle hover:border-brand-primary'}`}>
                                    {item.completado && <Check size={12}/>}
                                </button>
                            </td>

                            {/* Eliminar */}
                            <td className="px-4 py-2 text-center">
                                {item.es_fija ? (
                                    <span title="La categoría Ahorros no se puede eliminar" className="inline-flex p-1 text-brand-subtle/60">
                                        <Lock size={14}/>
                                    </span>
                                ) : (
                                    <button onClick={() => eliminarItem(item.id)}
                                        className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition">
                                        <Trash2 size={14}/>
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}

                    {/* Fila para agregar nueva categoría */}
                    <tr className="bg-brand-soft/10">
                        <td colSpan={3}></td>
                        <td className="px-4 py-2" colSpan={3}>
                            <div className="flex flex-wrap gap-2">
                                <select value={nuevoTipo} onChange={e => { setNuevoTipo(e.target.value); setErrorNuevo(null); }}
                                    aria-label="Tipo de categoría"
                                    className="px-2 py-1.5 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-primary">
                                    <option value="normal">Gasto</option>
                                    <option value="ahorro">Ahorro adicional</option>
                                    <option value="deuda" disabled={deudas.length === 0}>Pago de deuda{deudas.length === 0 ? ' (sin deudas)' : ''}</option>
                                </select>
                                {nuevoTipo === 'deuda' && (
                                    <select value={nuevaDeuda} onChange={e => { setNuevaDeuda(e.target.value); setErrorNuevo(null); }}
                                        aria-label="Deuda"
                                        className="px-2 py-1.5 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-primary">
                                        <option value="">Elige la deuda…</option>
                                        {deudas.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                                    </select>
                                )}
                                <input value={nuevoNombre} onChange={e => setNuevoNombre(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && agregarItem()}
                                    className="flex-1 min-w-[140px] px-3 py-1.5 text-xs rounded-lg border border-dashed border-brand-soft bg-brand-bg text-brand-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                                    placeholder={nuevoTipo === 'deuda' ? (deudaElegida ? `Pago: ${deudaElegida.nombre}` : 'Nombre (opcional)')
                                        : nuevoTipo === 'ahorro' ? 'Ej: Ahorro vacaciones' : '+ Nueva categoría...'}/>
                                <button onClick={agregarItem} title="Agregar categoría"
                                    className="p-1.5 rounded-lg bg-brand-primary text-white hover:opacity-90 transition">
                                    <Plus size={14}/>
                                </button>
                            </div>
                            {errorNuevo && <p className="text-red-500 text-xs mt-1">{errorNuevo}</p>}
                        </td>
                    </tr>
                    <tr className="bg-brand-primary/10 border-t-2 border-brand-primary/30">
                        <td className="px-4 py-3 text-right">
                            <span className={`text-xs font-bold ${sobrantePct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {sobrantePct.toFixed(2)}%
                            </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                            <span className={`text-sm font-bold ${sobrante >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                ${fmt(sobrante)}
                            </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                            <span className={`inline-block w-24 text-right px-2 py-1 text-xs font-semibold tabular-nums
                                ${sobrante >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {fmt(sobrante)}
                            </span>
                        </td>

                        <td className="px-4 py-3 text-left">
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                                Sobrante
                            </span>
                            {sobrante < 0 && (
                                <span className="ml-2 text-xs text-red-400">⚠ Excede el presupuesto asignado</span>
                            )}
                        </td>
                        <td colSpan={2}></td>
                    </tr>
                </tbody>

                {/* Totales */}
                <tfoot className="bg-brand-soft/40 font-bold text-brand-text text-sm">
                    <tr>
                        <td className="px-4 py-3 text-right text-brand-subtle">
                            {parseFloat(presupuesto.monto_asignado) > 0
                                ? `${((totalPresupuestado / parseFloat(presupuesto.monto_asignado)) * 100).toFixed(1)}%`
                                : '—'}
                        </td>
                        <td className="px-4 py-3 text-right text-blue-400">${fmt(totalPresupuestado)}</td>
                        <td className="px-4 py-3 text-right text-orange-400">${fmt(totalSaldo)}</td>
                        <td className="px-4 py-3 text-left text-brand-subtle">
                            Asignado: <span className="text-brand-text">${fmt(presupuesto.monto_asignado)}</span>
                        </td>
                        <td colSpan={2}></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
};