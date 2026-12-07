// src/components/dashboard/DashboardCharts.jsx
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, PiggyBank } from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme';
import { ChartCard, ChartTooltip, EmptyChart } from './ChartCard';
import { fmtMoney, fmtCompact, fmtMesCorto, fmtMesLargo } from './format';

const ALTO = 260;

// Ejes y cuadrícula discretos, comunes a todas las gráficas cartesianas
const useEjes = () => {
    const t = useChartTheme();
    return {
        t,
        grid:  <CartesianGrid vertical={false} stroke={t.border} strokeDasharray="0" />,
        xAxis: <XAxis dataKey="mes" tickFormatter={fmtMesCorto} tickLine={false} axisLine={{ stroke: t.border }}
                    tick={{ fill: t.muted, fontSize: 12 }} />,
        yProps: { tickFormatter: fmtCompact, tickLine: false, axisLine: false, width: 56,
                  tick: { fill: t.muted, fontSize: 12 } },
    };
};

/* 1. Ingresos: 5 meses centrados en el mes buscado ------------------------- */
export const IngresosChart = ({ data = [], mes }) => {
    const { t, grid, xAxis, yProps } = useEjes();
    const hayDatos = data.some((d) => d.total > 0);

    return (
        <ChartCard title="Ingresos por mes" subtitle="Dos meses antes y dos después del mes seleccionado">
            {!hayDatos ? <EmptyChart>No hay ingresos registrados en este rango.</EmptyChart> : (
                <ResponsiveContainer width="100%" height={ALTO}>
                    <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        {grid}{xAxis}<YAxis {...yProps} />
                        <Tooltip cursor={{ fill: t.border, opacity: 0.4 }}
                            content={<ChartTooltip labelFormatter={fmtMesLargo} />} />
                        <Bar dataKey="total" name="Ingresos" radius={[4, 4, 0, 0]} maxBarSize={44}>
                            {data.map((d) => (
                                // El mes seleccionado va en color pleno; los demás atenuados
                                <Cell key={d.mes} fill={t.brand} fillOpacity={d.mes === mes ? 1 : 0.45} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </ChartCard>
    );
};

/* 2. Distribución: un plan por vista, con flechas; resumen del mes fijo -------- */
const MAX_PORCIONES = 5; // el resto se agrupa en "Otras" (nunca se generan colores nuevos)

export const PresupuestosChart = ({ data }) => {
    const t = useChartTheme();
    const planes = data?.planes ?? [];
    const [idx, setIdx] = useState(0);
    useEffect(() => { setIdx(0); }, [data]); // al cambiar de mes vuelve al primer plan

    const plan = planes[Math.min(idx, planes.length - 1)];

    // Porciones del plan: categorías (de mayor a menor) + lo no repartido
    let porciones = [];
    if (plan) {
        const cats = plan.categorias.filter((c) => c.monto > 0).sort((a, b) => b.monto - a.monto);
        porciones = cats.slice(0, MAX_PORCIONES).map((c, i) => ({ ...c, fill: t.series[i] }));
        const resto = cats.slice(MAX_PORCIONES);
        if (resto.length) {
            porciones.push({ nombre: `Otras (${resto.length})`, monto: resto.reduce((s, c) => s + c.monto, 0), fill: t.neutral });
        }
        if (plan.sin_categoria > 0) {
            porciones.push({ nombre: 'Sin categoría', monto: plan.sin_categoria, fill: t.neutral, tenue: true });
        }
    }
    const total = porciones.reduce((s, p) => s + p.monto, 0);

    const flecha = (dir, Icon, etiqueta) => (
        <button onClick={() => setIdx((i) => (i + dir + planes.length) % planes.length)} disabled={planes.length < 2}
            aria-label={etiqueta} title={etiqueta}
            className="p-1.5 rounded-lg border border-brand-border text-brand-muted hover:text-brand-primary hover:border-brand-primary transition disabled:opacity-30 disabled:cursor-not-allowed">
            <Icon size={16} />
        </button>
    );

    return (
        <ChartCard title="Distribución del ingreso mensual"
            subtitle={plan ? `Plan «${plan.nombre}» · ${fmtMoney(plan.monto_asignado)}` : 'Sin planes este mes'}
            aside={planes.length > 0 && (
                <div className="flex items-center gap-2 shrink-0">
                    {flecha(-1, ChevronLeft, 'Plan anterior')}
                    <span className="text-xs text-brand-muted tabular-nums w-10 text-center">{Math.min(idx, planes.length - 1) + 1} / {planes.length}</span>
                    {flecha(1, ChevronRight, 'Plan siguiente')}
                </div>
            )}>
            {!plan || total === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-sm text-brand-subtle text-center px-6">
                    {plan ? 'Este plan aún no reparte su monto en categorías.' : 'No hay presupuestos en este mes.'}
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative w-[200px] h-[200px] shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={porciones} dataKey="monto" nameKey="nombre"
                                    innerRadius={62} outerRadius={96} paddingAngle={porciones.length > 1 ? 1.5 : 0}
                                    stroke={porciones.length > 1 ? t.surface : 'none'} strokeWidth={2} startAngle={90} endAngle={-270}
                                    isAnimationActive={false}>
                                    {porciones.map((p) => <Cell key={p.nombre} fill={p.fill} fillOpacity={p.tenue ? 0.6 : 1} />)}
                                </Pie>
                                <Tooltip content={<ChartTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-[11px] text-brand-muted">Plan</span>
                            <span className="text-base font-bold text-brand-text tabular-nums">{fmtMoney(plan.monto_asignado)}</span>
                        </div>
                    </div>

                    {/* Leyenda con nombre, % y monto: la identidad nunca depende solo del color */}
                    <ul className="flex-1 w-full flex flex-col gap-2 text-sm min-w-0">
                        {porciones.map((p) => (
                            <li key={p.nombre} className="flex items-center gap-2 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: p.fill, opacity: p.tenue ? 0.6 : 1 }} />
                                <span className={`truncate ${p.tenue ? 'text-brand-muted italic' : 'text-brand-text'}`}>
                                    {p.nombre}{p.es_ahorro && <PiggyBank size={12} className="inline ml-1 text-brand-primary" />}
                                </span>
                                <span className="ml-auto font-semibold text-brand-text tabular-nums">{((p.monto / total) * 100).toFixed(1)}%</span>
                                <span className="w-24 text-right text-xs text-brand-muted tabular-nums">{fmtMoney(p.monto)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Resumen fijo del mes (no cambia con las flechas) */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-brand-border text-center">
                {[
                    ['Disponible', data?.disponible, [
                        data?.saldo_anterior > 0 && `${fmtMoney(data.saldo_anterior)} del mes anterior`,
                        data?.retiros_ahorro > 0 && `${fmtMoney(data.retiros_ahorro)} de ahorros`,
                    ].filter(Boolean).map((t) => `incl. ${t}`).join(' · ') || 'ingresos del mes'],
                    ['Presupuestado', data?.presupuestado, `${planes.length} plan${planes.length === 1 ? '' : 'es'}`],
                    ['Sin presupuestar', data?.sin_presupuestar, 'por asignar'],
                ].map(([k, v, nota]) => (
                    <div key={k} className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-brand-subtle">{k}</p>
                        <p className={`font-bold tabular-nums truncate ${k === 'Sin presupuestar' && v < 0 ? 'text-red-500' : 'text-brand-text'}`}>{fmtMoney(v)}</p>
                        <p className="text-[10px] text-brand-subtle truncate">{nota}</p>
                    </div>
                ))}
            </div>
        </ChartCard>
    );
};

/* 3. Ahorros: 12 meses, ahorro total vs. metas (real y plan) ------------------ */
const LeyendaLineas = ({ payload }) => (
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

export const AhorrosChart = ({ data }) => {
    const { t, grid, xAxis, yProps } = useEjes();
    const serie = data?.serie ?? [];
    const inicio = serie[0]?.total ?? 0;
    const fin = serie[serie.length - 1]?.total ?? 0;
    const cambio = inicio ? ((fin - inicio) / inicio) * 100 : null;
    const hayDatos = serie.some((d) => d.total !== 0 || d.metas_plan !== 0);

    return (
        <ChartCard title="Evolución de ahorros" subtitle="Últimos 12 meses · ahorro total frente a tus metas"
            aside={cambio !== null && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cambio >= 0
                    ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-950/40'
                    : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40'}`}>
                    {cambio >= 0 ? '+' : ''}{cambio.toFixed(1)}% en 12 meses
                </span>
            )}>
            {!hayDatos ? <EmptyChart>Aún no registras ahorros ni metas.</EmptyChart> : (
                <ResponsiveContainer width="100%" height={ALTO}>
                    <LineChart data={serie} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        {grid}{xAxis}
                        <YAxis {...yProps} />
                        <Tooltip cursor={{ stroke: t.subtle, strokeWidth: 1 }}
                            content={<ChartTooltip labelFormatter={fmtMesLargo} />} />
                        <Legend content={<LeyendaLineas />} />
                        <Line type="monotone" dataKey="total" name="Ahorro total" stroke={t.series[0]} strokeWidth={2}
                            dot={false} activeDot={{ r: 5, fill: t.series[0], stroke: t.surface, strokeWidth: 2 }} />
                        {data?.hay_metas && (
                            <Line type="monotone" dataKey="metas" name="Ahorrado en metas" stroke={t.series[2]} strokeWidth={2}
                                dot={false} activeDot={{ r: 5, fill: t.series[2], stroke: t.surface, strokeWidth: 2 }} />
                        )}
                        {data?.hay_metas && (
                            <Line type="linear" dataKey="metas_plan" name="Plan de metas" stroke={t.series[1]} strokeWidth={2}
                                strokeDasharray="6 4" dot={false} activeDot={{ r: 4, fill: t.series[1], stroke: t.surface, strokeWidth: 2 }} />
                        )}
                    </LineChart>
                </ResponsiveContainer>
            )}
        </ChartCard>
    );
};

/* 4. Deudas: saldo pendiente al cierre de los últimos 6 meses --------------- */
export const DeudasChart = ({ data = [], mes }) => {
    const { t, grid, xAxis, yProps } = useEjes();
    const color = t.series[1];
    const hayDatos = data.some((d) => d.total > 0);

    return (
        <ChartCard title="Total de deudas" subtitle="Saldo pendiente al cierre de cada mes · últimos 6 meses">
            {!hayDatos ? <EmptyChart>No hay deudas pendientes en este rango.</EmptyChart> : (
                <ResponsiveContainer width="100%" height={ALTO}>
                    <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        {grid}{xAxis}<YAxis {...yProps} />
                        <Tooltip cursor={{ fill: t.border, opacity: 0.4 }}
                            content={<ChartTooltip labelFormatter={fmtMesLargo} />} />
                        <Bar dataKey="total" name="Deudas" radius={[4, 4, 0, 0]} maxBarSize={44}>
                            {data.map((d) => (
                                <Cell key={d.mes} fill={color} fillOpacity={d.mes === mes ? 1 : 0.55} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </ChartCard>
    );
};
