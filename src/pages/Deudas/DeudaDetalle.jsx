// src/pages/Deudas/DeudaDetalle.jsx
import { useState } from 'react';
import { calcularTabla } from '../../hooks/useAmortizacion';
import { deudaService } from '../../services/deudaService';
import { Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DeudaDetalle = ({ deuda, onPagoActualizado }) => {
    const tabla = calcularTabla(deuda);
    const pagosMap = {};
    (deuda.pagos || []).forEach(p => { pagosMap[p.numero_cuota] = p; });

    const [editando, setEditando] = useState(null); // numero_cuota en edición
    const [formPago, setFormPago] = useState({ monto_pagado: '', fecha_pago: '' });

    // Totales calculados en el servidor: el pendiente incluye los intereses de la tabla
    const totalPagado = parseFloat(deuda.pagado ?? 0);
    const totalPendiente = parseFloat(deuda.pendiente ?? 0);
    const pagada = !!deuda.pagada;
    const [errorPago, setErrorPago] = useState(null);

    const iniciarPago = (cuota) => {
        setEditando(cuota.numero);
        const pagoExistente = pagosMap[cuota.numero];
        setFormPago({
            monto_pagado: pagoExistente?.monto_pagado ?? Math.min(cuota.cuota, totalPendiente).toFixed(2),
            fecha_pago: pagoExistente?.fecha_pago ?? cuota.fecha,
        });
    };

    const guardarPago = async (numeroCuota) => {
        try {
            await deudaService.registrarPago(deuda.id, {
                numero_cuota: numeroCuota,
                ...formPago,
            });
            setErrorPago(null);
            setEditando(null);
            onPagoActualizado();
        } catch (e) {
            // Ej.: el pago supera lo pendiente o la deuda ya está pagada
            setErrorPago(e.response?.data?.message || 'No se pudo registrar el pago.');
        }
    };

    const eliminarPago = async (numeroCuota) => {
        await deudaService.eliminarPago(deuda.id, numeroCuota);
        onPagoActualizado();
    };

    const fmt = (n) => parseFloat(n).toLocaleString('es-EC', { minimumFractionDigits: 2 });

    return (
        <div className="border-t border-brand-soft">
            {/* Resumen de la deuda */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-6 py-4 bg-brand-soft/30 text-sm">
                <div>
                    <p className="text-brand-subtle text-xs uppercase tracking-wider">Capital</p>
                    <p className="font-bold text-brand-text">${fmt(deuda.valor_total)}</p>
                </div>
                <div>
                    <p className="text-brand-subtle text-xs uppercase tracking-wider">Total a pagar</p>
                    <p className="font-bold text-brand-text">${fmt(deuda.total_a_pagar)}</p>
                    {deuda.total_a_pagar > deuda.valor_total + 0.01 && (
                        <p className="text-[10px] text-brand-subtle">incluye ${fmt(deuda.total_a_pagar - deuda.valor_total)} de intereses</p>
                    )}
                </div>
                <div>
                    <p className="text-brand-subtle text-xs uppercase tracking-wider">Total pagado</p>
                    <p className="font-bold text-green-500">${fmt(totalPagado)}</p>
                </div>
                <div>
                    <p className="text-brand-subtle text-xs uppercase tracking-wider">Pendiente</p>
                    {pagada ? (
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">✓ Pagada</p>
                    ) : (
                        <p className="font-bold text-red-400">${fmt(totalPendiente)}</p>
                    )}
                </div>
            </div>
            {pagada && (
                <p role="status" className="px-6 py-2 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 border-b border-brand-soft">
                    Esta deuda ya está pagada por completo: no se pueden registrar más pagos.
                </p>
            )}
            {errorPago && (
                <p role="alert" className="px-6 py-2 text-xs text-red-500 border-b border-brand-soft">{errorPago}</p>
            )}

            {/* Tabla */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-brand-soft/50 text-brand-muted uppercase text-xs tracking-wider">
                        <tr>
                            <th className="px-4 py-3 text-center">N°</th>
                            <th className="px-4 py-3 text-right">Cuota</th>
                            <th className="px-4 py-3 text-right">Capital</th>
                            <th className="px-4 py-3 text-right">Interés</th>
                            <th className="px-4 py-3 text-right">Saldo</th>
                            <th className="px-4 py-3 text-center">Fecha esperada</th>
                            <th className="px-4 py-3 text-center">Estado / Pago</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-soft">
                        {tabla.map(cuota => {
                            const pago = pagosMap[cuota.numero];
                            const pagada = !!pago;

                            return (
                                <tr key={cuota.numero}
                                    className={`transition-colors ${pagada ? 'bg-green-50/5' : 'hover:bg-brand-soft/30'}`}>
                                    <td className="px-4 py-3 text-center text-brand-subtle">{cuota.numero}</td>
                                    <td className="px-4 py-3 text-right font-semibold text-brand-text">${fmt(cuota.cuota)}</td>
                                    <td className="px-4 py-3 text-right text-brand-subtle">${fmt(cuota.capital)}</td>
                                    <td className="px-4 py-3 text-right text-brand-subtle">${fmt(cuota.interes)}</td>
                                    <td className="px-4 py-3 text-right text-brand-subtle">${fmt(cuota.saldo)}</td>
                                    <td className="px-4 py-3 text-center text-brand-subtle">{cuota.fecha}</td>
                                    <td className="px-4 py-3 text-center">
                                        {editando === cuota.numero ? (
                                            <div className="flex items-center gap-2 justify-center">
                                                <input type="number"
                                                    value={formPago.monto_pagado}
                                                    onChange={e => setFormPago({...formPago, monto_pagado: e.target.value})}
                                                    className="w-24 px-2 py-1 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text"/>
                                                <input type="date"
                                                    value={formPago.fecha_pago}
                                                    onChange={e => setFormPago({...formPago, fecha_pago: e.target.value})}
                                                    className="w-32 px-2 py-1 text-xs rounded-lg border border-brand-soft bg-brand-bg text-brand-text"/>
                                                <button onClick={() => guardarPago(cuota.numero)}
                                                    className="p-1.5 rounded-lg bg-green-500 text-white hover:bg-green-600 transition">
                                                    <Check size={14}/>
                                                </button>
                                                <button onClick={() => setEditando(null)}
                                                    className="p-1.5 rounded-lg bg-brand-border text-brand-muted hover:opacity-80 transition">
                                                    <X size={14}/>
                                                </button>
                                            </div>
                                        ) : pagada ? (
                                            <div className="flex items-center gap-2 justify-center">
                                                <span className="text-xs text-green-500 font-medium">
                                                    ✓ ${fmt(pago.monto_pagado)} · {pago.fecha_pago}
                                                </span>
                                                {pago.gasto_id ? (
                                                    // Pagado desde Gastos: se edita allí para no desincronizar ambos módulos
                                                    <Link to="/gastos" title="Este pago se registró como gasto"
                                                        className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-primary hover:underline">
                                                        desde Gastos
                                                    </Link>
                                                ) : (<>
                                                <button onClick={() => iniciarPago(cuota)}
                                                    className="text-xs text-brand-subtle hover:text-brand-primary underline">
                                                    editar
                                                </button>
                                                <button onClick={() => eliminarPago(cuota.numero)}
                                                    className="text-xs text-brand-subtle hover:text-red-500 underline">
                                                    quitar
                                                </button>
                                                </>)}
                                            </div>
                                        ) : pagada ? (
                                            // Deuda saldada: las cuotas restantes ya no se pagan
                                            <span className="text-xs text-brand-subtle">—</span>
                                        ) : (
                                            <button onClick={() => iniciarPago(cuota)}
                                                className="text-xs px-3 py-1 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white transition">
                                                Registrar pago
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};