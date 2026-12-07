// src/components/ui/Skeleton.jsx
// Bloques de carga con la forma del contenido final. Se adaptan al tema (claro/oscuro)
// y no se animan si el sistema pide reducir el movimiento (motion-safe).

/** Bloque base. */
export const Skeleton = ({ className = '', style }) => (
    <div aria-hidden="true" style={style} className={`rounded-lg bg-brand-border/70 motion-safe:animate-pulse ${className}`} />
);

/** Contenedor accesible: anuncia "Cargando…" a lectores de pantalla una sola vez. */
export const Cargando = ({ children, etiqueta = 'Cargando…', className = '' }) => (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
        <span className="sr-only">{etiqueta}</span>
        {children}
    </div>
);

/** Tarjeta de indicador: título, monto y línea secundaria. */
export const SkeletonStat = ({ className = '' }) => (
    <div className={`p-4 rounded-2xl border border-brand-soft bg-brand-surface shadow ${className}`}>
        <Skeleton className="h-3 w-28 mb-3" />
        <Skeleton className="h-6 w-32" />
    </div>
);

/** Tabla: cabecera y filas con anchos variados para que no parezca una grilla rígida. */
export const SkeletonTable = ({ filas = 5, columnas = 4, conCabecera = true }) => {
    const anchos = ['w-3/4', 'w-1/2', 'w-2/3', 'w-1/3', 'w-5/6'];
    return (
        <div className="w-full">
            {conCabecera && (
                <div className="flex gap-6 px-6 py-3 bg-brand-soft/40">
                    {Array.from({ length: columnas }, (_, c) => <Skeleton key={c} className="h-3 flex-1 max-w-[120px]" />)}
                </div>
            )}
            <div className="divide-y divide-brand-soft">
                {Array.from({ length: filas }, (_, f) => (
                    <div key={f} className="flex gap-6 px-6 py-4 items-center">
                        {Array.from({ length: columnas }, (_, c) => (
                            <div key={c} className="flex-1"><Skeleton className={`h-4 ${anchos[(f + c) % anchos.length]}`} /></div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

/** Tarjeta con encabezado y una tabla (planes de presupuesto, deudas, etc.). */
export const SkeletonPanel = ({ filas = 4, columnas = 4, className = '' }) => (
    <div className={`bg-brand-surface border border-brand-soft rounded-2xl shadow overflow-hidden ${className}`}>
        <div className="flex justify-between items-center px-6 py-4 border-b border-brand-soft">
            <div>
                <Skeleton className="h-5 w-40 mb-2" />
                <Skeleton className="h-3 w-28" />
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-8 w-8" />
            </div>
        </div>
        <SkeletonTable filas={filas} columnas={columnas} />
    </div>
);

/** Gráfica: título y barras de alturas distintas sobre la línea base. */
export const SkeletonChart = ({ alto = 260, className = '' }) => {
    const alturas = [45, 70, 55, 85, 60, 75];
    return (
        <div className={`p-6 rounded-2xl border border-brand-border bg-brand-surface shadow-sm ${className}`}>
            <Skeleton className="h-5 w-48 mb-2" />
            <Skeleton className="h-3 w-64 mb-6" />
            <div className="flex items-end gap-4 px-2 border-b border-brand-border" style={{ height: alto - 40 }}>
                {alturas.map((h, i) => <Skeleton key={i} className="flex-1 rounded-b-none" style={{ height: `${h}%` }} />)}
            </div>
        </div>
    );
};
