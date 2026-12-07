
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useLogin } from './useLogin';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { tomarMotivoCierre } from '../../auth/session';
import api from '../../services/api';
import { ReenviarCorreo } from '../../components/auth/ReenviarCorreo';

const Login = () => {
    const { values, errors, sinConfirmar, handleChange, handleLogin } = useLogin();
    // Aviso de por qué se cerró la sesión (inactividad o token vencido); se muestra una vez
    const [motivo] = useState(tomarMotivoCierre);
    return (
        <AuthLayout title="Bienvenido de nuevo" subtitle="Ingresa para ver el resumen de las finanzas de tu hogar.">
            {motivo && (
                <div role="status" className="mb-6 p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 text-sm">
                    {motivo}
                </div>
            )}
            {sinConfirmar && (
                <div role="alert" className="mb-6 p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 text-sm">
                    <p>Tu cuenta aún no está confirmada. Abre el enlace que enviamos a <strong>{sinConfirmar}</strong>.</p>
                    <ReenviarCorreo className="mt-2" texto="Enviar un nuevo enlace"
                        onReenviar={() => api.post('/reenviar-verificacion', { email: sinConfirmar })} />
                </div>
            )}
            {/* 2. Añadir el onSubmit al formulario */}
            <form onSubmit={handleLogin} className="space-y-6">
                <Input 
                    label="Correo electrónico" 
                    name="email" // Importante: el name debe coincidir con el estado
                    type="email" 
                    value={values.email}
                    onChange={handleChange}
                    error={errors.email}
                />
                <Input 
                    label="Contraseña" 
                    type="password" 
                    name="password"
                    showForgotPassword={false} // Activado para el Login
                    onChange={handleChange}
                />
                <div className="flex justify-end mt-2">
                    <Link 
                    to="/recuperar-contrasena" 
                    /* CAMBIO: text-[#4a7c59] -> text-brand-primary */
                    className="text-xs font-bold text-brand-primary hover:underline"
                    >
                        ¿Olvidaste tu contraseña?
                    </Link>
                </div>

                <Button type="submit">
                    Iniciar sesión →
                </Button>

                <p className="text-center text-sm text-brand-muted mt-8 font-medium">
                    ¿No tienes una cuenta? 
                    {/* CAMBIO: text-green-700 -> text-brand-primary */}
                    <Link to="/register" className="text-brand-primary font-bold hover:underline"> Regístrate gratis</Link>
                </p>
                <p className="text-center text-xs text-brand-subtle">
                    <Link to="/terminos" className="hover:underline">Términos del Servicio</Link>
                    {' · '}
                    <Link to="/privacidad" className="hover:underline">Política de Privacidad</Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Login;