export const VERSION_LEGAL = '2026-11-25';

export const RESPONSABLE = {
  nombre: 'Huerto Urbano',
  email: 'raulgalera67@gmail.com',
};

const es = [
  {
    titulo: 'Política de privacidad',
    parrafos: [
      'Responsable: ' + RESPONSABLE.nombre + '. Contacto: ' + RESPONSABLE.email + '.',
      'Qué datos guardamos: tu nombre, tu usuario, tu contraseña cifrada con sal, el idioma y los datos del huerto que apuntas (temporadas, parcelas, siembras, riegos y cosechas). Si tú quieres, también la ciudad o la ubicación del huerto y las fotos que elijas para tu perfil o tus parcelas. Las fotos solo las ves tú y se borran al quitarlas, al borrar la parcela o al borrar la cuenta.',
      'Para qué: para que puedas usar la app, ver tus resúmenes y calcular el beneficio. No hay publicidad, no se venden datos y no se usa inteligencia artificial.',
      'Base legal: la ejecución del servicio que pides al registrarte (artículo 6.1.b del RGPD). La ubicación solo se usa si tú la activas.',
      'Ubicación: solo se pide cuando pulsas el botón de GPS. Se usa para pedir el tiempo a Open-Meteo, que recibe las coordenadas aproximadas pero no tu nombre. Puedes quitar el permiso en los ajustes del móvil cuando quieras.',
      'Dónde se guardan: en tu dispositivo y, cuando la app use su servidor, en Amazon Web Services (AWS) dentro de la Unión Europea, región de España (eu-south-2). AWS actúa como encargado del tratamiento con su contrato de protección de datos (DPA). La conexión va cifrada (HTTPS) y los datos se guardan cifrados.',
      'Cuánto tiempo: mientras tengas la cuenta. Si la borras, se borran tus datos en el momento, también del servidor. No guardamos copias de seguridad.',
      'Tus derechos: puedes ver y corregir tus datos (Mi cuenta), borrar la cuenta (Borrar mi cuenta), pedir una copia de tus datos y oponerte o limitar el tratamiento escribiendo a ' +
        RESPONSABLE.email +
        '. Si no te atendemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).',
      'Menores: hay que tener 14 años o más. Si tienes menos, tienen que registrarte tus padres o tutores.',
      'Borrado sin la app: escribe a ' +
        RESPONSABLE.email +
        ' con el asunto Borrar cuenta y la borramos en menos de un mes.',
    ],
  },
  {
    titulo: 'Aviso legal',
    parrafos: [
      'Huerto Urbano es un proyecto de 2 DAM. Contacto: ' + RESPONSABLE.email + '.',
      'La app es gratuita y no vende nada. Cumple la Ley 34/2002 de servicios de la sociedad de la información (LSSI), el RGPD y la Ley Orgánica 3/2018 (LOPDGDD).',
    ],
  },
  {
    titulo: 'Condiciones de uso',
    parrafos: [
      'La app sirve para apuntar el trabajo de tu huerto. Los precios, el tiempo y las fechas de cosecha son orientativos.',
      'Eres responsable de lo que escribes y de guardar bien tu contraseña. No uses la app para nada ilegal.',
      'Podemos cambiar estas condiciones. Si cambian, te lo avisaremos en la app.',
    ],
  },
  {
    titulo: 'Accesibilidad',
    parrafos: [
      'La app sigue las pautas WCAG 2.2 nivel AA (norma EN 301 549): se puede usar entera con el teclado, funciona con lectores de pantalla, los textos se pueden ampliar y los colores tienen buen contraste. No hay contenido que sea solo sonido, así que se puede usar sin oír.',
      'Si encuentras algún problema de accesibilidad, escribe a ' + RESPONSABLE.email + '.',
    ],
  },
];

const en = [
  {
    titulo: 'Privacy policy',
    parrafos: [
      'Controller: ' + RESPONSABLE.nombre + '. Contact: ' + RESPONSABLE.email + '.',
      'What we store: your name, username, salted encrypted password, language and the garden data you enter (seasons, plots, sowings, watering and harvests). If you want, also the city or location of the garden and the photos you choose for your profile or your plots. Only you can see the photos and they are deleted when you remove them, delete the plot or delete the account.',
      'Why: so you can use the app, see your summaries and calculate profit. There are no ads, data is not sold and no artificial intelligence is used.',
      'Legal basis: providing the service you ask for when you sign up (article 6.1.b GDPR). Location is only used if you turn it on.',
      'Location: only requested when you tap the GPS button. It is used to ask Open-Meteo for the weather, which receives approximate coordinates but not your name. You can remove the permission in your phone settings at any time.',
      'Where it is stored: on your device and, when the app uses its server, on Amazon Web Services (AWS) inside the European Union, Spain region (eu-south-2). AWS acts as data processor under its data processing addendum (DPA). The connection is encrypted (HTTPS) and data is stored encrypted.',
      'How long: while you keep your account. If you delete it, your data is deleted at once, on the server too. We do not keep backups.',
      'Your rights: you can see and fix your data (My account), delete the account (Delete my account), ask for a copy of your data and object or limit processing by writing to ' +
        RESPONSABLE.email +
        '. You can complain to the Spanish Data Protection Agency (www.aepd.es).',
      'Minors: you must be 14 or older. If you are younger, your parents or guardians must sign you up.',
      'Delete without the app: write to ' +
        RESPONSABLE.email +
        ' with the subject Delete account and we will delete it within one month.',
    ],
  },
  {
    titulo: 'Legal notice',
    parrafos: [
      'Huerto Urbano is a 2 DAM project. Contact: ' + RESPONSABLE.email + '.',
      'The app is free and sells nothing. It follows the Spanish LSSI (Law 34/2002), the GDPR and the LOPDGDD (Organic Law 3/2018).',
    ],
  },
  {
    titulo: 'Terms of use',
    parrafos: [
      'The app helps you log your garden work. Prices, weather and harvest dates are only a guide.',
      'You are responsible for what you write and for keeping your password safe. Do not use the app for anything illegal.',
      'These terms may change. If they do, you will be told in the app.',
    ],
  },
  {
    titulo: 'Accessibility',
    parrafos: [
      'The app follows WCAG 2.2 level AA (EN 301 549): it can be used fully with the keyboard, works with screen readers, text can be enlarged and colours have good contrast. There is no sound-only content, so it can be used without hearing.',
      'If you find an accessibility problem, write to ' + RESPONSABLE.email + '.',
    ],
  },
];

export function textosLegales(idioma) {
  return idioma === 'en' ? en : es;
}
