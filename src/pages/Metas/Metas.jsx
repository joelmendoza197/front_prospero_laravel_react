// src/pages/Metas/Metas.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Target, CheckCircle2 } from 'lucide-react';
import {
    ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend,
} from 'recharts';
import { metaService } from '../../services/metaService';
import { MetaModal } from './MetaModal';
import { proyectar, mesesNecesarios, mesActual } from './prediccion';
import { useChartTheme } from '../../hooks/useChartTheme';
import { ChartCard, ChartTooltip, EmptyChart } from '../../components/dashboard/ChartCard';
import { fmtMoney, fmtCompact, fmtMesCorto, fmtMesLargo } from '../../components/dashboard/format';
import { Cargando, Skeleton, SkeletonStat, SkeletonChart } from '../../components/ui/Skeleton';

const Leyenda = ({ payload }) => (
    <ul className="flex flex-wrap gap-4 justify-center text-xs text-brand-muted mt-2">
        {payload.map((p) => (
            <li key={p.value} className="flex items-center gap-1.5">
                <svg width="16" height="4"><line x1="0" y1="2" x2="16" y2="2" stroke={p.color} strokeWidth="2"
                    strokeDasharray={p.payload?.strokeDasharray} /></svg>
                {p.value}
            </li>
        ))}
    </ul>
);

const DetalleMeta = ({ meta }) => {
    const t = useChartTheme();
    const colorPlan = t.series[1];
    const colorReal = t.series[2];
    const hoy = mesActual();

    const necesarios = mesesNecesarios(meta.monto_objetivo, meta.aporte_mensual);
    // Gráfica de predicción: entre 1 y 2 años
    const horizonte = Math.min(24, Math.max(12, necesarios ?? 12));

    const tabla = useMemo(() => proyectar({
        objetivo: meta.monto_objetivo, aporte: meta.aporte_mensual, fechaInicio: meta.fecha_inicio,
    }), [meta]);

    const realPorMes = useMemo(() => Object.fromEntries(meta.serie_real.map((r) => [r.mes, r.acumulado])), [meta]);

    const prediccion = useMemo(() => proyectar({
        objetivo: meta.monto_objetivo, aporte: meta.aporte_mensual, fechaInicio: meta.fecha_inicio, minMeses: horizonte,
    }).slice(0, horizonte).map((r) => ({ ...r, real: r.mes <= hoy ? realPorMes[r.mes] ?? null : null })),
    [meta, horizonte, hoy, realPorMes]);

    // Comparativa: solo los meses que ya pasaron (desde el inicio hasta hoy)
    const comparativa = prediccion.filter((r) => r.mes <= hoy);
    const planHoy = comparativa.at(-1)?.acumulado ?? 0;
    const diferencia = meta.ahorrado - planHoy;
    const fin = tabla.at(-1);

    const ejes = (
        <>
            <CartesianGrid vertical={false} stroke={t.border} />
            <XAxis dataKey="mes" tickFormatter={fmtMesCorto} tickLine={false} axisLine={{ stroke: t.border }} tick={{ fill: t.muted, fontSize: 12 }} />
            <YAxis tickFormatter={fmtCompact} tickLine={false} axisLine={false} width={56} tick={{ fill: t.muted, fontSize: 12 }} />
            <Tooltip cursor={{ stroke: t.subtle, strokeWidth: 1 }} content={<ChartTooltip labelFormatter={fmtMesLargo} />} />
            <Legend content={<Leyenda />} />
        </>
    );
    const lineaPlan = <Line type="linear" dataKey="acumulado" name="Predicción" stroke={colorPlan} strokeWidth={2} strokeDasharray="6 4" dot={false} />;
    const lineaReal = <Line type="linear" dataKey="real" name="Ahorrado real" stroke={colorReal} strokeWidth={2} connectNulls={false}
        dot={false} activeDot={{ r: 5, fill: colorReal, stroke: t.surface, strokeWidth: 2 }} />;

    return (
        <div className="flex flex-col gap-6 min-w-0">
            {/* Resumen */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    ['Objetivo', fmtMoney(meta.monto_objetivo)],
                    ['Ahorrado', `${fmtMoney(meta.ahorrado)} · ${meta.progreso}%`],
                    ['Aporte mensual', `${fmtMoney(meta.aporte_mensual)}${meta.modo === 'porcentaje' ? ` (${meta.aporte_valor}%)` : ''}`],
                    ['Tiempo necesario', necesarios ? `${necesarios} meses · ${fmtMesCorto(fin.mes)}` : '—'],
                ].map(([k, v]) => (
                    <div key={k} className="bg-brand-surface border border-brand-soft rounded-2xl p-4 shadow min-w-0">
                        <p className="text-xs text-brand-subtle uppercase tracking-wider mb-1">{k}</p>
                        <p className="font-bold text-brand-text tabular-nums truncate">{v}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
                <ChartCard title="Predicción de ahorro"
                    subtitle={`Próximos ${horizonte} meses desde ${fmtMesLargo(meta.fecha_inicio.slice(0, 7))}${necesarios > 24 ? ` · la meta se alcanza en el mes ${necesarios}` : ''}`}>
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={prediccion} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                            {ejes}
                            <ReferenceLine y={meta.monto_objetivo} stroke={t.subtle} strokeDasharray="2 3"
                                label={{ value: 'Objetivo', position: 'insideTopLeft', fill: t.muted, fontSize: 11 }} />
                            {lineaPlan}
                            {lineaReal}
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Ahorrado vs. predicho" subtitle="Desde el inicio de la meta hasta hoy · se actualiza con tus ahorros"
                    aside={comparativa.length > 0 && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${diferencia >= 0
                            ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-950/40'
                            : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40'}`}>
                            {diferencia >= 0 ? 'Adelantado ' : 'Atrasado '}{fmtMoney(Math.abs(diferencia))}
                        </span>
                    )}>
                    {comparativa.length === 0 ? <EmptyChart>La meta empieza en {fmtMesLargo(meta.fecha_inicio.slice(0, 7))}.</EmptyChart> : (
                        <ResponsiveContainer width="100%" height={260}>
                            <LineChart data={comparativa} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                                {ejes}
                                {lineaPlan}
                                {lineaReal}
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </ChartCard>
            </div>

            {/* Tabla de predicción */}
            <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-brand-soft flex justify-between items-center gap-4">
                    <p className="font-bold text-brand-text">Tabla de predicción</p>
                    <p className="text-xs text-brand-subtle">{tabla.length} meses{tabla.length === 120 && necesarios > 120 ? ' (se muestran los primeros 120)' : ''}</p>
                </div>
                <div className="overflow-auto max-h-[420px]">
                    <table className="w-full text-sm">
                        <thead className="bg-brand-soft/40 text-brand-muted uppercase text-xs tracking-wider sticky top-0 backdrop-blur">
                            <tr>
                                <th className="px-4 py-3 text-center w-14">N°</th>
                                <th className="px-4 py-3 text-left">Mes</th>
                                <th className="px-4 py-3 text-right">Aporte</th>
                                <th className="px-4 py-3 text-right">Acumulado previsto</th>
                                <th className="px-4 py-3 text-right">Avance</th>
                                <th className="px-4 py-3 text-right">Ahorrado real</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-soft">
                            {tabla.map((r) => {
                                const real = r.mes <= hoy ? realPorMes[r.mes] : undefined;
                                const esHoy = r.mes === hoy;
                                return (
                                    <tr key={r.n} className={esHoy ? 'bg-brand-primary/10' : ''}>
                                        <td className="px-4 py-2 text-center text-brand-subtle">{r.n}</td>
                                        <td className="px-4 py-2 text-brand-text">{fmtMesLargo(r.mes)}{esHoy && <span className="ml-2 text-[10px] font-bold uppercase text-brand-primary">hoy</span>}</td>
                                        <td className="px-4 py-2 text-right tabular-nums text-brand-muted">{fmtMoney(r.aporte)}</td>
                                        <td className="px-4 py-2 text-right tabular-nums font-semibold text-brand-text">{fmtMoney(r.acumulado)}</td>
                                        <td className="px-4 py-2 text-right tabular-nums text-brand-muted">
                                            {r.pct >= 100 ? <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold"><CheckCircle2 size={13} />100%</span> : `${r.pct.toFixed(1)}%`}
                                        </td>
                                        <td className={`px-4 py-2 text-right tabular-nums ${real === undefined ? 'text-brand-subtle' : real >= r.acumulado ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                                            {real === undefined ? '—' : fmtMoney(real)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const Metas = () => {
    const [data, setData] = useState(null);
    const [seleccion, setSeleccion] = useState(null);
    const [modal, setModal] = useState(null); // null | 'nueva' | meta
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const { data: res } = await metaService.getAll();
            setData(res);
            setError(null);
            setSeleccion((sel) => res.metas.some((m) => m.id === sel) ? sel : res.metas[0]?.id ?? null);
        } catch (e) {
            console.error(e);
            setError('No se pudieron cargar las metas.');
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const eliminar = async (meta) => {
        if (!window.confirm(`¿Eliminar la meta «${meta.nombre}»? Lo ahorrado en ella pasará al ahorro general.`)) return;
        await metaService.delete(meta.id);
        fetchData();
    };

    const meta = data?.metas.find((m) => m.id === seleccion);

    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">
            <header className="mb-6 flex justify-between items-start gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-brand-text">Metas</h1>
                    <p className="text-brand-muted text-sm">Planifica cuánto y cuánto tiempo necesitas ahorrar. El avance sale de lo que asignas en Ahorros.</p>
                </div>
                <button onClick={() => setModal('nueva')}
                    className="flex items-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition shrink-0">
                    <Plus size={18} /> Nueva meta
                </button>
            </header>

            {error && <div className="mb-6 p-4 rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400 text-sm">{error}</div>}

            {!data ? (
                <Cargando etiqueta="Cargando metas…" className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6 items-start">
                    <div className="flex flex-col gap-3">
                        {[0, 1].map((i) => (
                            <div key={i} className="bg-brand-surface border border-brand-soft rounded-2xl p-4 shadow">
                                <Skeleton className="h-4 w-32 mb-3" /><Skeleton className="h-1.5 w-full mb-2" /><Skeleton className="h-3 w-40" />
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-6 min-w-0">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <SkeletonStat key={i} />)}</div>
                        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6"><SkeletonChart /><SkeletonChart /></div>
                    </div>
                </Cargando>
            ) : data.metas.length === 0 ? (
                <div className="text-center py-16 bg-brand-surface border border-brand-soft rounded-2xl">
                    <Target className="mx-auto text-brand-primary mb-3" size={32} />
                    <p className="text-lg text-brand-text">Aún no tienes metas</p>
                    <p className="text-sm text-brand-muted mt-1">Crea una para ver cuánto tiempo te tomará alcanzarla.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6 items-start">
                    {/* Lista de metas */}
                    <ul className="flex flex-col gap-3">
                        {data.metas.map((m) => (
                            <li key={m.id}>
                                <div className={`w-full text-left bg-brand-surface border rounded-2xl p-4 shadow transition cursor-pointer
                                    ${m.id === seleccion ? 'border-brand-primary ring-1 ring-brand-primary' : 'border-brand-soft hover:border-brand-primary/50'}`}
                                    onClick={() => setSeleccion(m.id)} role="button" tabIndex={0}
                                    onKeyDown={(e) => e.key === 'Enter' && setSeleccion(m.id)}>
                                    <div className="flex justify-between items-start gap-2">
                                        <p className="font-semibold text-brand-text truncate">{m.nombre}</p>
                                        <div className="flex shrink-0 -mr-1 -mt-1">
                                            <button onClick={(e) => { e.stopPropagation(); setModal(m); }} title="Editar"
                                                className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle hover:text-brand-primary"><Pencil size={14} /></button>
                                            <button onClick={(e) => { e.stopPropagation(); eliminar(m); }} title="Eliminar"
                                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                    <div className="mt-2 h-1.5 rounded-full bg-brand-primary/15 overflow-hidden">
                                        <div className="h-full bg-brand-primary rounded-full transition-all" style={{ width: `${m.progreso}%` }} />
                                    </div>
                                    <p className="mt-1.5 text-xs text-brand-muted tabular-nums">
                                        {fmtMoney(m.ahorrado)} de {fmtMoney(m.monto_objetivo)} · <strong className="text-brand-text">{m.progreso}%</strong>
                                    </p>
                                </div>
                            </li>
                        ))}
                        <li className="text-xs text-brand-subtle px-1">
                            Para avanzar en una meta, registra un ahorro y asígnalo a ella en <Link to="/ahorros" className="underline hover:text-brand-primary">Ahorros</Link>.
                        </li>
                    </ul>

                    {meta && <DetalleMeta meta={meta} />}
                </div>
            )}

            {modal && (
                <MetaModal meta={modal === 'nueva' ? null : modal} ingresoPromedio={data?.ingreso_promedio}
                    onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchData(); }} />
            )}
        </div>
    );
};

export default Metas;
