// src/pages/Legal/DocumentoLegal.jsx — página de lectura para Términos y Privacidad
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { ThemeToggle } from '../../components/ui/ThemeTooggle';
import { TERMINOS, PRIVACIDAD, LEGAL_FECHA, LEGAL_VERSION } from './legal';

const Seccion = ({ s }) => (
    <section className="mb-8">
        <h2 className="text-lg font-bold text-brand-text mb-3">{s.titulo}</h2>
        {s.parrafos?.map((p, i) => <p key={i} className="text-brand-muted leading-relaxed mb-3">{p}</p>)}
        {s.lista && (
            <ul className="list-disc pl-6 flex flex-col gap-2 mb-3 marker:text-brand-primary">
                {s.lista.map((l, i) => <li key={i} className="text-brand-muted leading-relaxed">{l}</li>)}
            </ul>
        )}
        {s.parrafos2?.map((p, i) => <p key={i} className="text-brand-muted leading-relaxed mb-3">{p}</p>)}
    </section>
);

const DocumentoLegal = ({ tipo }) => {
    const navigate = useNavigate();
    const esTerminos = tipo === 'terminos';
    const secciones = esTerminos ? TERMINOS : PRIVACIDAD;

    return (
        <div className="min-h-screen bg-brand-bg">
            <header className="sticky top-0 z-10 bg-brand-bg/90 backdrop-blur border-b border-brand-border">
                <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" aria-label="Ir al inicio"><Logo size={36} conTexto textoClassName="text-brand-text text-base" /></Link>
                    <ThemeToggle />
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 py-10">
                <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
                    className="flex items-center gap-1.5 text-sm text-brand-primary font-semibold hover:underline mb-6">
                    <ArrowLeft size={16} /> Volver
                </button>

                <h1 className="text-3xl font-bold text-brand-text mb-2">
                    {esTerminos ? 'Términos del Servicio' : 'Política de Privacidad'}
                </h1>
                <p className="text-sm text-brand-subtle mb-8">Última actualización: {LEGAL_FECHA} · versión {LEGAL_VERSION}</p>

                {secciones.map((s) => <Seccion key={s.titulo} s={s} />)}

                <nav className="mt-12 pt-6 border-t border-brand-border flex flex-wrap gap-6 text-sm">
                    <Link to={esTerminos ? '/privacidad' : '/terminos'} className="text-brand-primary font-semibold hover:underline">
                        {esTerminos ? 'Política de Privacidad →' : 'Términos del Servicio →'}
                    </Link>
                </nav>
            </main>
        </div>
    );
};

export default DocumentoLegal;
