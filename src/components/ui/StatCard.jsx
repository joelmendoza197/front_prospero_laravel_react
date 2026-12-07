// src/components/ui/StatCard.jsx
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { fmtMoney } from '../dashboard/format';
import { Skeleton } from './Skeleton';

export const EjemploBadge = () => (
    <span
        title="Datos de ejemplo: este módulo aún no está construido"
        className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-brand-soft text-brand-muted"
    >
        Ejemplo
    </span>
);

/**
 * Tarjeta de indicador con variación respecto al mes anterior.
 *
 * - variacion: número (%), 0 = se mantuvo, null = sin base de comparación (mes anterior en 0).
 * - invertir:  true cuando BAJAR es bueno (gastos, deudas): baja = verde, sube = rojo.
 */
export const StatCard = ({ title, amount, variacion, invertir = false, ejemplo = false, footer, loading = false }) => {
    let chip;
    if (variacion === null || variacion === undefined) {
        chip = { cls: 'text-brand-muted bg-brand-soft', icon: null, text: 'Sin datos previos' };
    } else if (variacion === 0) {
        chip = { cls: 'text-brand-muted bg-brand-soft', icon: Minus, text: '0%' };
    } else {
        const sube = variacion > 0;
        const bueno = invertir ? !sube : sube;
        chip = {
            cls: bueno
                ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-950/40'
                : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40',
            icon: sube ? ArrowUpRight : ArrowDownRight,
            text: `${sube ? '+' : ''}${variacion.toLocaleString('es-EC', { maximumFractionDigits: 1 })}%`,
        };
    }
    const Icon = chip.icon;

    return (
        <div className="p-6 rounded-2xl shadow-sm border border-brand-border bg-brand-surface flex flex-col gap-2 min-w-0">
            <span className="text-sm font-medium text-brand-muted truncate">{title}</span>

            {loading ? (
                <Skeleton className="h-8 w-32" />
            ) : (
                <span className="text-2xl font-bold text-brand-text tabular-nums truncate">{fmtMoney(amount)}</span>
            )}

            <div className="flex items-center gap-2 flex-wrap">
                {!loading && (
                    <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${chip.cls}`}>
                        {Icon && <Icon size={12} strokeWidth={3} />}
                        {chip.text}
                    </span>
                )}
                <span className="text-[11px] text-brand-subtle">{footer ?? 'vs. mes anterior'}</span>
                {ejemplo && <EjemploBadge />}
            </div>
        </div>
    );
};
