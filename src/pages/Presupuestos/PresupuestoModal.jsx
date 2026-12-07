// src/pages/Presupuestos/PresupuestoModal.jsx
import { useState, useEffect } from 'react';
import { presupuestoService } from '../../services/presupuestoService';
import { X, Trash2, PiggyBank, CreditCard } from 'lucide-react';

export const PresupuestoModal = ({ presupuesto, mesActual, disponible, onClose, onSaved }) => {
    const isEditing = !!presupuesto;
    const maxDisponible = isEditing
        ? disponible + parseFloat(presupuesto?.monto_asignado || 0)
        : disponible;
    const [form, setForm] = useState({
        nombre: '',
        mes: mesActual,
        monto_asignado: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Plantillas (solo al crear)
    const [plantillas, setPlantillas] = useState([]);
    const [plantillaId, setPlantillaId] = useState('');

    useEffect(() => {
        if (presupuesto) setForm({
            nombre: presupuesto.nombre,
            mes: presupuesto.mes,
            monto_asignado: presupuesto.monto_asignado,
        });
    }, [presupuesto]);

    useEffect(() => {
        if (isEditing) return;
        presupuestoService.getPlantillas()
            .then(({ data }) => setPlantillas(data))
            .catch((e) => console.error(e));
    }, [isEditing]);

    const plantilla = plantillas.find((p) => p.id === Number(plantillaId));
    const esMontos = plantilla?.modo === 'monto';
    const totalPlantilla = plantilla ? plantilla.items.reduce((s, i) => s + (parseFloat(i.monto) || 0), 0) : 0;

    const elegirPlantilla = (id) => {
        setPlantillaId(id);
        const p = plantillas.find((x) => x.id === Number(id));
        // Sugerir el nombre de la plantilla si aún no se escribió uno
        if (p && !form.nombre.trim()) setForm((f) => ({ ...f, nombre: p.nombre }));
        // Con montos fijos, sugerir como monto del plan el total de la plantilla
        if (p?.modo === 'monto' && !form.monto_asignado) {
            const t = p.items.reduce((s, i) => s + (parseFloat(i.monto) || 0), 0);
            setForm((f) => ({ ...f, monto_asignado: t.toFixed(2) }));
        }
    };

    const eliminarPlantilla = async () => {
        if (!plantilla || !window.confirm(`¿Eliminar la plantilla «${plantilla.nombre}»? Los planes ya creados no cambian.`)) return;
        try {
            await presupuestoService.deletePlantilla(plantilla.id);
            setPlantillas((ps) => ps.filter((p) => p.id !== plantilla.id));
            setPlantillaId('');
        } catch (e) {
            setError(e.response?.data?.message || 'No se pudo eliminar la plantilla.');
        }
    };

    const handleSubmit = async () => {
        setError('');
        if (parseFloat(form.monto_asignado) > maxDisponible + 0.01) {
            setError(`El monto máximo disponible es $${fmt(maxDisponible)}`);
            return;
        }
        if (!isEditing && esMontos && (parseFloat(form.monto_asignado) || 0) + 0.001 < totalPlantilla) {
            setError(`La plantilla suma $${fmt(totalPlantilla)} en montos fijos. Asigna al menos ese monto.`);
            return;
        }
        setLoading(true);
        try {
            isEditing
                ? await presupuestoService.update(presupuesto.id, form)
                : await presupuestoService.create({ ...form, plantilla_id: plantilla ? plantilla.id : null });
            onSaved();
        } catch (e) {
            setError(e.response?.data?.message || 'Error al guardar');
        } finally { setLoading(false); }
    };

    const fmt = (n) => parseFloat(n || 0).toLocaleString('es-EC', { minimumFractionDigits: 2 });
    const input = "w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm";
    const label = "block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5";
    const monto = parseFloat(form.monto_asignado) || 0;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-md p-6 border border-brand-soft max-h-full overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-brand-text">
                        {isEditing ? 'Editar Plan' : 'Nuevo Plan'}
                    </h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle">
                        <X size={18}/>
                    </button>
                </div>

                <div className="flex flex-col gap-4">
                    {/* Plantilla */}
                    {!isEditing && (
                        <div>
                            <label className={label}>Plantilla</label>
                            <div className="flex gap-2">
                                <select value={plantillaId} onChange={e => elegirPlantilla(e.target.value)} className={input}>
                                    <option value="">Sin plantilla (solo la categoría Ahorros)</option>
                                    {plantillas.map(p => (
                                        <option key={p.id} value={p.id}>{p.nombre} · {p.modo === 'monto' ? 'montos fijos' : 'porcentajes'}</option>
                                    ))}
                                </select>
                                {plantilla && (
                                    <button onClick={eliminarPlantilla} title="Eliminar plantilla"
                                        className="px-3 rounded-xl border border-brand-soft hover:bg-red-50 dark:hover:bg-red-950/30 text-brand-subtle hover:text-red-500 transition">
                                        <Trash2 size={15}/>
                                    </button>
                                )}
                            </div>
                            {plantillas.length === 0 && (
                                <p className="text-[11px] text-brand-subtle mt-1">
                                    Aún no tienes plantillas. Guarda un plan como plantilla con el botón de marcador en su cabecera.
                                </p>
                            )}
                        </div>
                    )}

                    <div>
                        <label className={label}>Nombre del plan</label>
                        <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})}
                            className={input} placeholder="Ej: Gastos del hogar"/>
                    </div>
                    <div>
                        <label className={label}>Mes</label>
                        <input type="month" value={form.mes}
                            onChange={e => setForm({...form, mes: e.target.value})}
                            className={input}/>
                    </div>
                    <div>
                        <label className={label}>
                            Monto asignado ($)
                            <span className="ml-2 text-emerald-400 normal-case font-normal">
                                Disponible: ${fmt(maxDisponible)}
                            </span>
                        </label>
                        <input type="number" step="0.01" min="0"
                            max={maxDisponible}
                            value={form.monto_asignado}
                            onChange={e => setForm({...form, monto_asignado: e.target.value})}
                            className={input} placeholder="0.00"/>
                        {/* Barra de progreso del disponible */}
                        {maxDisponible > 0 && (
                            <div className="mt-2 h-1.5 bg-brand-soft rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-brand-primary rounded-full transition-all"
                                    style={{ width: `${Math.min((monto / maxDisponible) * 100, 100)}%` }}
                                />
                            </div>
                        )}
                        {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
                    </div>

                    {/* Vista previa de las categorías que creará la plantilla */}
                    {plantilla && (
                        <div>
                            <p className={label}>
                                Categorías que se crearán
                                <span className="ml-2 normal-case font-normal text-brand-subtle">
                                    {esMontos ? `montos fijos · total $${fmt(totalPlantilla)}` : 'según su %'}
                                </span>
                            </p>
                            <ul className="max-h-48 overflow-y-auto divide-y divide-brand-soft rounded-xl border border-brand-soft text-sm">
                                {plantilla.items.map(i => (
                                    <li key={i.id} className="flex items-center gap-3 px-3 py-2">
                                        <span className="text-brand-text truncate flex items-center gap-1.5 flex-1">
                                            {i.es_ahorro && <PiggyBank size={13} className="text-brand-primary shrink-0"/>}{i.deuda_id && <CreditCard size={13} className="text-brand-primary shrink-0"/>}{i.nombre}
                                        </span>
                                        {/* % resultante (montos fijos) o % guardado; y el monto que recibirá */}
                                        <span className="tabular-nums text-brand-muted text-xs w-14 text-right">
                                            {esMontos ? (monto > 0 ? `${(i.monto / monto * 100).toFixed(1)}%` : '—') : `${i.porcentaje.toFixed(2)}%`}
                                        </span>
                                        <span className="tabular-nums text-brand-text font-semibold w-24 text-right">
                                            ${fmt(esMontos ? i.monto : i.porcentaje / 100 * monto)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            {!esMontos && !monto && <p className="text-[11px] text-brand-subtle mt-1">Ingresa el monto para ver cuánto recibe cada categoría.</p>}
                            {esMontos && monto > totalPlantilla + 0.001 && (
                                <p className="text-[11px] text-brand-subtle mt-1">Quedarán ${fmt(monto - totalPlantilla)} sin categoría en el plan.</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose}
                        className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">
                        Cancelar
                    </button>
                    <button onClick={handleSubmit} disabled={loading}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 disabled:opacity-50 transition">
                        {loading ? 'Guardando...' : isEditing ? 'Guardar' : 'Crear'}
                    </button>
                </div>
            </div>
        </div>
    );
};
