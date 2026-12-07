// src/components/ui/MonthPicker.jsx
// Navegación por mes: flechas + listas desplegables de mes y año.
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MESES } from '../dashboard/format';

const ANIO_ACTUAL = new Date().getFullYear();

const selectCls = `px-3 py-1.5 rounded-xl border border-brand-border bg-brand-bg text-brand-text text-base font-bold
    focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer`;

/**
 * @param mes      "YYYY-MM"
 * @param onChange recibe el nuevo "YYYY-MM"
 * @param children texto opcional debajo de los selectores (p. ej. totales del mes)
 */
export const MonthPicker = ({ mes, onChange, children }) => {
    const [anio, mesNum] = mes.split('-').map(Number);

    // 5 años atrás y 2 adelante; si el mes elegido cae fuera, se agrega su año
    const anios = Array.from({ length: 8 }, (_, i) => ANIO_ACTUAL - 5 + i);
    if (!anios.includes(anio)) anios.push(anio);
    anios.sort((a, b) => a - b);

    const ir = (y, m) => onChange(`${y}-${String(m).padStart(2, '0')}`);
    const mover = (dir) => {
        const d = new Date(anio, mesNum - 1 + dir, 1);
        ir(d.getFullYear(), d.getMonth() + 1);
    };
    const hoy = new Date();
    const esMesActual = anio === hoy.getFullYear() && mesNum === hoy.getMonth() + 1;

    return (
        <div className="flex items-center justify-between gap-3 bg-brand-surface border border-brand-soft rounded-2xl px-4 sm:px-6 py-4 mb-6 shadow">
            <button onClick={() => mover(-1)} aria-label="Mes anterior" title="Mes anterior"
                className="p-2 rounded-lg hover:bg-brand-soft transition text-brand-subtle shrink-0">
                <ChevronLeft size={20} />
            </button>

            <div className="flex flex-col items-center gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap justify-center">
                    <label className="sr-only" htmlFor="mp-mes">Mes</label>
                    <select id="mp-mes" value={mesNum} onChange={(e) => ir(anio, Number(e.target.value))} className={selectCls}>
                        {MESES.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
                    </select>
                    <label className="sr-only" htmlFor="mp-anio">Año</label>
                    <select id="mp-anio" value={anio} onChange={(e) => ir(Number(e.target.value), mesNum)} className={selectCls}>
                        {anios.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                    {!esMesActual && (
                        <button onClick={() => ir(hoy.getFullYear(), hoy.getMonth() + 1)}
                            className="text-xs font-semibold text-brand-primary hover:underline px-1">
                            Ir a hoy
                        </button>
                    )}
                </div>
                {children && <div className="text-xs text-brand-subtle text-center">{children}</div>}
            </div>

            <button onClick={() => mover(1)} aria-label="Mes siguiente" title="Mes siguiente"
                className="p-2 rounded-lg hover:bg-brand-soft transition text-brand-subtle shrink-0">
                <ChevronRight size={20} />
            </button>
        </div>
    );
};
