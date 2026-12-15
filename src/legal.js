export const VERSION_LEGAL = '2026-12-15';

export function faltaAceptar(usuario) {
  if (!usuario) return false;
  if (!usuario.legal) return usuario.proveedor === 'google';
  return usuario.legal.version !== VERSION_LEGAL;
}

export const RESPONSABLE = {
  nombre: 'Huerto Urbano',
  email: 'raulgalera67@gmail.com',
};

const es = [
  {
    titulo: 'Política de privacidad',
    parrafos: [
      'Responsable: ' + RESPONSABLE.nombre + '. Contacto: ' + RESPONSABLE.email + '.',
      'Qué datos guardamos: tu nombre, tu usuario, tu contraseña cifrada (la guarda Amazon Cognito, nunca nosotros), el idioma y los datos del huerto que apuntas (temporadas, parcelas, siembras, riegos y cosechas). Si tú quieres, también la ciudad o la ubicación del huerto y las fotos que elijas para tu perfil o tus parcelas. Las fotos solo las ves tú y se borran al quitarlas, al borrar la parcela o al borrar la cuenta.',
      'Para qué: para que puedas usar la app, ver tus resúmenes y calcular el beneficio. No hay publicidad, no se venden datos y no se usa inteligencia artificial.',
      'Base legal: la ejecución del servicio que pides al registrarte (artículo 6.1.b del RGPD). La ubicación solo se usa si tú la activas.',
      'Ubicación: solo se pide cuando pulsas el botón de GPS. Se usa para pedir el tiempo a Open-Meteo, que recibe las coordenadas aproximadas pero no tu nombre. Puedes quitar el permiso en los ajustes del móvil cuando quieras.',
      'Entrar con Google (opcional): si eliges Continuar con Google, Google nos manda tu nombre y un número que identifica tu cuenta de Google. No pedimos tu email. Google trata tus datos según su propia política de privacidad.',
      'Dónde se guardan: en tu dispositivo y en Amazon Web Services (AWS), que actúa como encargado del tratamiento con su contrato de protección de datos (DPA). Mientras la app sea un proyecto de clase el servidor está en Estados Unidos (us-east-1); esa transferencia está cubierta por el Marco de Privacidad de Datos UE-EE. UU., al que AWS está adherida, y por las cláusulas contractuales tipo de su DPA. Para publicarla se pasa a la Unión Europea (España, eu-south-2). La conexión va cifrada (HTTPS) y los datos se guardan cifrados. La letra de la app va incluida en ella y no se descarga de ningún servidor externo.',
      'Cuánto tiempo: mientras tengas la cuenta. Si la borras, se borran tus datos en el momento, también del servidor. La base de datos tiene una copia de seguridad automática de los últimos 35 días solo para recuperarla si hay un fallo; pasado ese plazo tus datos tampoco están en la copia.',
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
      'Podemos cambiar estas condiciones. Si cambian, la app te las enseña otra vez al entrar y tienes que aceptarlas para seguir.',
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
      'What we store: your name, username, encrypted password (kept by Amazon Cognito, never by us), language and the garden data you enter (seasons, plots, sowings, watering and harvests). If you want, also the city or location of the garden and the photos you choose for your profile or your plots. Only you can see the photos and they are deleted when you remove them, delete the plot or delete the account.',
      'Why: so you can use the app, see your summaries and calculate profit. There are no ads, data is not sold and no artificial intelligence is used.',
      'Legal basis: providing the service you ask for when you sign up (article 6.1.b GDPR). Location is only used if you turn it on.',
      'Location: only requested when you tap the GPS button. It is used to ask Open-Meteo for the weather, which receives approximate coordinates but not your name. You can remove the permission in your phone settings at any time.',
      'Sign in with Google (optional): if you choose Continue with Google, Google sends us your name and a number that identifies your Google account. We do not ask for your email. Google processes your data under its own privacy policy.',
      'Where it is stored: on your device and on Amazon Web Services (AWS), which acts as data processor under its data processing addendum (DPA). While the app is a class project the server is in the United States (us-east-1); that transfer is covered by the EU-US Data Privacy Framework, which AWS has joined, and by the standard contractual clauses in its DPA. To publish it, it moves to the European Union (Spain, eu-south-2). The connection is encrypted (HTTPS) and data is stored encrypted. The app font is bundled in the app and is not downloaded from any external server.',
      'How long: while you keep your account. If you delete it, your data is deleted at once, on the server too. The database has an automatic backup of the last 35 days only to recover it after a failure; after that time your data is not in the backup either.',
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
      'These terms may change. If they do, the app shows them again when you sign in and you must accept them to continue.',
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
