import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/ui/StatCard';
import { dashboardService } from '../../services/dashboardService';
import { ProgressRing } from '../../components/dashboard/ProgressRing';
import { IngresosChart, PresupuestosChart, AhorrosChart, DeudasChart } from '../../components/dashboard/DashboardCharts';
import { MESES, fmtMoney, fmtCompact } from '../../components/dashboard/format';
import { Cargando, Skeleton, SkeletonChart } from '../../components/ui/Skeleton';

const hoy = new Date();
const ANIO_ACTUAL = hoy.getFullYear();
// 5 años hacia atrás y 1 hacia adelante
const ANIOS = Array.from({ length: 7 }, (_, i) => ANIO_ACTUAL - 5 + i);

const selectCls = `px-3 py-2 rounded-xl border border-brand-border bg-brand-surface text-brand-text text-sm
    focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer`;

const Dashboard = () => {

    // Por defecto: mes y año actuales
    const [anio, setAnio] = useState(ANIO_ACTUAL);
    const [mesNum, setMesNum] = useState(hoy.getMonth() + 1);
    const mes = `${anio}-${String(mesNum).padStart(2, '0')}`;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Se recarga automáticamente al cambiar mes o año
    useEffect(() => {
        let cancelado = false; // evita que una respuesta vieja pise a la nueva
        setLoading(true);
        setError(null);
        dashboardService.get(mes)
            .then(({ data }) => { if (!cancelado) setData(data); })
            .catch((e) => { if (!cancelado) { console.error(e); setError('No se pudo cargar la información.'); } })
            .finally(() => { if (!cancelado) setLoading(false); });
        return () => { cancelado = true; };
    }, [mes]);

    const c = data?.tarjetas;
    const g = data?.graficas;

    return (
        <div className="flex-1 p-8 transition-colors duration-500">

            <header className="mb-8 flex flex-wrap justify-between items-start gap-4">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-brand-text transition-colors">
                            Resumen del Hogar
                        </h1>
                        <p className="text-brand-muted text-sm">Bienvenido de nuevo a Próspero.</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <label className="sr-only" htmlFor="filtro-mes">Mes</label>
                    <select id="filtro-mes" value={mesNum} onChange={(e) => setMesNum(Number(e.target.value))} className={selectCls}>
                        {MESES.map((nombre, i) => <option key={nombre} value={i + 1}>{nombre}</option>)}
                    </select>
                    <label className="sr-only" htmlFor="filtro-anio">Año</label>
                    <select id="filtro-anio" value={anio} onChange={(e) => setAnio(Number(e.target.value))} className={selectCls}>
                        {ANIOS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
            </header>

            {error && (
                <div className="mb-6 p-4 rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            {/* Fila 1: 6 tarjetas */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-6 mb-6 transition-opacity ${loading && data ? 'opacity-60' : ''}`}>
                <StatCard title="Ingresos del mes" amount={c?.ingresos.total}
                    variacion={c?.ingresos.variacion} loading={!data} />

                {/* Bajar es positivo */}
                <StatCard title="Gastos del mes" amount={c?.gastos.total}
                    variacion={c?.gastos.variacion} invertir loading={!data} />

                <StatCard title="Deudas activas" amount={c?.deudas.total}
                    variacion={c?.deudas.variacion} invertir loading={!data}
                    footer={c ? `${c.deudas.activas} activa${c.deudas.activas === 1 ? '' : 's'} · vs. mes anterior` : undefined} />

                <StatCard title="Saldo ahorrado" amount={c?.ahorros.total}
                    variacion={c?.ahorros.variacion} loading={!data} />

                {/* Progreso de metas: promedio del avance de todas las metas */}
                <div className="p-6 rounded-2xl shadow-sm border border-brand-border bg-brand-surface flex flex-col gap-2 min-w-0">
                    <span className="text-sm font-medium text-brand-muted truncate">Avance de metas</span>
                    {!data ? (
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-[72px] w-[72px] rounded-full" />
                            <div><Skeleton className="h-4 w-16 mb-2" /><Skeleton className="h-3 w-12" /></div>
                        </div>
                    ) : c?.metas.sin_metas ? (
                        <div className="text-xs text-brand-subtle">
                            <p>Aún no tienes metas.</p>
                            <Link to="/metas" className="text-brand-primary font-semibold hover:underline">Crear una meta</Link>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <ProgressRing porcentaje={c?.metas.porcentaje ?? 0} size={72} stroke={8} />
                            {c && (
                                <div className="min-w-0 text-xs" title={`${fmtMoney(c.metas.acumulado)} de ${fmtMoney(c.metas.objetivo)}`}>
                                    <p className="font-bold text-brand-text tabular-nums">{fmtCompact(c.metas.acumulado)}</p>
                                    <p className="text-brand-subtle">de {fmtCompact(c.metas.objetivo)}</p>
                                    <p className="text-brand-subtle mt-1">
                                        {c.metas.alcanzadas}/{c.metas.cantidad} alcanzada{c.metas.cantidad === 1 ? '' : 's'}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    <span className="text-[11px] text-brand-subtle">Promedio de todas tus metas</span>
                </div>

                {/* Saldos pendientes */}
                <div className="p-6 rounded-2xl shadow-sm border border-brand-border bg-brand-surface flex flex-col gap-3 min-w-0">
                    <span className="text-sm font-medium text-brand-muted">Saldos pendientes</span>
                    {[
                        { label: 'Por presupuestar', valor: c?.saldos.por_presupuestar },
                        { label: 'Por gastar', valor: c?.saldos.por_gastar },
                    ].map(({ label, valor }) => (
                        <div key={label} className="min-w-0">
                            <p className="text-[11px] uppercase tracking-wider text-brand-subtle">{label}</p>
                            {!data ? <Skeleton className="h-6 w-24 mt-1" /> : (
                                <p className={`text-xl font-bold tabular-nums truncate ${valor < 0 ? 'text-red-500' : 'text-brand-text'}`}>
                                    {fmtMoney(valor)}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Fila 2: 4 gráficas (con su skeleton mientras llegan los datos) */}
            {!data && !error && (
                <Cargando etiqueta="Cargando gráficas…" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {[0, 1, 2, 3].map((i) => <SkeletonChart key={i} />)}
                </Cargando>
            )}
            {data && (
                <div className={`grid grid-cols-1 xl:grid-cols-2 gap-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
                    <IngresosChart data={g.ingresos} mes={data.mes} />
                    <PresupuestosChart data={g.presupuestos} />
                    <AhorrosChart data={g.ahorros} />
                    <DeudasChart data={g.deudas} mes={data.mes} />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
