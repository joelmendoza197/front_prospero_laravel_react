// src/pages/Register/Register.jsx
import { useState } from 'react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { User, Home as HomeIcon, Mail, Lock, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { MailCheck } from 'lucide-react';
import { ReenviarCorreo } from '../../components/auth/ReenviarCorreo';

const Register = () => {

    // Estado inicial limpio
    const initialFormState = {
        name: '',
        household_name: '',
        email: '',
        password: '',
        password_confirmation: '',
        acepta_terminos: false,
    };
    const [formData, setFormData] = useState(initialFormState);
    const [errors, setErrors] = useState({});
    const [enviadoA, setEnviadoA] = useState(null); // correo al que se mandó la confirmación
    const [falloEnvio, setFalloEnvio] = useState(false); // la cuenta se creó pero el correo no salió
    const [enviando, setEnviando] = useState(false);
    
    
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        setEnviando(true);
        try {
            // La cuenta se crea pendiente: hay que confirmarla desde el correo
            const { data } = await api.post('/register', formData);
            setFormData(initialFormState);
            setEnviadoA(data.email);
            setFalloEnvio(data.correo_enviado === false);
        } catch (err) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors);
            } else {
                setErrors({ email: [err.response?.data?.message || 'No se pudo crear la cuenta. Intenta de nuevo.'] });
            }
        } finally {
            setEnviando(false);
        }
    };

    if (enviadoA) {
        return (
            <AuthLayout isRegister title="Revisa tu correo" subtitle="Falta un paso para activar tu cuenta">
                <div className="flex flex-col gap-4">
                    <MailCheck size={44} className="text-brand-primary" />
                    {falloEnvio ? (
                        <p role="alert" className="p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300 text-sm">
                            Tu cuenta <strong>{enviadoA}</strong> se creó, pero no pudimos enviar el correo de confirmación.
                            Pide otro con el botón de abajo en unos minutos.
                        </p>
                    ) : (
                        <p className="text-brand-text">
                            Te enviamos un enlace de confirmación a <strong>{enviadoA}</strong>.
                            Ábrelo para activar tu cuenta; vence en 24 horas.
                        </p>
                    )}
                    <p className="text-sm text-brand-muted">¿No te llegó? Revisa la carpeta de spam o pide otro.</p>
                    <ReenviarCorreo onReenviar={() => api.post('/reenviar-verificacion', { email: enviadoA })} />
                    <Link to="/" className="mt-4 text-sm text-brand-primary font-bold hover:underline">Volver a iniciar sesión</Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout isRegister title="Crea tu cuenta" subtitle="Comienza a administrar las finanzas de tu hogar hoy">
            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Grid para Nombres */}
                <div className="grid grid-cols-2 gap-4">
                    <Input label="Nombre completo" name="name" placeholder="Juan Pérez" icon={<User size={18}/>} onChange={handleChange} error={errors.name} />
                    <Input label="Nombre del hogar" name="household_name" placeholder="Familia Pérez" icon={<HomeIcon size={18}/>} onChange={handleChange} error={errors.household_name} />
                </div>

                <Input label="Correo electrónico" name="email" type="email" placeholder="tu@email.com" icon={<Mail size={18}/>} onChange={handleChange} error={errors.email} />
                
                <Input label="Contraseña" name="password" type="password" placeholder="Mínimo 8, con letras y números" icon={<Lock size={18}/>} onChange={handleChange} error={errors.password} />
                
                <Input label="Confirmar contraseña" name="password_confirmation" type="password" placeholder="••••••••" icon={<Lock size={18}/>} onChange={handleChange} />

                <div className="flex items-center gap-2">
                    <input id="acepta-terminos" type="checkbox" required checked={formData.acepta_terminos}
                        onChange={(e) => setFormData({ ...formData, acepta_terminos: e.target.checked })}
                        className="w-4 h-4 rounded border-brand-border accent-brand-primary" />
                    <label htmlFor="acepta-terminos" className="text-sm text-brand-muted">
                        Acepto los <Link to="/terminos" target="_blank" className="text-brand-primary font-bold hover:underline">Términos del Servicio</Link> y
                        la <Link to="/privacidad" target="_blank" className="text-brand-primary font-bold hover:underline">Política de Privacidad</Link>
                    </label>
                </div>

                {errors.acepta_terminos && <p className="text-red-600 dark:text-red-400 text-xs font-bold -mt-3">{errors.acepta_terminos[0]}</p>}
                <Button type="submit" disabled={enviando}>
                    {enviando ? 'Creando cuenta...' : 'Crear cuenta →'}
                </Button>


                <p className="text-center text-sm text-brand-muted mt-6">
                    ¿Ya tienes una cuenta?{' '}
                    <Link to="/" className="text-brand-primary font-bold hover:underline">Inicia sesión</Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Register;