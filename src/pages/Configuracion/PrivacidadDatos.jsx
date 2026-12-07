// src/pages/Configuracion/PrivacidadDatos.jsx
// Derechos de acceso/portabilidad (descargar mis datos) y de eliminación (borrar la cuenta).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

const cardCls = 'bg-brand-surface border border-brand-soft rounded-2xl shadow p-6';
const inputCls = `w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text text-sm
    focus:outline-none focus:ring-2 focus:ring-brand-primary`;

const EliminarModal = ({ onClose }) => {
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState(null);
    const [borrando, setBorrando] = useState(false);
    const listo = password && confirmacion === 'ELIMINAR';

    const eliminar = async () => {
        setBorrando(true); setError(null);
        try {
            await api.delete('/perfil', { data: { password, confirmacion }, _sinRedireccion: true });
            // La cuenta ya no existe: se limpia la sesión local y se vuelve al login
            localStorage.clear();
            sessionStorage.setItem('motivo_cierre', 'cuenta_eliminada');
            window.location.replace('/');
        } catch (e) {
            setError(e.response?.data?.message || 'No se pudo eliminar la cuenta.');
            setBorrando(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="eliminar-titulo">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-md p-6 border border-red-300 dark:border-red-900">
                <div className="flex justify-between items-center mb-2">
                    <h2 id="eliminar-titulo" className="text-lg font-bold text-red-600 dark:text-red-400">Eliminar mi cuenta</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-soft text-brand-subtle" aria-label="Cerrar"><X size={18} /></button>
                </div>
                <p className="text-sm text-brand-muted mb-4">
                    Se borrarán <strong className="text-brand-text">de forma definitiva</strong> tu cuenta, tu foto y todos tus ingresos,
                    presupuestos, gastos, ahorros, metas y deudas. Esta acción no se puede deshacer. Si quieres conservar una copia,
                    descarga primero tus datos.
                </p>
                <div className="flex flex-col gap-3">
                    <div>
                        <label htmlFor="del-pass" className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">Tu contraseña</label>
                        <input id="del-pass" type="password" autoComplete="current-password" value={password}
                            onChange={(e) => { setPassword(e.target.value); setError(null); }} className={inputCls} />
                    </div>
                    <div>
                        <label htmlFor="del-conf" className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">
                            Escribe ELIMINAR para confirmar
                        </label>
                        <input id="del-conf" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} className={inputCls} autoComplete="off" />
                    </div>
                    {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
                </div>
                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">Cancelar</button>
                    <button onClick={eliminar} disabled={!listo || borrando}
                        className="px-5 py-2 rounded-xl bg-red-600 text-white text-sm hover:bg-red-700 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        {borrando ? 'Eliminando...' : 'Eliminar definitivamente'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const PrivacidadDatos = () => {
    const [descargando, setDescargando] = useState(false);
    const [msg, setMsg] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    const descargar = async () => {
        setDescargando(true); setMsg(null);
        try {
            const { data, headers } = await api.get('/perfil/exportar', { responseType: 'blob' });
            const nombre = /filename="([^"]+)"/.exec(headers['content-disposition'] || '')?.[1] || 'prospero-mis-datos.json';
            const url = URL.createObjectURL(data);
            const a = document.createElement('a');
            a.href = url; a.download = nombre; a.click();
            URL.revokeObjectURL(url);
            setMsg({ ok: true, t: 'Descarga iniciada.' });
        } catch (e) {
            setMsg({ ok: false, t: e.response?.status === 429 ? 'Hiciste muchas descargas. Espera un minuto.' : 'No se pudo descargar.' });
        } finally {
            setDescargando(false);
        }
    };

    return (
        <section className={cardCls} aria-labelledby="titulo-privacidad">
            <h2 id="titulo-privacidad" className="font-bold text-brand-text mb-1">Privacidad y datos</h2>
            <p className="text-xs text-brand-muted mb-5">
                Consulta nuestra <Link to="/privacidad" className="text-brand-primary underline">Política de Privacidad</Link> y
                nuestros <Link to="/terminos" className="text-brand-primary underline">Términos del Servicio</Link>.
            </p>

            <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-text">Descargar mis datos</p>
                        <p className="text-xs text-brand-muted">Un archivo JSON con toda tu información (perfil, ingresos, presupuestos, gastos, ahorros, metas y deudas).</p>
                        {msg && <p role="status" className={`text-xs mt-1 ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{msg.t}</p>}
                    </div>
                    <button onClick={descargar} disabled={descargando}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-primary text-brand-primary text-sm hover:bg-brand-primary hover:text-white transition disabled:opacity-50">
                        <Download size={15} /> {descargando ? 'Preparando...' : 'Descargar'}
                    </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-brand-soft">
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-red-600 dark:text-red-400">Eliminar mi cuenta</p>
                        <p className="text-xs text-brand-muted">Borra tu cuenta y todos tus datos de forma definitiva.</p>
                    </div>
                    <button onClick={() => setEliminando(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 text-sm hover:bg-red-50 dark:hover:bg-red-950/30 transition">
                        <Trash2 size={15} /> Eliminar cuenta
                    </button>
                </div>
            </div>
            {eliminando && <EliminarModal onClose={() => setEliminando(false)} />}
        </section>
    );
};
