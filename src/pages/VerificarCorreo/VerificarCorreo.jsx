// src/pages/VerificarCorreo/VerificarCorreo.jsx
// Destino del enlace que llega por correo: confirma un registro o un cambio de correo.
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { haySesion, actualizarUsuario } from '../../auth/session';
import { AuthLayout } from '../../components/layout/AuthLayout';

const VerificarCorreo = () => {
    const [params] = useSearchParams();
    const token = params.get('token');
    const [estado, setEstado] = useState(token ? 'cargando' : 'error'); // cargando | ok | error
    const [resultado, setResultado] = useState(null);
    const [mensaje, setMensaje] = useState(token ? null : 'El enlace está incompleto.');
    const enviado = useRef(false); // en modo estricto React monta dos veces: confirmar una sola

    useEffect(() => {
        if (!token || enviado.current) return;
        enviado.current = true;
        api.post('/verificar-correo', { token }, { _sinRedireccion: true })
            .then(async ({ data }) => {
                setResultado(data);
                setEstado('ok');
                // Si confirmó un cambio con la sesión abierta, refrescar los datos del menú
                if (data.tipo === 'cambio' && haySesion()) {
                    try { actualizarUsuario((await api.get('/perfil')).data); } catch { /* sin efecto */ }
                }
            })
            .catch((e) => {
                setEstado('error');
                setMensaje(e.response?.status === 429
                    ? 'Demasiados intentos. Espera un minuto y vuelve a abrir el enlace.'
                    : e.response?.data?.message || 'No se pudo confirmar el correo.');
            });
    }, [token]);

    const esCambio = resultado?.tipo === 'cambio';
    const conSesion = haySesion();

    return (
        <AuthLayout title="Confirmación de correo" subtitle="">
            <div className="flex flex-col items-start gap-4" role="status" aria-live="polite">
                {estado === 'cargando' && (
                    <p className="flex items-center gap-2 text-brand-muted"><Loader2 size={18} className="animate-spin" /> Confirmando tu correo…</p>
                )}

                {estado === 'ok' && (
                    <>
                        <CheckCircle2 size={44} className="text-emerald-600 dark:text-emerald-400" />
                        <p className="text-lg font-bold text-brand-text">
                            {esCambio ? '¡Correo actualizado!' : '¡Tu cuenta está activa!'}
                        </p>
                        <p className="text-brand-muted">
                            {esCambio
                                ? <>Desde ahora inicias sesión con <strong className="text-brand-text">{resultado.email}</strong>.</>
                                : <>Confirmamos <strong className="text-brand-text">{resultado.email}</strong>. Ya puedes iniciar sesión.</>}
                        </p>
                        <Link to={conSesion ? (esCambio ? '/settings' : '/dashboard') : '/'}
                            className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-semibold hover:opacity-90 transition">
                            {conSesion ? (esCambio ? 'Volver a Configuración' : 'Ir al inicio') : 'Iniciar sesión'}
                        </Link>
                    </>
                )}

                {estado === 'error' && (
                    <>
                        <XCircle size={44} className="text-red-500" />
                        <p className="text-lg font-bold text-brand-text">No pudimos confirmar tu correo</p>
                        <p className="text-brand-muted">{mensaje}</p>
                        <p className="text-sm text-brand-subtle">
                            {conSesion
                                ? 'Puedes pedir un enlace nuevo desde Configuración.'
                                : 'Inicia sesión con tu correo: si la cuenta no está confirmada, podrás pedir un enlace nuevo.'}
                        </p>
                        <Link to={conSesion ? '/settings' : '/'}
                            className="mt-2 px-5 py-2.5 rounded-xl border border-brand-primary text-brand-primary font-semibold hover:bg-brand-primary hover:text-white transition">
                            {conSesion ? 'Ir a Configuración' : 'Ir al inicio de sesión'}
                        </Link>
                    </>
                )}
            </div>
        </AuthLayout>
    );
};

export default VerificarCorreo;
