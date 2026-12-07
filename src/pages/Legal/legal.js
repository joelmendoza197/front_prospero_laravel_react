// src/pages/Legal/legal.js
// Contenido de los Términos del Servicio y la Política de Privacidad.
// IMPORTANTE: completa los datos marcados entre [corchetes] y haz revisar el texto por un abogado
// antes de publicar la plataforma. Al cambiar el texto, actualiza LEGAL_VERSION (y LEGAL_VERSION en el .env del backend)
// para que la plataforma pida a cada usuario aceptar la nueva versión.

export const LEGAL_VERSION = '2026-12-07';
export const LEGAL_FECHA = '7 de diciembre de 2026';

export const RESPONSABLE = {
    nombre: '[Nombre o razón social del responsable]',
    identificacion: '[RUC o cédula]',
    domicilio: '[Ciudad], Ecuador',
    correo: '[correo de contacto, p. ej. privacidad@tudominio.com]',
};

export const TERMINOS = [
    {
        titulo: '1. Qué es Próspero',
        parrafos: [
            'Próspero es una herramienta en línea para organizar las finanzas de un hogar: registrar ingresos, planificar presupuestos por categorías, registrar gastos, ahorros, metas y deudas, y ver un resumen de esa información.',
            'Próspero no es un banco ni una entidad financiera: no mueve dinero, no se conecta con tus cuentas bancarias y no realiza pagos. Toda la información la ingresas tú manualmente.',
            'Al crear una cuenta aceptas estos Términos y la Política de Privacidad. Si no estás de acuerdo, no uses la plataforma.',
        ],
    },
    {
        titulo: '2. Tu cuenta',
        lista: [
            'Debes tener al menos 18 años para crear una cuenta.',
            'Los datos de registro (nombre y correo) deben ser verdaderos. Tu cuenta se activa cuando confirmas tu correo.',
            'Eres responsable de mantener tu contraseña en secreto y de la actividad que ocurra en tu cuenta. Si sospechas un acceso no autorizado, cambia tu contraseña de inmediato.',
            'Cada cuenta es personal. No la compartas ni la vendas.',
        ],
    },
    {
        titulo: '3. Uso permitido',
        parrafos: ['Te comprometes a no:'],
        lista: [
            'Intentar acceder a cuentas o datos de otras personas.',
            'Atacar, sobrecargar o intentar vulnerar la seguridad de la plataforma (por ejemplo, con pruebas automatizadas masivas o intentos de adivinar contraseñas).',
            'Usar la plataforma para actividades ilegales.',
            'Copiar, revender o explotar comercialmente la plataforma sin autorización.',
        ],
    },
    {
        titulo: '4. Tu información y tus cálculos',
        parrafos: [
            'La información que registras es tuya. Puedes descargarla o eliminarla en cualquier momento desde Configuración.',
            'Los presupuestos, saldos, predicciones de metas y tablas de amortización son cálculos automáticos basados en los datos que ingresas. Son una ayuda para organizarte y no constituyen asesoría financiera, contable, tributaria ni legal. Las cuotas reales de una deuda las define tu acreedor.',
        ],
    },
    {
        titulo: '5. Precio',
        parrafos: [
            'Actualmente el uso de Próspero es gratuito. Si en el futuro se ofrecen funciones de pago, se informará con anticipación y nunca se cobrará sin tu aceptación expresa.',
        ],
    },
    {
        titulo: '6. Disponibilidad y responsabilidad',
        parrafos: [
            'Trabajamos para que la plataforma funcione de forma continua y segura, pero se ofrece "tal como está": puede tener interrupciones por mantenimiento o fallas técnicas.',
            'En la medida permitida por la ley, el responsable de Próspero no responde por decisiones financieras que tomes basándote en la información de la plataforma, ni por pérdidas derivadas de datos ingresados de forma incorrecta. Te recomendamos descargar periódicamente una copia de tus datos.',
        ],
    },
    {
        titulo: '7. Suspensión y cierre de la cuenta',
        parrafos: [
            'Puedes eliminar tu cuenta cuando quieras desde Configuración; se borran tus datos de forma definitiva.',
            'Podemos suspender una cuenta que incumpla estos Términos o ponga en riesgo la seguridad de la plataforma o de otros usuarios, informándote el motivo cuando sea posible.',
        ],
    },
    {
        titulo: '8. Propiedad intelectual',
        parrafos: ['El nombre, el logo, el diseño y el código de Próspero pertenecen a su responsable. No se te transfiere ningún derecho sobre ellos, salvo el de usar la plataforma según estos Términos.'],
    },
    {
        titulo: '9. Cambios en estos Términos',
        parrafos: ['Si cambiamos estos Términos, publicaremos la nueva versión con su fecha y te pediremos aceptarla la próxima vez que ingreses. Si no la aceptas, puedes descargar tus datos y eliminar tu cuenta.'],
    },
    {
        titulo: '10. Ley aplicable y contacto',
        parrafos: [
            'Estos Términos se rigen por las leyes de la República del Ecuador. Cualquier controversia se someterá a los jueces competentes del domicilio del responsable, sin perjuicio de los derechos que te reconoce la ley como consumidor.',
            'Para consultas sobre estos Términos escríbenos a ' + RESPONSABLE.correo + '.',
        ],
    },
];

export const PRIVACIDAD = [
    {
        titulo: '1. Responsable del tratamiento',
        parrafos: [
            `El responsable de tus datos personales es ${RESPONSABLE.nombre} (${RESPONSABLE.identificacion}), con domicilio en ${RESPONSABLE.domicilio}. Contacto para temas de privacidad: ${RESPONSABLE.correo}.`,
            'Esta política se basa en la Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP) y explica qué datos tratamos, para qué y cuáles son tus derechos.',
        ],
    },
    {
        titulo: '2. Qué datos tratamos',
        lista: [
            'Datos de cuenta: nombre, nombre del hogar, correo electrónico y contraseña. La contraseña se guarda cifrada con un algoritmo de hash (bcrypt): nadie, ni siquiera el equipo de Próspero, puede leerla.',
            'Foto de perfil (opcional): la imagen que subas, recortada a 512 px.',
            'Datos financieros que tú registras: ingresos, presupuestos, gastos, ahorros, metas, deudas, pagos, plantillas y cierres de mes.',
            'Registro de consentimiento: fecha y versión de estos documentos que aceptaste.',
            'Datos técnicos mínimos: dirección IP de forma temporal para limitar intentos de acceso (protección contra ataques) y registros técnicos del servidor para diagnosticar errores.',
        ],
        parrafos2: ['No pedimos datos bancarios, números de tarjetas, cédula ni datos sensibles. No te pedimos conectar cuentas bancarias.'],
    },
    {
        titulo: '3. Para qué los usamos y con qué base legal',
        lista: [
            'Prestarte el servicio: guardar tu información y mostrarte tus presupuestos, saldos y reportes (ejecución del servicio que solicitas).',
            'Gestionar tu cuenta y su seguridad: confirmar tu correo, recuperar tu contraseña, avisarte de cambios de seguridad y evitar accesos no autorizados (ejecución del servicio e interés legítimo en la seguridad).',
            'Cumplir obligaciones legales cuando corresponda.',
        ],
        parrafos2: ['No usamos tus datos para publicidad, no hacemos perfiles comerciales y no tomamos decisiones automatizadas que te afecten legalmente. Los cálculos de la plataforma (saldos, predicciones) solo se muestran a ti.'],
    },
    {
        titulo: '4. Con quién los compartimos',
        parrafos: ['No vendemos ni alquilamos tus datos. Solo intervienen proveedores necesarios para que la plataforma funcione, que actúan como encargados del tratamiento:'],
        lista: [
            'Proveedor de correo electrónico, para enviarte los correos de confirmación, recuperación de contraseña y avisos de seguridad. Actualmente: [proveedor, p. ej. Google (Gmail)].',
            'Proveedor de alojamiento del servidor y la base de datos: [proveedor de hosting].',
        ],
        parrafos2: ['Algunos de estos proveedores pueden almacenar datos fuera del Ecuador; en ese caso exigimos garantías adecuadas de protección conforme a la LOPDP. También podremos entregar datos a autoridades cuando una ley o una orden judicial lo exija.'],
    },
    {
        titulo: '5. Cookies y almacenamiento en tu navegador',
        parrafos: [
            'Próspero no usa cookies de publicidad ni herramientas de analítica o rastreo de terceros.',
            'Para mantener tu sesión guardamos en el almacenamiento local de tu navegador un token de acceso, tus datos básicos de perfil, tu preferencia de tema (claro u oscuro) y la hora de tu última actividad. Se borran al cerrar sesión.',
        ],
    },
    {
        titulo: '6. Cuánto tiempo los conservamos',
        lista: [
            'Tu cuenta y tus datos financieros: mientras tu cuenta esté activa. Al eliminarla se borran de inmediato y de forma definitiva, incluida tu foto de perfil.',
            'Sesiones: el acceso vence a las 12 horas y se cierra tras 60 minutos sin actividad. Los accesos vencidos se eliminan a diario.',
            'Enlaces de confirmación de correo: 24 horas. Enlaces de recuperación de contraseña: 60 minutos. Los vencidos se eliminan a diario.',
            'Registros técnicos del servidor: 14 días.',
        ],
    },
    {
        titulo: '7. Cómo protegemos tus datos',
        lista: [
            'Contraseñas cifradas con bcrypt y requisitos mínimos de seguridad.',
            'Confirmación del correo antes de usar la cuenta y avisos por correo cuando cambia tu contraseña.',
            'Límites de intentos de inicio de sesión y de envío de correos para frenar ataques automatizados.',
            'Cada usuario solo puede ver y modificar su propia información.',
            'Cierre automático de sesión por inactividad y vencimiento de los accesos.',
            'Comunicaciones cifradas mediante HTTPS en el entorno de producción.',
            'Enlaces de un solo uso y con vencimiento; en la base de datos solo se guarda una huella (hash) de cada enlace.',
        ],
        parrafos2: ['Si ocurriera una vulneración de seguridad que afecte tus datos, te informaremos a ti y a la autoridad de protección de datos en los plazos que establece la ley.'],
    },
    {
        titulo: '8. Tus derechos',
        parrafos: ['De acuerdo con la LOPDP tienes derecho a:'],
        lista: [
            'Acceso y portabilidad: descarga todos tus datos en formato JSON desde Configuración → Privacidad y datos.',
            'Rectificación y actualización: corrige tus datos personales desde Configuración y tus registros desde cada módulo.',
            'Eliminación: borra tu cuenta y todos tus datos desde Configuración → Privacidad y datos.',
            'Oposición, suspensión del tratamiento y a no ser objeto de decisiones automatizadas.',
            'Revocar tu consentimiento en cualquier momento (eliminando tu cuenta), sin que ello afecte el tratamiento anterior.',
        ],
        parrafos2: [
            `Para ejercer cualquier derecho que no esté disponible directamente en la plataforma, escríbenos a ${RESPONSABLE.correo}. Responderemos en un plazo máximo de 15 días.`,
            'Si consideras que tus derechos no fueron atendidos, puedes presentar un reclamo ante la Superintendencia de Protección de Datos Personales del Ecuador.',
        ],
    },
    {
        titulo: '9. Menores de edad',
        parrafos: ['Próspero está dirigido a personas mayores de 18 años. No recopilamos a sabiendas datos de menores; si detectamos una cuenta de un menor, la eliminaremos.'],
    },
    {
        titulo: '10. Cambios en esta política',
        parrafos: ['Si cambiamos esta política publicaremos la nueva versión con su fecha y te pediremos aceptarla la próxima vez que ingreses.'],
    },
];
