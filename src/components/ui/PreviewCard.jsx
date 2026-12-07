// src/components/ui/PreviewCard.jsx
// Vista de ejemplo del login: muestra funciones reales de la plataforma (plan por categorías,
// pago de deuda desde Gastos y avance de una meta). Los montos son ilustrativos y se marcan como "Ejemplo".
import { CheckCircle2, Target, PiggyBank } from 'lucide-react';

const CATEGORIAS = [
    { nombre: 'Arriendo', usado: 100, saldo: '$0' },
    { nombre: 'Comida', usado: 72, saldo: '$84' },
    { nombre: 'Servicios', usado: 55, saldo: '$54' },
    { nombre: 'Ahorros', usado: 40, saldo: '$126', ahorro: true },
];

export const PreviewCard = () => (
    <div className="relative w-full max-w-lg mx-auto" aria-label="Vista de ejemplo de la plataforma">
        {/* Tarjeta principal: un plan de presupuesto */}
        <div className="bg-brand-bg rounded-[2rem] p-8 shadow-2xl border border-brand-border">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <p className="text-brand-subtle text-xs font-medium">Presupuesto · Diciembre</p>
                    <h4 className="text-brand-text font-bold text-lg">Plan Hogar</h4>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-brand-soft text-brand-muted">
                    Ejemplo
                </span>
            </div>

            {/* Saldo por categoría */}
            <ul className="flex flex-col gap-4">
                {CATEGORIAS.map((c) => (
                    <li key={c.nombre}>
                        <div className="flex justify-between text-sm mb-1.5">
                            <span className="text-brand-text font-medium flex items-center gap-1.5">
                                {c.ahorro && <PiggyBank size={14} className="text-brand-primary" />}{c.nombre}
                            </span>
                            <span className="text-brand-muted tabular-nums">saldo {c.saldo}</span>
                        </div>
                        <div className="h-2 rounded-full bg-brand-primary/15 overflow-hidden">
                            <div className="h-full rounded-full bg-brand-primary" style={{ width: `${c.usado}%` }} />
                        </div>
                    </li>
                ))}
            </ul>
        </div>

        {/* Pago de deuda registrado desde Gastos */}
        <div className="absolute -top-6 -right-6 bg-brand-surface py-3 px-4 rounded-2xl shadow-xl border border-brand-border flex items-center gap-3 motion-safe:animate-bounce-slow">
            <div className="bg-brand-soft p-2 rounded-full text-brand-primary">
                <CheckCircle2 size={20} />
            </div>
            <div>
                <p className="text-[10px] text-brand-subtle font-bold leading-none mb-0.5">Cuota 6 de 12 pagada</p>
                <p className="text-sm font-black text-brand-text">Tarjeta de crédito</p>
            </div>
        </div>

        {/* Avance de una meta */}
        <div className="absolute -bottom-8 -left-8 bg-brand-surface p-4 rounded-2xl shadow-2xl border border-brand-border flex items-center gap-3 w-64">
            <div className="bg-brand-primary p-2.5 rounded-2xl text-white">
                <Target size={22} />
            </div>
            <div className="flex-1">
                <p className="text-[10px] text-brand-subtle font-bold leading-none mb-1">Meta: Fondo de emergencia</p>
                <p className="text-sm font-black text-brand-text whitespace-nowrap">65 % · faltan 7 meses</p>
                <div className="w-full bg-brand-border h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-brand-primary h-full w-[65%] rounded-full" />
                </div>
            </div>
        </div>
    </div>
);
