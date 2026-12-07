// src/pages/Ingresos/Ingresos.jsx
import { useState, useEffect } from 'react';
import { ingresoService } from '../../services/ingresoService';
import { IngresoModal } from './IngresoModal';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, PiggyBank } from 'lucide-react';
import { Cargando, SkeletonTable } from '../../components/ui/Skeleton';

const Ingresos = () => {
    const [ingresos, setIngresos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selected, setSelected] = useState(null); // Para editar

    const fetchIngresos = async () => {
        try {
            const { data } = await ingresoService.getAll();
            setIngresos(data);
        } catch (error) {
            console.error('Error al cargar ingresos:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchIngresos(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('¿Eliminar este ingreso?')) return;
        try {
            await ingresoService.delete(id);
        } catch (e) {
            window.alert(e.response?.data?.message || 'No se pudo eliminar el ingreso.');
        }
        fetchIngresos();
    };

    const handleEdit = (ingreso) => {
        setSelected(ingreso);
        setModalOpen(true);
    };

    const handleNew = () => {
        setSelected(null);
        setModalOpen(true);
    };

    const recurrenciaLabel = {
        ninguna: '—',
        semanal: 'Semanal',
        mensual: 'Mensual',
    };

    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">

            {/* Header */}
            <header className="mb-8 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-brand-text">Registro de Ingresos</h1>
                        <p className="text-brand-muted text-sm">Gestiona tus fuentes de ingreso</p>
                    </div>
                </div>
                <button
                    onClick={handleNew}
                    className="flex items-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition"
                >
                    <Plus size={18} /> Nuevo Ingreso
                </button>
            </header>

            {/* Tabla */}
            {loading ? (
                <Cargando etiqueta="Cargando ingresos…" className="bg-brand-surface rounded-2xl shadow border border-brand-soft overflow-hidden">
                    <SkeletonTable filas={6} columnas={5} />
                </Cargando>
            ) : ingresos.length === 0 ? (
                <p className="text-brand-subtle">No hay ingresos registrados.</p>
            ) : (
                <div className="bg-brand-surface rounded-2xl shadow border border-brand-soft overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-brand-soft text-brand-muted uppercase text-xs tracking-wider">
                            <tr>
                                <th className="px-6 py-3 text-left">Descripción</th>
                                <th className="px-6 py-3 text-left">Monto</th>
                                <th className="px-6 py-3 text-left">Recurrencia</th>
                                <th className="px-6 py-3 text-left">Fecha</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-soft">
                            {ingresos.map((ing) => (
                                <tr key={ing.id} className="hover:bg-brand-soft/50 transition-colors">
                                    <td className="px-6 py-4 text-brand-text">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {ing.descripcion}
                                            {ing.tipo === 'saldo_anterior' && (
                                                <span title="Sobrante de un mes cerrado: suma al saldo para presupuestar, no cuenta como ingreso"
                                                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-primary">
                                                    Saldo mes anterior
                                                </span>
                                            )}
                                            {ing.tipo === 'retiro_ahorro' && (
                                                <span title="Dinero retirado de tus ahorros: suma al saldo para presupuestar, no cuenta como ingreso"
                                                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-primary">
                                                    <PiggyBank size={11} /> Retiro de ahorro
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 font-semibold ${ing.tipo !== 'ingreso' ? 'text-brand-primary' : 'text-green-500'}`}>
                                        ${parseFloat(ing.monto).toLocaleString('es-EC', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-4 text-brand-text">
                                        {recurrenciaLabel[ing.recurrencia]}
                                    </td>
                                    <td className="px-6 py-4 text-brand-muted">{ing.fecha}</td>
                                    <td className="px-6 py-4 flex justify-end gap-2">
                                        {ing.tipo === 'retiro_ahorro' ? (
                                            <Link to="/ahorros" className="text-xs text-brand-subtle hover:text-brand-primary underline py-2">
                                                Gestionar en Ahorros
                                            </Link>
                                        ) : ing.tipo === 'saldo_anterior' ? (
                                            <Link to="/presupuestos" className="text-xs text-brand-subtle hover:text-brand-primary underline py-2">
                                                Ver cierre en Presupuestos
                                            </Link>
                                        ) : (<>
                                        <button
                                            onClick={() => handleEdit(ing)}
                                            className="p-2 rounded-lg hover:bg-brand-soft text-brand-subtle hover:text-brand-primary transition"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(ing.id)}
                                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                        </>)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {modalOpen && (
                <IngresoModal
                    ingreso={selected}
                    onClose={() => setModalOpen(false)}
                    onSaved={() => { setModalOpen(false); fetchIngresos(); }}
                />
            )}
        </div>
    );
};

export default Ingresos;