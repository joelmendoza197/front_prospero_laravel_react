// src/hooks/useChartTheme.js
// Colores para las gráficas (recharts dibuja SVG con atributos, que no aceptan
// var(--x)). Lee las variables CSS del tema y se actualiza al cambiar claro/oscuro.
import { useEffect, useState } from 'react';

// Paleta categórica validada (orden fijo, nunca se cicla). Ver skill dataviz.
const SERIES = {
    light: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300'],
    dark:  ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c'],
};
const NEUTRAL = { light: '#c3c2b7', dark: '#52514e' }; // "Sin asignar" / "Otros"

const leer = () => {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => `rgb(${css.getPropertyValue(name).trim()})`;
    const modo = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    return {
        modo,
        brand:   v('--color-brand'),
        surface: v('--color-surface'),
        border:  v('--color-border'),
        text:    v('--color-text-main'),
        muted:   v('--color-text-muted'),
        subtle:  v('--color-text-subtle'),
        series:  SERIES[modo],
        neutral: NEUTRAL[modo],
    };
};

export const useChartTheme = () => {
    const [theme, setTheme] = useState(leer);

    useEffect(() => {
        const obs = new MutationObserver(() => setTheme(leer()));
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => obs.disconnect();
    }, []);

    return theme;
};
