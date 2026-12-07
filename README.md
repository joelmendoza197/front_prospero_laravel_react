# Próspero · Web (frontend)

Aplicación web de **Próspero**, una plataforma para organizar las finanzas de un hogar: ingresos, presupuestos por categorías, gastos, ahorros, metas y deudas.

Este repositorio es el **frontend** (React). Necesita la API, que está en
[app_prospero_react](https://github.com/joelmendoza197/app_prospero_react).

## Pantallas

| Ruta | Qué hace |
|---|---|
| `/` y `/register` | Inicio de sesión y registro (con confirmación de correo) |
| `/recuperar-contrasena` | Recuperación de contraseña por correo |
| `/dashboard` | Inicio: indicadores del mes y gráficas de ingresos, presupuestos, ahorros y deudas |
| `/ingresos` | Registro de ingresos |
| `/presupuestos` | Planes mensuales por categorías, plantillas y cierre de mes |
| `/gastos` | Gastos que se descuentan del saldo de cada categoría |
| `/ahorros` | Depósitos, retiros y saldo por meta |
| `/metas` | Metas con tabla y gráficas de predicción |
| `/deudas` | Deudas con tabla de amortización y pagos |
| `/settings` | Datos personales, foto, contraseña, descarga de datos y eliminación de la cuenta |
| `/terminos` y `/privacidad` | Términos del Servicio y Política de Privacidad |

Incluye modo claro y oscuro, menú lateral contraíble, cierre de sesión por inactividad y estados de carga (skeletons).

## Requisitos

- Node.js 18 o superior y npm
- La API de Próspero en ejecución

## Instalación

```bash
git clone https://github.com/joelmendoza197/front_prospero_laravel_react.git
cd front_prospero_laravel_react

npm install
cp .env.example .env      # opcional: solo si la API no está en http://127.0.0.1:8000/api
npm start                 # http://localhost:3000
```

### Variables de entorno

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `REACT_APP_API_URL` | `http://127.0.0.1:8000/api` | Dirección de la API. En producción, la URL pública con `https`. |

La API debe tener `FRONTEND_URL` apuntando a la dirección de este frontend (CORS y enlaces de los correos).

## Scripts

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo con recarga automática |
| `npm run build` | Versión optimizada para producción en `build/` |
| `npm test` | Pruebas |

## Estructura

```
src/
├── api/axios.js          Cliente HTTP único (token y manejo de sesión vencida)
├── auth/session.js       Sesión: guardar, cerrar, motivo del cierre, usuario
├── components/
│   ├── auth/             Inactividad, consentimiento, reenvío de correos
│   ├── dashboard/        Gráficas del Inicio (recharts)
│   ├── layout/           Menú lateral, barra superior, layouts
│   └── ui/               Componentes reutilizables (Logo, Skeleton, MonthPicker…)
├── hooks/                useUsuario, useChartTheme, amortización
├── pages/                Una carpeta por pantalla
└── services/             Llamadas a la API por módulo
```

## Antes de publicar

- Completa los datos del responsable en `src/pages/Legal/legal.js` y haz revisar los textos legales.
- Si cambias esos textos, actualiza `LEGAL_VERSION` aquí y en el `.env` de la API.
- Sirve el `build/` por HTTPS y con las cabeceras de seguridad indicadas en `SEGURIDAD.md` del repositorio de la API.

## Tecnologías

React 19 · React Router 7 · Tailwind CSS 3 · Recharts · Axios · Lucide
