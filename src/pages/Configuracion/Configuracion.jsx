// src/pages/Configuracion/Configuracion.jsx
import { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, Check, Eye, EyeOff } from 'lucide-react';
import { perfilService } from '../../services/perfilService';
import { actualizarUsuario } from '../../auth/session';
import { useUsuario } from '../../hooks/useUsuario';
import { Avatar } from '../../components/ui/Avatar';
import { ReenviarCorreo } from '../../components/auth/ReenviarCorreo';
import { PrivacidadDatos } from './PrivacidadDatos';

const inputCls = `w-full px-4 py-2.5 rounded-xl border border-brand-soft bg-brand-bg text-brand-text text-sm
    focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-60`;
const labelCls = 'block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5';
const cardCls = 'bg-brand-surface border border-brand-soft rounded-2xl shadow p-6';

const LADO = 512; // la foto se guarda cuadrada de 512 px

/**
 * Recorta al centro y reduce la imagen en el navegador (el servidor no puede redimensionar
 * y acepta hasta 2 MB). Devuelve un archivo WEBP (o JPEG si el navegador no soporta WEBP).
 */
const prepararImagen = (archivo) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
        const lado = Math.min(img.width, img.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = Math.min(LADO, lado);
        canvas.getContext('2d').drawImage(
            img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, canvas.width, canvas.height,
        );
        URL.revokeObjectURL(url);
        const crear = (tipo, ext) => canvas.toBlob((blob) => {
            if (blob && blob.type === tipo) resolve(new File([blob], `avatar.${ext}`, { type: tipo }));
            else if (tipo === 'image/webp') crear('image/jpeg', 'jpg');
            else reject(new Error('No se pudo procesar la imagen.'));
        }, tipo, 0.9);
        crear('image/webp', 'webp');
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('El archivo no es una imagen válida.')); };
    img.src = url;
});

const errorDe = (e) => e.response?.data?.message || 'No se pudo guardar.';

const Aviso = ({ ok, children }) => children ? (
    <p role="status" className={`text-sm flex items-center gap-1.5 ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
        {ok && <Check size={15} />}{children}
    </p>
) : null;

/* Foto de perfil ------------------------------------------------------------------ */
const FotoPerfil = ({ usuario }) => {
    const input = useRef(null);
    const [subiendo, setSubiendo] = useState(false);
    const [msg, setMsg] = useState(null);

    const elegir = async (e) => {
        const archivo = e.target.files?.[0];
        e.target.value = ''; // permite volver a elegir el mismo archivo
        if (!archivo) return;
        if (!archivo.type.startsWith('image/')) return setMsg({ ok: false, t: 'Elige un archivo de imagen (JPG, PNG o WEBP).' });

        setSubiendo(true); setMsg(null);
        try {
            const lista = await prepararImagen(archivo);
            const { data } = await perfilService.subirAvatar(lista);
            actualizarUsuario(data);
            setMsg({ ok: true, t: 'Foto actualizada.' });
        } catch (err) {
            setMsg({ ok: false, t: err.response ? errorDe(err) : err.message });
        } finally {
            setSubiendo(false);
        }
    };

    const quitar = async () => {
        if (!window.confirm('¿Quitar tu foto de perfil?')) return;
        setSubiendo(true); setMsg(null);
        try {
            const { data } = await perfilService.eliminarAvatar();
            actualizarUsuario(data);
            setMsg({ ok: true, t: 'Foto eliminada.' });
        } catch (err) {
            setMsg({ ok: false, t: errorDe(err) });
        } finally {
            setSubiendo(false);
        }
    };

    return (
        <section className={cardCls} aria-labelledby="titulo-foto">
            <h2 id="titulo-foto" className="font-bold text-brand-text mb-4">Foto de perfil</h2>
            <div className="flex flex-wrap items-center gap-6">
                <div className={`relative ${subiendo ? 'opacity-60' : ''}`}>
                    <Avatar usuario={usuario} size={96} />
                    <button onClick={() => input.current?.click()} disabled={subiendo} title="Cambiar foto" aria-label="Cambiar foto"
                        className="absolute -bottom-1 -right-1 p-2 rounded-full bg-brand-primary text-white shadow-lg hover:opacity-90 transition border-2 border-brand-surface">
                        <Camera size={15} />
                    </button>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => input.current?.click()} disabled={subiendo}
                            className="px-4 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                            {subiendo ? 'Procesando...' : usuario?.avatar ? 'Cambiar foto' : 'Subir foto'}
                        </button>
                        {usuario?.avatar && (
                            <button onClick={quitar} disabled={subiendo}
                                className="px-4 py-2 rounded-xl border border-brand-soft text-sm text-brand-muted hover:text-red-500 hover:border-red-300 transition flex items-center gap-1.5 disabled:opacity-50">
                                <Trash2 size={14} /> Quitar
                            </button>
                        )}
                    </div>
                    <p className="text-xs text-brand-subtle">JPG, PNG o WEBP. Se recorta cuadrada automáticamente.</p>
                    <Aviso ok={msg?.ok}>{msg?.t}</Aviso>
                </div>
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={elegir} className="hidden" />
            </div>
        </section>
    );
};

/* Datos personales ---------------------------------------------------------------- */
const DatosPersonales = ({ usuario }) => {
    const inicial = { name: usuario?.name ?? '', household_name: usuario?.household_name ?? '', email: usuario?.email ?? '' };
    const [form, setForm] = useState(inicial);
    const [errors, setErrors] = useState({});
    const [guardando, setGuardando] = useState(false);
    const [msg, setMsg] = useState(null);

    // Datos frescos del servidor al entrar
    useEffect(() => {
        perfilService.get().then(({ data }) => {
            actualizarUsuario(data);
            setForm({ name: data.name ?? '', household_name: data.household_name ?? '', email: data.email ?? '' });
        }).catch(() => {});
    }, []);

    const cambio = form.name !== (usuario?.name ?? '') || form.household_name !== (usuario?.household_name ?? '') || form.email !== (usuario?.email ?? '');
    const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: null }); setMsg(null); };

    const guardar = async (e) => {
        e.preventDefault();
        setGuardando(true); setMsg(null);
        try {
            const { data } = await perfilService.update(form);
            actualizarUsuario(data.user);
            // El correo no cambia hasta confirmarlo: el campo vuelve al correo actual
            setForm({ name: data.user.name ?? '', household_name: data.user.household_name ?? '', email: data.user.email ?? '' });
            setMsg({ ok: true, t: data.message });
        } catch (err) {
            if (err.response?.status === 422) setErrors(err.response.data.errors || {});
            else setMsg({ ok: false, t: errorDe(err) });
        } finally {
            setGuardando(false);
        }
    };

    const err = (k) => errors[k] && <p className="text-red-500 text-xs mt-1">{errors[k][0]}</p>;

    const cancelarCambio = async () => {
        try {
            const { data } = await perfilService.cancelarCambioCorreo();
            actualizarUsuario(data);
            setMsg({ ok: true, t: 'Cambio de correo cancelado.' });
        } catch (e) {
            setMsg({ ok: false, t: errorDe(e) });
        }
    };

    return (
        <section className={cardCls} aria-labelledby="titulo-datos">
            <h2 id="titulo-datos" className="font-bold text-brand-text mb-4">Datos personales</h2>
            <form onSubmit={guardar} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls} htmlFor="cfg-nombre">Nombre</label>
                        <input id="cfg-nombre" value={form.name} onChange={set('name')} className={inputCls} autoComplete="name" />
                        {err('name')}
                    </div>
                    <div>
                        <label className={labelCls} htmlFor="cfg-hogar">Nombre del hogar</label>
                        <input id="cfg-hogar" value={form.household_name} onChange={set('household_name')} className={inputCls} placeholder="Ej: Martínez" />
                        <p className="text-[11px] text-brand-subtle mt-1">Se muestra en el menú como «Familia {form.household_name || '…'}».</p>
                        {err('household_name')}
                    </div>
                </div>
                <div>
                    <label className={labelCls} htmlFor="cfg-email">Correo electrónico</label>
                    <input id="cfg-email" type="email" value={form.email} onChange={set('email')} className={inputCls} autoComplete="email" />
                    <p className="text-[11px] text-brand-subtle mt-1">
                        Es el correo con el que inicias sesión. Si lo cambias, te enviaremos un enlace al nuevo correo para confirmarlo.
                    </p>
                    {err('email')}
                    {usuario?.pending_email && (
                        <div role="status" className="mt-3 p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 text-sm">
                            <p>
                                Cambio pendiente a <strong>{usuario.pending_email}</strong>. Abre el enlace que te enviamos
                                para aplicarlo; mientras tanto sigues usando tu correo actual.
                            </p>
                            <div className="flex flex-wrap items-start gap-x-6 gap-y-2 mt-2">
                                <ReenviarCorreo onReenviar={perfilService.reenviarCambioCorreo} />
                                <button type="button" onClick={cancelarCambio} className="text-sm font-bold text-brand-muted hover:text-red-500 hover:underline">
                                    Cancelar cambio
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex items-center justify-end gap-4">
                    <Aviso ok={msg?.ok}>{msg?.t}</Aviso>
                    <button type="submit" disabled={guardando || !cambio}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        {guardando ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                </div>
            </form>
        </section>
    );
};

/* Contraseña ---------------------------------------------------------------------- */
const CampoClave = ({ id, label, value, onChange, error, autoComplete }) => {
    const [ver, setVer] = useState(false);
    return (
        <div>
            <label className={labelCls} htmlFor={id}>{label}</label>
            <div className="relative">
                <input id={id} type={ver ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete}
                    className={`${inputCls} pr-10`} />
                <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-text">
                    {ver ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error[0]}</p>}
        </div>
    );
};

const CambiarClave = () => {
    const vacio = { password_actual: '', password: '', password_confirmation: '' };
    const [form, setForm] = useState(vacio);
    const [errors, setErrors] = useState({});
    const [guardando, setGuardando] = useState(false);
    const [msg, setMsg] = useState(null);

    const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: null }); setMsg(null); };
    const completo = form.password_actual && form.password && form.password_confirmation;

    const guardar = async (e) => {
        e.preventDefault();
        if (form.password !== form.password_confirmation) {
            return setErrors({ password_confirmation: ['Las contraseñas no coinciden.'] });
        }
        setGuardando(true); setMsg(null);
        try {
            await perfilService.cambiarPassword(form);
            setForm(vacio);
            setMsg({ ok: true, t: 'Contraseña actualizada. Se cerraron tus sesiones en otros dispositivos.' });
        } catch (err) {
            if (err.response?.status === 422) setErrors(err.response.data.errors || {});
            else setMsg({ ok: false, t: errorDe(err) });
        } finally {
            setGuardando(false);
        }
    };

    return (
        <section className={cardCls} aria-labelledby="titulo-clave">
            <h2 id="titulo-clave" className="font-bold text-brand-text mb-1">Contraseña</h2>
            <p className="text-xs text-brand-muted mb-4">Al cambiarla se cierran tus sesiones en otros dispositivos.</p>
            <form onSubmit={guardar} className="flex flex-col gap-4">
                <CampoClave id="cfg-actual" label="Contraseña actual" value={form.password_actual} onChange={set('password_actual')}
                    error={errors.password_actual} autoComplete="current-password" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <CampoClave id="cfg-nueva" label="Nueva contraseña" value={form.password} onChange={set('password')}
                        error={errors.password} autoComplete="new-password" />
                    <CampoClave id="cfg-confirmar" label="Repite la nueva contraseña" value={form.password_confirmation}
                        onChange={set('password_confirmation')} error={errors.password_confirmation} autoComplete="new-password" />
                </div>
                <p className="text-[11px] text-brand-subtle -mt-2">Mínimo 8 caracteres, con al menos una letra y un número.</p>
                <div className="flex items-center justify-end gap-4">
                    <Aviso ok={msg?.ok}>{msg?.t}</Aviso>
                    <button type="submit" disabled={guardando || !completo}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        {guardando ? 'Guardando...' : 'Cambiar contraseña'}
                    </button>
                </div>
            </form>
        </section>
    );
};

const Configuracion = () => {
    const usuario = useUsuario();
    return (
        <div className="flex-1 p-8 bg-brand-bg transition-colors duration-500">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-text">Configuración</h1>
                <p className="text-brand-muted text-sm">Tus datos personales, tu foto y tu contraseña</p>
            </header>
            <div className="max-w-3xl flex flex-col gap-6">
                <FotoPerfil usuario={usuario} />
                <DatosPersonales usuario={usuario} />
                <CambiarClave />
                <PrivacidadDatos />
            </div>
        </div>
    );
};

export default Configuracion;
