// src/pages/RecuperarContrasena/RestablecerContrasena.jsx
// Paso 2: destino del enlace del correo. Comprueba el enlace y permite elegir la nueva contraseña.
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import api from '../../api/axios';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';

const inputCls = `w-full pl-4 pr-11 py-3.5 bg-brand-surface/60 text-brand-text placeholder:text-brand-subtle border border-brand-border
    rounded-xl outline-none transition-all focus:border-brand-primary focus:bg-brand-surface shadow-sm`;

const CampoClave = ({ id, label, value, onChange, error }) => {
    const [ver, setVer] = useState(false);
    return (
        <div className="w-full text-left">
            <label htmlFor={id} className="block text-sm font-bold text-brand-text mb-1.5">{label}</label>
            <div className="relative">
                <input id={id} type={ver ? 'text' : 'password'} value={value} onChange={onChange}
                    autoComplete="new-password" className={inputCls} required />
                <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-text">
                    {ver ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {error && <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-bold">{error[0]}</p>}
        </div>
    );
};

const RestablecerContrasena = () => {
    const [params] = useSearchParams();
    const token = params.get('token');
    const [estado, setEstado] = useState(token ? 'validando' : 'invalido'); // validando | formulario | listo | invalido
    const [correo, setCorreo] = useState(null);
    const [mensaje, setMensaje] = useState(token ? null : 'El enlace está incompleto.');
    const [form, setForm] = useState({ password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [guardando, setGuardando] = useState(false);
    const validado = useRef(false); // en modo estricto React monta dos veces

    useEffect(() => {
        if (!token || validado.current) return;
        validado.current = true;
        api.post('/restablecer-contrasena/validar', { token }, { _sinRedireccion: true })
            .then(({ data }) => { setCorreo(data.email); setEstado('formulario'); })
            .catch((e) => {
                setEstado('invalido');
                setMensaje(e.response?.data?.message || 'El enlace no es válido o ya venció.');
            });
    }, [token]);

    const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({}); };
    const fuerza = form.password.length >= 12 ? 'buena' : form.password.length >= 8 ? 'aceptable' : form.password ? 'corta' : null;

    const guardar = async (e) => {
        e.preventDefault();
        if (form.password !== form.password_confirmation) {
            return setErrors({ password_confirmation: ['Las contraseñas no coinciden.'] });
        }
        setGuardando(true);
        try {
            await api.post('/restablecer-contrasena', { token, ...form }, { _sinRedireccion: true });
            // Todas las sesiones se cerraron en el servidor: se limpia también la de este navegador
            localStorage.removeItem('token');
            localStorage.removeItem('user_data');
            setEstado('listo');
        } catch (err) {
            if (err.response?.data?.code === 'enlace_invalido') {
                setEstado('invalido');
                setMensaje(err.response.data.message);
            } else if (err.response?.status === 422) {
                setErrors(err.response.data.errors || {});
            } else {
                setErrors({ password: ['No se pudo guardar. Intenta de nuevo.'] });
            }
        } finally {
            setGuardando(false);
        }
    };

    return (
        <AuthLayout title="Nueva contraseña" subtitle={estado === 'formulario' ? `Cuenta: ${correo}` : ''}>
            {estado === 'validando' && (
                <p role="status" className="flex items-center gap-2 text-brand-muted"><Loader2 size={18} className="animate-spin" /> Comprobando el enlace…</p>
            )}

            {estado === 'formulario' && (
                <form onSubmit={guardar} className="space-y-5">
                    <div>
                        <CampoClave id="rc-nueva" label="Nueva contraseña" value={form.password} onChange={set('password')} error={errors.password} />
                        {fuerza && (
                            <p className={`text-xs mt-1.5 ${fuerza === 'corta' ? 'text-red-500' : fuerza === 'aceptable' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                {fuerza === 'corta' ? 'Mínimo 8 caracteres' : fuerza === 'aceptable' ? 'Aceptable · con 12 o más caracteres es más segura' : 'Buena longitud'}
                            </p>
                        )}
                    </div>
                    <CampoClave id="rc-repetir" label="Repite la nueva contraseña" value={form.password_confirmation}
                        onChange={set('password_confirmation')} error={errors.password_confirmation} />
                    <p className="text-xs text-brand-subtle">Al guardarla se cerrarán tus sesiones abiertas en todos los dispositivos.</p>
                    <Button type="submit" disabled={guardando || form.password.length < 8}>
                        {guardando ? 'Guardando...' : 'Guardar nueva contraseña →'}
                    </Button>
                </form>
            )}

            {estado === 'listo' && (
                <div role="status" className="flex flex-col items-start gap-4">
                    <CheckCircle2 size={44} className="text-emerald-600 dark:text-emerald-400" />
                    <p className="text-lg font-bold text-brand-text">¡Contraseña actualizada!</p>
                    <p className="text-brand-muted">Ya puedes iniciar sesión con tu nueva contraseña.</p>
                    <Link to="/" className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-semibold hover:opacity-90 transition">
                        Iniciar sesión
                    </Link>
                </div>
            )}

            {estado === 'invalido' && (
                <div role="alert" className="flex flex-col items-start gap-4">
                    <XCircle size={44} className="text-red-500" />
                    <p className="text-lg font-bold text-brand-text">No pudimos usar este enlace</p>
                    <p className="text-brand-muted">{mensaje}</p>
                    <Link to="/recuperar-contrasena" className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-semibold hover:opacity-90 transition">
                        Pedir un enlace nuevo
                    </Link>
                    <Link to="/" className="text-sm text-brand-primary font-bold hover:underline">Volver a iniciar sesión</Link>
                </div>
            )}
        </AuthLayout>
    );
};

export default RestablecerContrasena;
