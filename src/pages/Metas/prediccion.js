// src/pages/Metas/prediccion.js
// Predicción de ahorro: aporte mensual constante desde el mes de inicio.

export const MAX_MESES = 120; // 10 años: tope de la tabla

const sumarMeses = (ym, n) => {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const mesActual = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/** Aporte mensual en dinero según el modo. */
export const aporteMensual = ({ modo, aporte_valor, ingreso_referencia }) => {
    const v = parseFloat(aporte_valor) || 0;
    return modo === 'porcentaje' ? (v / 100) * (parseFloat(ingreso_referencia) || 0) : v;
};

/** Meses necesarios para llegar al objetivo (null si el aporte es 0). */
export const mesesNecesarios = (objetivo, aporte) =>
    aporte > 0 ? Math.ceil((parseFloat(objetivo) || 0) / aporte) : null;

/**
 * Filas de la predicción: una por mes desde el inicio hasta alcanzar el objetivo
 * (o hasta `minMeses` si se pide un horizonte mínimo para la gráfica).
 */
export const proyectar = ({ objetivo, aporte, fechaInicio, minMeses = 0 }) => {
    const obj = parseFloat(objetivo) || 0;
    const necesarios = mesesNecesarios(obj, aporte);
    const total = Math.min(MAX_MESES, Math.max(minMeses, necesarios ?? minMeses));
    const inicio = fechaInicio.slice(0, 7);

    return Array.from({ length: total }, (_, i) => {
        const acumulado = Math.min(obj, aporte * (i + 1));
        return {
            n: i + 1,
            mes: sumarMeses(inicio, i),
            aporte: Math.min(aporte, Math.max(0, obj - aporte * i)), // el último mes solo completa lo que falta
            acumulado,
            pct: obj > 0 ? (acumulado / obj) * 100 : 0,
        };
    });
};
