// src/components/layout/AuthLayout.jsx
import { PieChart, Target, CreditCard } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { PreviewCard } from '../ui/PreviewCard';
import { ThemeToggle } from '../ui/ThemeTooggle';

export const AuthLayout = ({ children, title, subtitle, isRegister = false }) => (
    /* 1. bg-brand-panel en el padre para que no se vea blanco al scrollear */
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-panel font-sans">
        
        {/* Lado Izquierdo */}
        <div className="hidden md:flex md:w-[55%] bg-brand-panel px-10 py-8 xl:px-16 xl:py-12 flex-col text-white md:sticky md:top-0 md:h-screen overflow-hidden">
            <Logo size={40} conTexto className="shrink-0" />

            {/* Tarjeta de muestra: se escala según la ALTURA de la pantalla para no cortarse
                (transform no reduce el espacio que ocupa) y se oculta si la pantalla es muy baja */}
            <div className="flex-1 min-h-0 flex items-center justify-center py-6 [@media(max-height:640px)]:hidden">
                <div className="w-full max-w-md px-10 origin-center transition-transform duration-500
                    scale-[0.6] lg:scale-[0.7]
                    [@media(min-height:760px)]:lg:scale-[0.8]
                    [@media(min-height:860px)]:lg:scale-90
                    [@media(min-height:960px)]:lg:scale-100">
                    <PreviewCard />
                </div>
            </div>

            <div className="mt-auto shrink-0">
                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-6 xl:mb-8">
                    {isRegister ? "Organiza el dinero de tu hogar en un solo lugar." : "Toma el control de las finanzas de tu hogar."}
                </h1>
                {/* Lo que la plataforma hace hoy (sin cifras inventadas) */}
                <ul className="grid grid-cols-3 gap-4 xl:gap-6">
                    {[
                        { icon: PieChart, titulo: 'Presupuestos', texto: 'Por categorías y con plantillas reutilizables' },
                        { icon: Target, titulo: 'Metas', texto: 'Predicción de cuánto y cuándo vas a ahorrar' },
                        { icon: CreditCard, titulo: 'Deudas', texto: 'Tabla de amortización y pagos desde tus gastos' },
                    ].map(({ icon: Icon, titulo, texto }) => (
                        <li key={titulo} className="flex flex-col gap-2 min-w-0">
                            <div className="bg-white/10 p-2.5 rounded-full w-fit"><Icon size={18} /></div>
                            <p className="font-bold leading-tight">{titulo}</p>
                            <p className="text-gray-400 text-xs leading-snug">{texto}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Lado Derecho: Aquí se mantiene el fondo crema */}
        <div className="w-full md:w-[45%] flex items-center justify-center p-8 lg:p-16 bg-brand-bg relative">
            
            {/* --- AQUÍ INSERTAMOS EL BOTÓN --- */}
            <div className="absolute top-8 right-8">
                <ThemeToggle />
            </div>

            <div className="max-w-md w-full">
                <h2 className="text-4xl font-bold text-brand-text mb-2">{title}</h2>
                <p className="text-brand-muted mb-8">{subtitle}</p>
                {children}
            </div>
        </div>
    </div>
);