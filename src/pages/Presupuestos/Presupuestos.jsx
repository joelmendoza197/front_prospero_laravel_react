// src/pages/Presupuestos/Presupuestos.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { presupuestoService } from '../../services/presupuestoService';
import { deudaService } from '../../services/deudaService';
import { PresupuestoPlanilla } from './PresupuestoPlanilla';
import { PresupuestoModal } from './PresupuestoModal';
import { Plus, Pencil, Trash2, BookmarkPlus } from 'lucide-react';
import { MonthPicker } from '../../components/ui/MonthPicker';
import { PlantillaModal } from './PlantillaModal';
import { CierreMesCard } from './CierreMes';
import { Cargando, Skeleton, SkeletonPanel } from '../../components/ui/Skeleton';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
               'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const Presupuestos = () => {
    const hoy = new Date();
    const [mes, setMes] = useState(`${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`);
    const [data, setData] = useState({
        presupuestos: [],
        total_ingresos: 0,
        retiros_ahorro: 0,
        saldo_anterior: 0,
        cerrado: false,
        total_asignado: 0,
        disponible: 0,
    });
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editando, setEditando] = useState(null);
    const [saldosReales, setSaldosReales] = useState({});
    useEffect(() => {
        const inicial = {};
        data.presupuestos.forEach(p => {
            // Saldo del plan = asignado - gastos de sus categorías
            const gastado = (p.items || []).reduce((s, i) => s + parseFloat(i.gastado || 0), 0);
            inicial[p.id] = parseFloat(p.monto_asignado || 0) - gastado;
        });
        setSaldosReales(inicial);
    }, [data.presupuestos]);
    const fetchData = async () => {
        setLoading(true);
        try {
            const { data: res } = await presupuestoService.getByMes(mes);
            setData(res);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, [mes]);

    const [plantillaDe, setPlantillaDe] = useState(null); // plan que se guarda como plantilla
    // Deudas del usuario: para crear categorías de pago de deuda
    const [deudas, setDeudas] = useState([]);
    useEffect(() => { deudaService.getAll().then(({ data }) => setDeudas(data)).catch(() => {}); }, []);
    const [aviso, setAviso] = useState(null);
    useEffect(() => {
        if (!aviso) return;
        const t = setTimeout(() => setAviso(null), 3500);
        return () => clearTimeout(t);
    }, [aviso]);

    const handleDelete = async (id) => {
        if (!window.confirm('¿Eliminar este presupuesto?')) return;
        try {
            await presupuestoService.delete(id);
        } catch (e) {
            // Ej.: el presupuesto tiene gastos registrados
            window.alert(e.response?.data?.message || 'No se pudo eliminar el presupuesto.');
        }
        fetchData();
    };

    const totalPresupuestado = data.presupuestos.reduce((s, p) =>
        s + p.items.reduce((si, i) => si + parseFloat(i.monto_presupuestado), 0), 0);

    const fmt = (n) => parseFloat(n || 0).toLocaleString('es-EC', { minimumFractionDigits: 2 });
    const [anio, mesNum] = mes.split('-');
    const nombreMes = `${MESES[parseInt(mesNum) - 1]} ${anio}`;
    
    const totalSaldo = Object.values(saldosReales).reduce((s, v) => s + v, 0);
    // Ingresos + retiros de ahorro - lo ya asignado
    const sinSaldo = parseFloat(data.disponible) <= 0;
    const cerrado = !!data.cerrado; // mes cerrado: solo lectura
    const handleSaldoChange = (presupuestoId, nuevoSaldo) => {
        setSaldosReales(prev => ({ ...prev, [presupuestoId]: nuevoSaldo }));
    };
    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">
            {/* Header */}
            <header className="mb-6 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-brand-text">Presupuestos</h1>
                        <p className="text-brand-muted text-sm">Planificación mensual de gastos</p>
                    </div>
                </div>
                <button onClick={() => { setEditando(null); setModalOpen(true); }}
                    disabled={sinSaldo || cerrado}
                    title={cerrado ? 'El mes está cerrado' : sinSaldo ? 'No hay saldo para presupuestar' : undefined}
                    className="flex items-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                    <Plus size={18}/> Nuevo Plan
                </button>
            </header>

            {/* Sin saldo no se puede presupuestar: primero un ingreso o un retiro de ahorros */}
            {!loading && sinSaldo && !cerrado && (
                <div className="mb-6 p-4 rounded-2xl border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 text-sm flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span>No hay saldo para presupuestar en {nombreMes}. Registra primero un ingreso o retira parte de tus ahorros.</span>
                    <span className="flex gap-3 font-semibold">
                        <Link to="/ingresos" className="underline hover:no-underline">Registrar ingreso</Link>
                        <Link to="/ahorros" className="underline hover:no-underline">Ir a Ahorros</Link>
                    </span>
                </div>
            )}

            {/* Navegador de mes: flechas o listas de mes y año */}
            <MonthPicker mes={mes} onChange={setMes}>
                Total ingresos del mes:
                <span className="text-green-500 font-semibold ml-1">${fmt(data.total_ingresos)}</span>
                {parseFloat(data.retiros_ahorro) > 0 && (
                    <span className="ml-1">+ <span className="font-semibold text-brand-primary">${fmt(data.retiros_ahorro)}</span> retirados de ahorros</span>
                )}
                {parseFloat(data.saldo_anterior) > 0 && (
                    <span className="ml-1">+ <span className="font-semibold text-brand-primary">${fmt(data.saldo_anterior)}</span> del mes anterior</span>
                )}
            </MonthPicker>

            {/* Mes pasado: cerrarlo para reutilizar el sobrante (o ver su cierre) */}
            <CierreMesCard mes={mes} onCambio={fetchData} onAviso={setAviso} />

            {aviso && (
                <div role="status" className="mb-6 p-3 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300 text-sm">
                    {aviso}
                </div>
            )}

            {/* Resumen general */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    {
                        label: 'Total Ingresos del Mes',
                        valor: data.total_ingresos,
                        color: 'text-green-500'
                    },
                    {
                        label: 'Total Presupuestado',
                        valor: data.total_asignado,
                        color: 'text-blue-400'
                    },
                    {
                        label: 'Disponible para Presupuestar',
                        valor: data.disponible,
                        color: data.disponible >= 0 ? 'text-emerald-400' : 'text-red-500'
                    },
                    {
                        label: 'Saldo Disponible',
                        valor: totalSaldo,
                        color: 'text-orange-400'
                    },
                ].map(({ label, valor, color }) => (
                    <div key={label} className="bg-brand-surface border border-brand-soft rounded-2xl p-4 shadow">
                        <p className="text-xs text-brand-subtle uppercase tracking-wider mb-1">{label}</p>
                        {loading ? <Skeleton className="h-7 w-28" /> : <p className={`text-xl font-bold ${color}`}>${fmt(valor)}</p>}
                    </div>
                ))}
            </div>

            {/* Planillas */}
            {loading ? (
                <Cargando etiqueta="Cargando presupuestos…" className="flex flex-col gap-6">
                    <SkeletonPanel filas={6} columnas={5} />
                </Cargando>
            ) : data.presupuestos.length === 0 ? (
                <div className="text-center py-16 text-brand-subtle">
                    <p className="text-lg">No hay presupuestos para este mes</p>
                    <p className="text-sm mt-1">Crea un nuevo plan para comenzar</p>
                </div>
            ) : (
                <div className="flex flex-col gap-6">
                    {data.presupuestos.map(presupuesto => (
                        // fieldset disabled: en un mes cerrado bloquea todos los campos y botones del plan
                        <fieldset key={presupuesto.id} disabled={cerrado} className="min-w-0 m-0 p-0 border-0">
                        <div className="bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden">
                            {/* Cabecera del plan */}
                            <div className="flex justify-between items-center px-6 py-4 border-b border-brand-soft">
                                <div>
                                    <p className="font-bold text-brand-text text-lg">{presupuesto.nombre}</p>
                                    <p className="text-xs text-brand-subtle">
                                        Total del plan: <span className="text-green-400 font-semibold">${fmt(presupuesto.monto_asignado)}</span>
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => setPlantillaDe(presupuesto)} title="Guardar como plantilla"
                                        className="p-2 rounded-lg hover:bg-brand-soft text-brand-subtle hover:text-brand-primary transition">
                                        <BookmarkPlus size={16}/>
                                    </button>
                                    <button onClick={() => { setEditando(presupuesto); setModalOpen(true); }} title="Editar plan"
                                        className="p-2 rounded-lg hover:bg-brand-soft text-brand-subtle hover:text-brand-primary transition">
                                        <Pencil size={16}/>
                                    </button>
                                    <button onClick={() => handleDelete(presupuesto.id)}
                                        className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition">
                                        <Trash2 size={16}/>
                                    </button>
                                </div>
                            </div>
                            <PresupuestoPlanilla
                                presupuesto={presupuesto}
                                totalIngresos={presupuesto.total_ingresos}
                                onActualizado={fetchData}
                                onSaldoChange={handleSaldoChange}
                                deudas={deudas}
                            />
                        </div>
                        </fieldset>
                    ))}
                </div>
            )}

            {plantillaDe && (
                <PlantillaModal presupuesto={plantillaDe} onClose={() => setPlantillaDe(null)}
                    onSaved={(nombre) => { setPlantillaDe(null); setAviso(`Plantilla «${nombre}» guardada. Ya puedes usarla al crear un nuevo plan.`); }} />
            )}

            {modalOpen && (
                <PresupuestoModal
                    presupuesto={editando}
                    mesActual={mes}
                    disponible={data.disponible}
                    onClose={() => setModalOpen(false)}
                    onSaved={() => { setModalOpen(false); fetchData(); }}
                />
            )}
        </div>
    );
};

export default Presupuestos;