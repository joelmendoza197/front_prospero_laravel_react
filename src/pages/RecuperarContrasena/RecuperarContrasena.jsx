// src/pages/RecuperarContrasena/RecuperarContrasena.jsx
// Paso 1: el usuario confirma el correo de su cuenta y recibe un enlace para restablecer la contraseña.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import api from '../../api/axios';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ReenviarCorreo } from '../../components/auth/ReenviarCorreo';

const RecuperarContrasena = () => {
    const [email, setEmail] = useState('');
    const [errors, setErrors] = useState({});
    const [enviando, setEnviando] = useState(false);
    const [enviadoA, setEnviadoA] = useState(null);

    const solicitar = () => api.post('/olvide-contrasena', { email: enviadoA ?? email });

    const enviar = async (e) => {
        e.preventDefault();
        setErrors({});
        setEnviando(true);
        try {
            await solicitar();
            setEnviadoA(email.trim());
        } catch (err) {
            if (err.response?.status === 422) setErrors(err.response.data.errors || {});
            else if (err.response?.status === 429) setErrors({ email: ['Hiciste muchos intentos. Espera un minuto.'] });
            else setErrors({ email: ['No se pudo enviar la solicitud. Intenta de nuevo.'] });
        } finally {
            setEnviando(false);
        }
    };

    if (enviadoA) {
        return (
            <AuthLayout title="Revisa tu correo" subtitle="Te enviamos las instrucciones">
                <div className="flex flex-col gap-4" role="status">
                    <MailCheck size={44} className="text-brand-primary" />
                    <p className="text-brand-text">
                        Si <strong>{enviadoA}</strong> pertenece a una cuenta de Próspero, te llegará un enlace para elegir
                        una nueva contraseña. El enlace vence en 60 minutos.
                    </p>
                    <p className="text-sm text-brand-muted">¿No te llegó? Revisa la carpeta de spam o pide otro.</p>
                    <ReenviarCorreo onReenviar={solicitar} texto="Enviar otro enlace" />
                    <Link to="/" className="mt-4 text-sm text-brand-primary font-bold hover:underline">Volver a iniciar sesión</Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="¿Olvidaste tu contraseña?" subtitle="Escribe el correo de tu cuenta y te enviaremos un enlace para restablecerla.">
            <form onSubmit={enviar} className="space-y-6">
                <Input label="Correo electrónico" name="email" type="email" value={email} autoComplete="email"
                    onChange={(e) => { setEmail(e.target.value); setErrors({}); }} error={errors.email} required />
                <Button type="submit" disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Enviar enlace →'}
                </Button>
                <p className="text-center text-sm text-brand-muted">
                    ¿La recordaste? <Link to="/" className="text-brand-primary font-bold hover:underline">Inicia sesión</Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default RecuperarContrasena;
