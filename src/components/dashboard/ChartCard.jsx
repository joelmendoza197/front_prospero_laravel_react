// src/components/dashboard/ChartCard.jsx
import { EjemploBadge } from '../ui/StatCard';
import { fmtMoney } from './format';

export const ChartCard = ({ title, subtitle, ejemplo = false, aside, children }) => (
    <div className="p-6 rounded-2xl shadow-sm border border-brand-border bg-brand-surface flex flex-col gap-4 min-w-0">
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-brand-text truncate">{title}</h3>
                    {ejemplo && <EjemploBadge />}
                </div>
                {subtitle && <p className="text-xs text-brand-muted mt-0.5">{subtitle}</p>}
            </div>
            {aside}
        </div>
        {children}
    </div>
);

// Tooltip con los colores del tema (HTML, así que sí acepta clases de Tailwind)
export const ChartTooltip = ({ active, payload, label, labelFormatter }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border border-brand-border bg-brand-surface px-3 py-2 shadow-lg text-xs">
            {label !== undefined && (
                <p className="text-brand-muted mb-1">{labelFormatter ? labelFormatter(label) : label}</p>
            )}
            {payload.filter((p) => p.value !== null && p.value !== undefined).map((p) => {
                // Pastel: nombre de la porción. Varias series: nombre de la serie.
                const nombre = p.payload?.nombre ?? (payload.length > 1 ? p.name : null);
                return (
                    <p key={p.dataKey ?? p.name} className="flex items-center gap-2 font-semibold text-brand-text tabular-nums">
                        <span className="w-2 h-2 rounded-full" style={{ background: p.payload?.fill ?? p.color }} />
                        {nombre && <span className="font-normal text-brand-muted">{nombre}</span>}
                        {fmtMoney(p.value)}
                    </p>
                );
            })}
        </div>
    );
};

export const EmptyChart = ({ children }) => (
    <div className="h-[260px] flex items-center justify-center text-sm text-brand-subtle text-center px-6">
        {children}
    </div>
);
