// src/components/dashboard/format.js
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio',
    'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export const fmtMoney = (n) =>
    parseFloat(n || 0).toLocaleString('es-EC', { style: 'currency', currency: 'USD' });

// Para ejes: $1,2 mil
export const fmtCompact = (n) =>
    '$' + parseFloat(n || 0).toLocaleString('es-EC', { notation: 'compact', maximumFractionDigits: 1 });

// "2026-11" -> "Nov 26"
export const fmtMesCorto = (ym) => {
    const [y, m] = ym.split('-');
    return `${MESES[parseInt(m, 10) - 1].slice(0, 3)} ${y.slice(2)}`;
};

// "2026-11" -> "Noviembre 2026"
export const fmtMesLargo = (ym) => {
    const [y, m] = ym.split('-');
    return `${MESES[parseInt(m, 10) - 1]} ${y}`;
};
