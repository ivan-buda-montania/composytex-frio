// Every visible text of the site. Edit here; components only lay it out.
// Source: design/mockup.html. Strings marked NEW are not in the mockup (the form now really submits,
// and the site needs a 404 page) and were approved separately.

export const site = {
  url: 'https://frio.composytex.com',
  lang: 'es-MX',
  locale: 'es_MX',
  name: 'Composytex',
  title: 'Composytex · Cadena fría reutilizable',
  description:
    'Cadena fría reutilizable, de ida y vuelta: cajas aislantes con monitoreo de temperatura y GPS para transportar medicamentos, vacunas, termosensibles, muestras clínicas, reactivos de diagnóstico y bioinsumos. Únete a la prueba piloto en CDMX y Estado de México.',
  ogImage: '/og-image.png',
  ogImageAlt: 'Composytex · Cadena fría reutilizable, de ida y vuelta.',
  themeColor: '#053c86',
}

// Privacy notice (aviso de privacidad) the consent checkbox links to; prerendered to this path.
export const privacyNoticeUrl = '/aviso-de-privacidad.html'
// Date of the current version. Change it whenever the notice text changes: each registration stores it
// as evidence of what the visitor accepted.
export const privacyNoticeUpdated = '2026-11-27'

export type SectionId = 'inicio' | 'capacidades' | 'clientes' | 'piloto'
export type ProductIcon = 'insulina' | 'vacuna' | 'termo' | 'muestra' | 'reactivo' | 'bioinsumo'
export type CapabilityIcon = 'reuse' | 'cold' | 'sensor' | 'gps' | 'monitor' | 'trace'
export type ClientIcon = 'farma' | 'lab' | 'distri' | 'farmacia' | 'clinica' | 'hospital' | 'agro'

export const content = {
  skipLink: 'Saltar al contenido',

  header: {
    brandLabel: 'Composytex, ir al inicio',
    logoLabel: 'Composytex',
    navLabel: 'Secciones',
    nav: [
      { id: 'inicio', label: 'Inicio' },
      { id: 'capacidades', label: 'Capacidades' },
      { id: 'clientes', label: 'Para quién es' },
      { id: 'piloto', label: 'Piloto' },
    ] satisfies { id: SectionId; label: string }[],
    cta: {
      label: 'Asegura tu lugar en el piloto',
      long: 'Asegura tu lugar en el piloto',
      short: 'Asegura tu lugar',
    },
    menuOpen: 'Abrir menú',
    menuClose: 'Cerrar menú',
  },

  hero: {
    pill: 'CADENA FRÍA',
    titleStart: 'Cadena fría reutilizable, ',
    titleAccent: 'de ida y vuelta.',
    lead: 'Cajas aislantes con monitoreo de temperatura y GPS para transportar medicamentos, vacunas, termosensibles, muestras clínicas, reactivos de diagnóstico y bioinsumos por todo México.',
    zone: 'Piloto solo en Ciudad de México y Estado de México (zona conurbada).',
    scene: {
      label:
        'Animación: un camión de reparto lleva la caja aislante de Composytex desde el laboratorio (punto A) hasta la clínica u hospital (punto B) por una ruta punteada, con GPS en vivo y temperatura monitoreada; la caja regresa y se reutiliza.',
      returns: 'La caja regresa y se reutiliza',
      lab: 'LAB',
      clinic: 'CLÍNICA',
      truck: 'Composytex',
      gps: 'GPS en vivo',
      tempLine1: 'Temperatura',
      tempLine2: 'monitoreada',
      tempLine3: 'en todo el trayecto',
      pointA: 'A',
      origin: 'Laboratorio',
      pointB: 'B',
      destination: 'Clínica / hospital',
    },
  },

  carry: {
    eyebrow: 'Qué transportamos',
    title: 'Lo que no puede perder el frío',
    items: [
      { icon: 'insulina', label: 'Insulina' },
      { icon: 'vacuna', label: 'Vacunas' },
      { icon: 'termo', label: 'Termosensibles' },
      { icon: 'muestra', label: 'Muestras clínicas' },
      { icon: 'reactivo', label: 'Reactivos de diagnóstico' },
      { icon: 'bioinsumo', label: 'Bioinsumos' },
    ] satisfies { icon: ProductIcon; label: string }[],
  },

  capabilities: {
    eyebrow: 'Capacidades',
    title: 'Seis capacidades en cada envío.',
    lead: 'Desde la caja hasta el registro final, todo el trayecto queda bajo control.',
    railLabel: 'Progreso de capacidades',
    items: [
      {
        icon: 'reuse',
        step: 'Ecológico y reutilizable',
        number: 'CAPACIDAD 01',
        title: 'Ecológico y 100 % reutilizable',
        text: 'El gel refrigerante y la espuma aislante se reutilizan: la caja regresa al origen y vuelve a salir. Menos residuos que el gel desechable.',
        tags: ['Gel refrigerante reutilizable', 'Espuma aislante reutilizable'],
      },
      {
        icon: 'cold',
        step: 'Control de temperatura',
        number: 'CAPACIDAD 02',
        title: 'Control de temperatura estricto',
        text: 'Cajas aislantes que mantienen el frío de origen a destino, dentro del rango que exige cada producto.',
        tags: ['Rango de temperatura: −20 a 10 °C'],
      },
      {
        icon: 'sensor',
        step: 'Sensores de temperatura',
        number: 'CAPACIDAD 03',
        title: 'Sensores de temperatura',
        text: 'Cada caja lleva un sensor que monitorea la temperatura en todo el trayecto.',
        tags: ['Sensor que mide cada minuto'],
      },
      {
        icon: 'gps',
        step: 'GPS y rastreo',
        number: 'CAPACIDAD 04',
        title: 'GPS y rastreo de cada pedido',
        text: 'Rastreo GPS del envío de punta a punta: sabes dónde está cada caja, del laboratorio al destino.',
        tags: ['GPS en vivo'],
      },
      {
        icon: 'monitor',
        step: 'Monitoreo en tiempo real',
        number: 'CAPACIDAD 05',
        title: 'Plataforma de monitoreo en tiempo real',
        text: 'Consulta la temperatura y la ubicación de cada envío desde una plataforma de monitoreo.',
        tags: ['Plataforma web'],
      },
      {
        icon: 'trace',
        step: 'Trazabilidad sanitaria',
        number: 'CAPACIDAD 06',
        title: 'Trazabilidad para cumplimiento sanitario',
        text: 'Registro de temperatura y ruta de cada envío como evidencia de entrega, para tus procesos de calidad y cumplimiento sanitario.',
        tags: ['Normativa aplicable'],
      },
    ] satisfies {
      icon: CapabilityIcon
      step: string
      number: string
      title: string
      text: string
      tags: string[]
    }[],
  },

  clients: {
    eyebrow: 'Para quién es',
    title: 'Un mismo servicio para lo que no puede perder el frío.',
    lead: 'Para laboratorios, distribuidoras farmacéuticas, farmacias y el sector agrícola, y para quienes reciben producto en frío.',
    items: [
      {
        icon: 'farma',
        title: 'Farmacéuticas',
        text: 'Envío de medicamentos que exigen cadena fría hacia distribuidoras, farmacias y hospitales.',
      },
      {
        icon: 'lab',
        title: 'Laboratorios',
        text: 'Envío de muestras clínicas y reactivos de diagnóstico, con registro de temperatura en todo el trayecto.',
      },
      {
        icon: 'distri',
        title: 'Distribuidoras farmacéuticas',
        text: 'Rutas de reparto con caja aislante, monitoreo de temperatura y rastreo GPS.',
      },
      {
        icon: 'farmacia',
        title: 'Farmacias',
        text: 'Recepción de producto con evidencia de temperatura de cada entrega.',
      },
      {
        icon: 'clinica',
        title: 'Clínicas',
        text: 'Insulina y vacunas que se mantienen frías de origen a destino.',
      },
      {
        icon: 'hospital',
        title: 'Hospitales',
        text: 'Abasto de medicamentos termosensibles con trazabilidad del envío.',
      },
      {
        icon: 'agro',
        title: 'Agroindustria',
        text: 'Bioinsumos que requieren refrigeración, del productor o distribuidor al campo.',
        wide: true,
      },
    ] satisfies { icon: ClientIcon; title: string; text: string; wide?: boolean }[],
  },

  pilot: {
    eyebrow: 'Prueba piloto',
    title: 'Asegura tu lugar en el piloto.',
    lead: 'Prueba la cadena fría reutilizable de Composytex con tus propios envíos.',
    zoneTitle: 'Solo Ciudad de México y Estado de México',
    zoneText:
      'La prueba piloto se realizará únicamente en la Ciudad de México y el Estado de México (zona conurbada).',
    formTitle: 'Regístrate con tu correo institucional',
    formText: 'Te contactaremos para coordinar tus primeros envíos del piloto.',
  },

  form: {
    label: 'Correo institucional',
    placeholder: 'tu@empresa.com',
    submit: 'Asegura tu lugar en el piloto',
    hint: 'Usa el correo de tu empresa o institución.',
    submitting: 'Enviando…', // NEW
    consentBefore: 'Acepto el ', // NEW
    consentLink: 'Aviso de privacidad', // NEW
    consentAfter: '.', // NEW
    honeypotLabel: 'No llenes este campo', // NEW: only bots see it
    errors: {
      empty: 'Escribe tu correo institucional.',
      format: 'Revisa el formato del correo, por ejemplo: nombre@tuempresa.com.mx',
      personal: (domain: string) => `Usa tu correo institucional, no uno personal (${domain}).`,
      consent: 'Acepta el aviso de privacidad para continuar.', // NEW
      failed: 'No pudimos registrar tu correo. Intenta de nuevo en unos minutos.', // NEW
    },
    success: (email: string) => `¡Listo! Apartamos tu lugar en el piloto. Te escribiremos a ${email}.`,
  },

  footer: {
    tagline: 'Cadena fría reutilizable, de ida y vuelta. Cajas aislantes con monitoreo de temperatura y GPS.',
    sectionsTitle: 'Secciones',
    contactTitle: 'Contacto',
    email: 'direccion@composytex.com',
    phone: '+52 56 6468 1475',
    phoneHref: 'tel:+525664681475',
    city: 'Ciudad de México',
    copyright: '© 2026 Composytex',
  },

  // Privacy notice (LFPDPPP). Facts confirmed by Composytex on 2026-11-27: legal name, address,
  // two-year retention, no transfers to third parties, no marketing use.
  privacy: {
    title: 'Aviso de privacidad',
    updatedLabel: 'Última actualización:',
    back: 'Volver al inicio',
    sections: [
      {
        heading: 'Responsable',
        paragraphs: [
          'Composytex SAS de CV («Composytex»), con domicilio en Sur 23 486, Leyes de Reforma 2da Secc, Iztapalapa, 09310 Ciudad de México, CDMX, es responsable del tratamiento de los datos personales que se recaban en frio.composytex.com. Contacto: direccion@composytex.com, +52 56 6468 1475.',
        ],
      },
      {
        heading: 'Datos que recabamos',
        paragraphs: [
          'Tu correo electrónico institucional. Junto con él guardamos la fecha y hora del registro, la sección de la página desde la que te registraste y la constancia de que aceptaste este aviso. No recabamos datos personales sensibles.',
          'Para evitar abusos, tu dirección IP se procesa en forma de huella irreversible (hash) y se borra automáticamente en un máximo de dos horas.',
        ],
      },
      {
        heading: 'Finalidad',
        paragraphs: [
          'Usamos tus datos únicamente para contactarte y coordinar tu participación y tus envíos en la prueba piloto de cadena fría de Composytex en la Ciudad de México y el Estado de México. No los usamos para enviarte boletines, promociones ni para ninguna otra finalidad.',
        ],
      },
      {
        heading: 'Con quién los compartimos',
        paragraphs: [
          'No transferimos tus datos a terceros. Los almacenan, por cuenta de Composytex, dos proveedores de infraestructura que solo los tratan para prestarnos ese servicio: Amazon Web Services, con servidores en Estados Unidos, y Google Workspace, nuestro correo corporativo.',
        ],
      },
      {
        heading: 'Conservación',
        paragraphs: [
          'Conservamos tus datos durante dos años a partir de tu registro y después los eliminamos.',
        ],
      },
      {
        heading: 'Tus derechos',
        paragraphs: [
          'Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su tratamiento (derechos ARCO), y revocar tu consentimiento. Para hacerlo, escribe a direccion@composytex.com desde el correo que registraste, con tu nombre y el derecho que quieres ejercer. Si hace falta, te pediremos acreditar tu identidad. Te responderemos en los plazos que establece la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: ['Este sitio no usa cookies ni herramientas de rastreo o analítica.'],
      },
      {
        heading: 'Cambios',
        paragraphs: [
          'Publicaremos cualquier cambio a este aviso en esta misma página, con su fecha de actualización.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Página no encontrada', // NEW
    home: 'Ir al inicio', // NEW
  },
}
