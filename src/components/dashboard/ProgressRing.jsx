// src/components/dashboard/ProgressRing.jsx
// Anillo de progreso: un solo valor contra un 100%. El riel usa el mismo tono con baja opacidad.
export const ProgressRing = ({ porcentaje = 0, size = 88, stroke = 9 }) => {
    const p = Math.max(0, Math.min(100, porcentaje));
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;

    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}
            role="img" aria-label={`Avance ${p.toFixed(0)}%`}>
            <svg width={size} height={size} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke}
                    className="stroke-brand-primary/15" />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke}
                    strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)}
                    className="stroke-brand-primary transition-[stroke-dashoffset] duration-700" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-brand-text tabular-nums">
                {p.toFixed(0)}%
            </span>
        </div>
    );
};
