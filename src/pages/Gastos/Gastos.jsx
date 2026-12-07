// src/pages/Gastos/Gastos.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { gastoService } from '../../services/gastoService';
import { GastosTabla } from './GastosTabla';
import { MESES } from '../../components/dashboard/format';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { Cargando, Skeleton, SkeletonTable } from '../../components/ui/Skeleton';

const fmt = (n) => parseFloat(n || 0).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const hoyISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const Gastos = () => {
    const [mes, setMes] = useState(hoyISO().slice(0, 7));
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const { data: res } = await gastoService.getByMes(mes);
            setData(res);
            setError(null);
        } catch (e) {
            console.error(e);
            setError('No se pudieron cargar los gastos.');
        } finally {
            setLoading(false);
        }
    }, [mes]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const [anio, mesNum] = mes.split('-');
    const nombreMes = `${MESES[parseInt(mesNum, 10) - 1]} ${anio}`;
    // Fecha sugerida para un gasto nuevo: hoy si es el mes que se ve, si no el día 1
    const fechaPorDefecto = hoyISO().startsWith(mes) ? hoyISO() : `${mes}-01`;

    const categorias = data?.categorias ?? [];

    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-text">Gastos</h1>
                <p className="text-brand-muted text-sm">Registra tus gastos; cada uno se descuenta del saldo de su categoría</p>
            </header>

            {/* Navegador de mes: flechas o listas de mes y año */}
            <MonthPicker mes={mes} onChange={setMes} />

            {error && (
                <div className="mb-6 p-4 rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            {/* Resumen */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                    { label: 'Presupuestado del mes', valor: data?.total_presupuestado, color: 'text-blue-500 dark:text-blue-400' },
                    { label: 'Total gastado',         valor: data?.total_gastado,       color: 'text-orange-500 dark:text-orange-400' },
                    { label: 'Saldo disponible',      valor: data?.saldo_disponible,    color: 'text-emerald-600 dark:text-emerald-400' },
                ].map(({ label, valor, color }) => (
                    <div key={label} className="bg-brand-surface border border-brand-soft rounded-2xl p-4 shadow">
                        <p className="text-xs text-brand-subtle uppercase tracking-wider mb-1">{label}</p>
                        {!data ? <Skeleton className="h-7 w-28" /> : <p className={`text-xl font-bold tabular-nums ${color}`}>${fmt(valor)}</p>}
                    </div>
                ))}
            </div>

            {loading && !data ? (
                <Cargando etiqueta="Cargando gastos…" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    <div className="xl:col-span-2 bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                        <div className="px-6 py-4 border-b border-brand-soft"><Skeleton className="h-5 w-40" /></div>
                        <SkeletonTable filas={6} columnas={4} />
                    </div>
                    <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow p-6 flex flex-col gap-5">
                        <Skeleton className="h-5 w-40" />
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div key={i}><Skeleton className="h-4 w-3/4 mb-2" /><Skeleton className="h-1.5 w-full" /></div>
                        ))}
                    </div>
                </Cargando>
            ) : categorias.length === 0 ? (
                // Sin presupuestos en el mes no hay categorías de las que descontar
                <div className="text-center py-16 bg-brand-surface border border-brand-soft rounded-2xl">
                    <p className="text-lg text-brand-text">No hay categorías presupuestadas en {nombreMes}</p>
                    <p className="text-sm text-brand-muted mt-1">
                        Para registrar gastos primero crea un presupuesto con categorías.
                    </p>
                    <Link to="/presupuestos"
                        className="inline-block mt-4 bg-brand-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition text-sm">
                        Ir a Presupuestos
                    </Link>
                </div>
            ) : (
                <div className={`grid grid-cols-1 xl:grid-cols-3 gap-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
                    {/* Tabla editable */}
                    <div className="xl:col-span-2 bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                        <div className="px-6 py-4 border-b border-brand-soft flex justify-between items-center">
                            <p className="font-bold text-brand-text">Registro de gastos</p>
                            <p className="text-xs text-brand-subtle">{data.gastos.length} gasto{data.gastos.length === 1 ? '' : 's'}</p>
                        </div>
                        {data.cerrado && (
                            <p className="px-6 py-3 text-sm bg-brand-soft/40 text-brand-muted border-b border-brand-soft">
                                {nombreMes} está cerrado: sus gastos son de solo lectura. Puedes reabrirlo desde Presupuestos.
                            </p>
                        )}
                        <fieldset disabled={data.cerrado} className="min-w-0 m-0 p-0 border-0">
                            <GastosTabla gastos={data.gastos} categorias={categorias}
                                fechaPorDefecto={fechaPorDefecto} onGuardado={fetchData} />
                        </fieldset>
                    </div>

                    {/* Saldo por categoría */}
                    <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow p-6 self-start">
                        <p className="font-bold text-brand-text mb-4">Saldo por categoría</p>
                        <ul className="flex flex-col gap-4">
                            {categorias.map((c) => {
                                const usado = c.presupuestado > 0 ? Math.min(100, (c.gastado / c.presupuestado) * 100) : 100;
                                const agotada = c.saldo <= 0;
                                return (
                                    <li key={c.id} className={agotada ? 'opacity-60' : ''}>
                                        <div className="flex items-baseline justify-between gap-2 text-sm">
                                            <span className="text-brand-text truncate">
                                                {c.nombre}
                                                <span className="text-xs text-brand-subtle ml-1">· {c.presupuesto}</span>
                                            </span>
                                            {agotada ? (
                                                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted shrink-0">
                                                    Sin saldo
                                                </span>
                                            ) : (
                                                <span className="font-semibold text-brand-text tabular-nums shrink-0">${fmt(c.saldo)}</span>
                                            )}
                                        </div>
                                        <div className="mt-1.5 h-1.5 rounded-full bg-brand-primary/15 overflow-hidden">
                                            <div className={`h-full rounded-full transition-all ${agotada ? 'bg-brand-subtle' : 'bg-brand-primary'}`}
                                                style={{ width: `${usado}%` }} />
                                        </div>
                                        <p className="mt-1 text-[11px] text-brand-subtle tabular-nums">
                                            ${fmt(c.gastado)} de ${fmt(c.presupuestado)}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Gastos;
