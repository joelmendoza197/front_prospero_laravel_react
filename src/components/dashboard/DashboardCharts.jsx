// src/components/dashboard/DashboardCharts.jsx
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    LineChart, Line, PieChart, Pie, Cell,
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

/* 2. Reparto del ingreso mensual entre presupuestos ------------------------- */
const MAX_PORCIONES = 5; // el resto se agrupa en "Otros" (nunca se generan colores nuevos)

export const PresupuestosChart = ({ data }) => {
    const t = useChartTheme();
    const items = [...(data?.items ?? [])].filter((i) => i.monto > 0).sort((a, b) => b.monto - a.monto);

    let porciones = items.slice(0, MAX_PORCIONES).map((i, idx) => ({ ...i, fill: t.series[idx] }));
    const resto = items.slice(MAX_PORCIONES);
    if (resto.length) {
        porciones.push({ nombre: `Otros (${resto.length})`, monto: resto.reduce((s, i) => s + i.monto, 0), fill: t.neutral });
    }
    if (data?.sin_asignar > 0) {
        porciones.push({ nombre: 'Sin asignar', monto: data.sin_asignar, fill: t.neutral, sinAsignar: true });
    }
    const total = porciones.reduce((s, p) => s + p.monto, 0);

    return (
        <ChartCard title="Distribución del ingreso mensual"
            subtitle={`Ingresos del mes: ${fmtMoney(data?.total_ingresos)}`}>
            {total === 0 ? <EmptyChart>No hay ingresos ni presupuestos en este mes.</EmptyChart> : (
                <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative w-[220px] h-[220px] shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={porciones} dataKey="monto" nameKey="nombre"
                                    innerRadius={68} outerRadius={104} paddingAngle={porciones.length > 1 ? 1.5 : 0}
                                    stroke={porciones.length > 1 ? t.surface : 'none'} strokeWidth={2} startAngle={90} endAngle={-270}>
                                    {porciones.map((p) => (
                                        <Cell key={p.nombre} fill={p.fill}
                                            fillOpacity={p.sinAsignar ? 0.6 : 1} />
                                    ))}
                                </Pie>
                                <Tooltip content={<ChartTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-[11px] text-brand-muted">Total</span>
                            <span className="text-base font-bold text-brand-text tabular-nums">{fmtMoney(total)}</span>
                        </div>
                    </div>

                    {/* Leyenda con nombre, % y monto: la identidad nunca depende solo del color */}
                    <ul className="flex-1 w-full flex flex-col gap-2 text-sm min-w-0">
                        {porciones.map((p) => (
                            <li key={p.nombre} className="flex items-center gap-2 min-w-0">
                                <span className="w-2.5 h-2.5 rounded-sm shrink-0"
                                    style={{ background: p.fill, opacity: p.sinAsignar ? 0.6 : 1 }} />
                                <span className={`truncate ${p.sinAsignar ? 'text-brand-muted italic' : 'text-brand-text'}`}>
                                    {p.nombre}
                                </span>
                                <span className="ml-auto font-semibold text-brand-text tabular-nums">
                                    {((p.monto / total) * 100).toFixed(1)}%
                                </span>
                                <span className="w-24 text-right text-xs text-brand-muted tabular-nums">{fmtMoney(p.monto)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </ChartCard>
    );
};

/* 3. Ahorros: tendencia de 12 meses ----------------------------------------- */
export const AhorrosChart = ({ data }) => {
    const { t, grid, xAxis, yProps } = useEjes();
    const serie = data?.serie ?? [];
    const color = t.series[0];
    const inicio = serie[0]?.total ?? 0;
    const fin = serie[serie.length - 1]?.total ?? 0;
    const cambio = inicio ? ((fin - inicio) / inicio) * 100 : 0;

    return (
        <ChartCard title="Evolución de ahorros" subtitle="Últimos 12 meses" ejemplo={data?.ejemplo}
            aside={serie.length > 1 && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cambio >= 0
                    ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-950/40'
                    : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40'}`}>
                    {cambio >= 0 ? '+' : ''}{cambio.toFixed(1)}% en 12 meses
                </span>
            )}>
            <ResponsiveContainer width="100%" height={ALTO}>
                <LineChart data={serie} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    {grid}{xAxis}
                    {/* El eje no parte de 0 para que se vea la tendencia */}
                    <YAxis {...yProps} domain={['auto', 'auto']} />
                    <Tooltip cursor={{ stroke: t.subtle, strokeWidth: 1 }}
                        content={<ChartTooltip labelFormatter={fmtMesLargo} />} />
                    <Line type="monotone" dataKey="total" name="Ahorros" stroke={color} strokeWidth={2}
                        dot={false} activeDot={{ r: 5, fill: color, stroke: t.surface, strokeWidth: 2 }} />
                </LineChart>
            </ResponsiveContainer>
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
