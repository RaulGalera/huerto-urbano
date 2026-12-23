export const VERSION_LEGAL = '2026-12-22.2';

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
      'Qué datos guardamos: tu nombre, tu usuario, tu contraseña cifrada (la guarda Amazon Cognito, nunca nosotros), el idioma, tus preferencias (tema, tamaño de letra, modo) y los datos del huerto que apuntas (temporadas, parcelas, siembras, riegos, cosechas, plagas y tratamientos, semillas que tienes, plano y notas). Si tú quieres, también la ciudad o la ubicación del huerto, las fotos que elijas para tu perfil, tus parcelas, tus siembras o tus cosechas y la conexión con tus sensores de riego. No pedimos tu email, tu teléfono ni tu DNI.',
      'Para qué: para que puedas usar la app, ver tus resúmenes, calcular el beneficio, avisarte de riegos y siembras y regar solo si tienes sensores. No hay publicidad, no se venden datos, no se hacen perfiles para anuncios, no se toman decisiones automáticas sobre ti y no se usa inteligencia artificial.',
      'Base legal: la ejecución del servicio que pides al registrarte (artículo 6.1.b del RGPD). La ubicación, la cámara, las fotos, los avisos y los sensores se basan en tu consentimiento (artículo 6.1.a): solo se usan si tú los activas y puedes quitarlos cuando quieras sin que afecte al resto de la app.',
      'Permisos del móvil: cámara y galería, solo cuando pulsas Añadir foto o Hacer foto; notificaciones, solo si activas los avisos (se programan en tu móvil, sin pasar por ningún servidor); ubicación, solo cuando pulsas el botón de GPS. Puedes quitar cualquier permiso en los ajustes del móvil.',
      'Fotos: antes de subirla, la app comprueba que es una foto, la hace más pequeña y la vuelve a guardar como JPEG nuevo, sin los datos ocultos de la cámara (como la ubicación GPS). Solo las ves tú y las personas que invites a tu huerto (la de perfil, solo tú), y se borran al quitarlas, al borrar la parcela, la siembra o la cosecha, o al borrar la cuenta.',
      'Tiempo y ubicación: para enseñarte el tiempo y ajustar las fechas de siembra al clima de tu zona se manda a Open-Meteo el nombre de la ciudad que buscas o unas coordenadas aproximadas, nunca tu nombre ni tu cuenta.',
      'Probar sin cuenta (opcional): puedes usar la app sin registrarte. Lo que apuntes, también las fotos, se guarda solo en tu dispositivo y no nos llega. Solo si pides el tiempo se manda la ciudad o las coordenadas, como se explica arriba. Lo puedes borrar en Mi cuenta, y solo pasa a una cuenta si la creas y lo dejas marcado.',
      'Entrar con Google (opcional): si eliges Continuar con Google, Google nos manda tu nombre y un número que identifica tu cuenta de Google. No pedimos tu email. Google trata tus datos según su propia política de privacidad.',
      'Sensores de riego (opcional): si conectas sensores o válvulas de Tuya, guardamos el id de tus dispositivos y tus claves de Tuya cifradas, y hablamos con Tuya Cloud para leer la humedad y abrir la válvula. Tuya trata esos datos según su propia política de privacidad. Si no conectas nada, no se manda nada a Tuya.',
      'Huerto compartido (opcional): si invitas a otras personas a tu huerto con un código, verán tus parcelas, temporadas, siembras, riegos, cosechas, plagas, el plano y las fotos de las parcelas, las siembras y las cosechas, y podrán apuntar riegos, siembras, cosechas y plagas. Tú verás su nombre y la fecha en que entraron. No ven tu perfil, tus ajustes, tu ubicación del tiempo, tus semillas ni tus sensores. Si entras en el huerto de otra persona, ella ve tu nombre y lo que apuntes allí se queda en su huerto. Puedes quitar el código, sacar a alguien o salir cuando quieras, y al borrar la cuenta se quita todo. Lo que se comparte se basa en tu consentimiento (artículo 6.1.a).',
      'Con quién se comparten: con nadie más que las personas que tú invites a tu huerto y los servicios que hacen funcionar la app y que se han nombrado aquí: Amazon Web Services (encargado del tratamiento), Open-Meteo, y Google o Tuya solo si los usas. No hay analítica, ni rastreadores, ni SDK de publicidad.',
      'Dónde se guardan: en tu dispositivo y en Amazon Web Services (AWS), que actúa como encargado del tratamiento con su contrato de protección de datos (DPA). Mientras la app sea un proyecto de clase el servidor está en Estados Unidos (us-east-1); esa transferencia está cubierta por el Marco de Privacidad de Datos UE-EE. UU., al que AWS está adherida, y por las cláusulas contractuales tipo de su DPA. Para publicarla se pasa a la Unión Europea (España, eu-south-2). La letra de la app va incluida en ella y no se descarga de ningún servidor externo.',
      'Seguridad: la conexión va cifrada (HTTPS), los datos se guardan cifrados, la sesión se guarda en el almacén seguro del móvil y caduca, cada usuario solo puede leer sus propios datos y los de los huertos a los que le han invitado, y la app y el servidor rechazan archivos que no son fotos y textos con código. Si alguna vez hubiera una brecha de seguridad que pusiera en riesgo tus datos, avisaríamos a la Agencia Española de Protección de Datos en menos de 72 horas y a ti si te afecta.',
      'Cuánto tiempo: mientras tengas la cuenta. Si la borras, se borran tus datos en el momento, también del servidor. La base de datos tiene una copia de seguridad automática de los últimos 35 días solo para recuperarla si hay un fallo; pasado ese plazo tus datos tampoco están en la copia. Los registros de errores del servidor no llevan datos personales y se borran a los 90 días.',
      'Tus derechos: acceso, rectificación, supresión, oposición, limitación y portabilidad, y retirar tu consentimiento cuando quieras. Puedes ver y corregir tus datos en Mi cuenta, borrar la cuenta en Borrar mi cuenta y pedir una copia de tus datos o ejercer el resto escribiendo a ' +
        RESPONSABLE.email +
        '. Te contestamos en menos de un mes. Si no te atendemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).',
      'Menores: hay que tener 14 años o más. Si tienes menos, tienen que registrarte tus padres o tutores.',
      'Borrado sin la app: usa la página web Borrar cuenta de la app o escribe a ' +
        RESPONSABLE.email +
        ' con el asunto Borrar cuenta y la borramos en menos de un mes.',
      'Cambios: si cambiamos esta política, la app te la enseña al entrar con la fecha nueva y te pide aceptarla otra vez.',
    ],
  },
  {
    titulo: 'Almacenamiento en tu dispositivo y cookies',
    parrafos: [
      'La app no usa cookies de publicidad ni de análisis, ni de nadie más. Solo guarda en tu móvil o en tu navegador lo necesario para funcionar: la sesión iniciada, tus preferencias, una copia de tus datos para poder usar la app sin conexión y las fotos que ya has visto, para no descargarlas otra vez.',
      'Como es almacenamiento técnico imprescindible, la ley (artículo 22.2 de la LSSI) no exige pedirte permiso, pero te lo contamos. Se borra al cerrar sesión, al borrar la cuenta o al desinstalar la app o borrar los datos del navegador.',
    ],
  },
  {
    titulo: 'Aviso legal',
    parrafos: [
      'Titular: ' +
        RESPONSABLE.nombre +
        ', proyecto final del ciclo de Desarrollo de Aplicaciones Multiplataforma (2 DAM). Contacto: ' +
        RESPONSABLE.email +
        '.',
      'La app es gratuita y no vende nada. Cumple la Ley 34/2002 de servicios de la sociedad de la información (LSSI), el RGPD, la Ley Orgánica 3/2018 (LOPDGDD) y las normas de Google Play y App Store sobre datos de usuario.',
      'Propiedad intelectual: el código de la app se publica con licencia MIT. Los iconos son de colecciones libres con licencia MIT (Ionicons, Material Design Icons y Fluent Emoji de Microsoft) y la letra Fraunces tiene licencia SIL Open Font. Los datos del tiempo son de Open-Meteo (open-meteo.com) con licencia CC BY 4.0.',
    ],
  },
  {
    titulo: 'Condiciones de uso',
    parrafos: [
      'Para qué sirve: la app sirve para apuntar el trabajo de tu huerto. Los precios, el tiempo, los consejos y las fechas de cosecha son orientativos y no sustituyen tu propio criterio.',
      'Tu cuenta: tienes que tener 14 años o más y dar datos verdaderos. Eres responsable de guardar bien tu contraseña y de lo que se haga con tu cuenta.',
      'Qué puedes subir: solo fotos de tu huerto o tuyas. No subas fotos de otras personas sin su permiso, ni nada ilegal, ofensivo o que no sea tuyo. Tampoco se puede meter código, enlaces raros ni archivos que no sean fotos: la app y el servidor los rechazan.',
      'Lo que es tuyo: tus datos y tus fotos siguen siendo tuyos. Solo los guardamos para enseñártelos a ti y no los usamos para nada más.',
      'Uso prohibido: no intentes entrar en cuentas de otros, atacar o saturar el servidor ni saltarte las protecciones de la app. Si pasa, podemos bloquear la cuenta.',
      'Riego automático: si conectas una válvula, revisa de vez en cuando que riega bien. La app puede fallar o quedarse sin conexión, y no nos hacemos responsables de daños en las plantas o de agua gastada por un fallo del sensor, de la válvula o de internet.',
      'Disponibilidad: es un proyecto de clase y se ofrece tal cual, sin garantía de que funcione siempre. Si un día se cierra, avisaremos con tiempo para que puedas pedir una copia de tus datos.',
      'Darte de baja: puedes borrar tu cuenta cuando quieras desde la app o desde la web, sin coste.',
      'Cambios: podemos cambiar estas condiciones. Si cambian, la app te las enseña otra vez al entrar y tienes que aceptarlas para seguir.',
      'Ley aplicable: estas condiciones se rigen por la ley española. Si eres consumidor, puedes reclamar ante los tribunales de tu domicilio.',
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
      'What we store: your name, username, encrypted password (kept by Amazon Cognito, never by us), language, your preferences (theme, text size, mode) and the garden data you enter (seasons, plots, sowings, watering, harvests, pests and treatments, seeds you own, plan and notes). If you want, also the city or location of the garden, the photos you choose for your profile, plots, sowings or harvests and the connection to your watering sensors. We do not ask for your email, phone number or ID.',
      'Why: so you can use the app, see your summaries, calculate profit, get watering and sowing reminders and water automatically if you have sensors. There are no ads, data is not sold, no advertising profiles are built, no automated decisions are made about you and no artificial intelligence is used.',
      'Legal basis: providing the service you ask for when you sign up (article 6.1.b GDPR). Location, camera, photos, reminders and sensors are based on your consent (article 6.1.a): they are only used if you turn them on and you can turn them off at any time without affecting the rest of the app.',
      'Phone permissions: camera and gallery, only when you tap Add photo or Take photo; notifications, only if you turn on reminders (they are scheduled on your phone, without any server); location, only when you tap the GPS button. You can remove any permission in your phone settings.',
      'Photos: before uploading, the app checks that it is a photo, makes it smaller and saves it again as a new JPEG, without the hidden camera data (such as GPS location). Only you and the people you invite to your garden can see them (your profile photo, only you), and they are deleted when you remove them, delete the plot, sowing or harvest, or delete the account.',
      'Weather and location: to show the weather and adjust the sowing dates to your local climate, the name of the city you search or approximate coordinates are sent to Open-Meteo, never your name or account.',
      'Try without an account (optional): you can use the app without signing up. What you log, including photos, is stored only on your device and never reaches us. Only if you ask for the weather are the city or coordinates sent, as explained above. You can delete it in My account, and it only moves to an account if you create one and leave the box ticked.',
      'Sign in with Google (optional): if you choose Continue with Google, Google sends us your name and a number that identifies your Google account. We do not ask for your email. Google processes your data under its own privacy policy.',
      'Watering sensors (optional): if you connect Tuya sensors or valves, we store your device ids and your Tuya keys encrypted, and we talk to Tuya Cloud to read moisture and open the valve. Tuya processes that data under its own privacy policy. If you do not connect anything, nothing is sent to Tuya.',
      "Shared garden (optional): if you invite other people to your garden with a code, they will see your plots, seasons, sowings, watering, harvests, pests, the garden plan and the photos of plots, sowings and harvests, and they can log watering, sowings, harvests and pests. You will see their name and the date they joined. They do not see your profile, your settings, your weather location, your seeds or your sensors. If you join someone else's garden, that person sees your name and what you log there stays in their garden. You can remove the code, remove someone or leave whenever you want, and deleting the account removes everything. What is shared is based on your consent (article 6.1.a).",
      'Who we share it with: nobody except the people you invite to your garden and the services that run the app and are named here: Amazon Web Services (data processor), Open-Meteo, and Google or Tuya only if you use them. There is no analytics, no trackers and no advertising SDK.',
      'Where it is stored: on your device and on Amazon Web Services (AWS), which acts as data processor under its data processing addendum (DPA). While the app is a class project the server is in the United States (us-east-1); that transfer is covered by the EU-US Data Privacy Framework, which AWS has joined, and by the standard contractual clauses in its DPA. To publish it, it moves to the European Union (Spain, eu-south-2). The app font is bundled in the app and is not downloaded from any external server.',
      'Security: the connection is encrypted (HTTPS), data is stored encrypted, the session is kept in the phone secure storage and expires, each user can only read their own data and that of the gardens they have been invited to, and the app and the server reject files that are not photos and text containing code. If there were ever a security breach that put your data at risk, we would tell the Spanish Data Protection Agency within 72 hours and you if it affects you.',
      'How long: while you keep your account. If you delete it, your data is deleted at once, on the server too. The database has an automatic backup of the last 35 days only to recover it after a failure; after that time your data is not in the backup either. Server error logs have no personal data and are deleted after 90 days.',
      'Your rights: access, rectification, erasure, objection, restriction and portability, and withdrawing your consent at any time. You can see and fix your data in My account, delete the account in Delete my account and ask for a copy of your data or use the other rights by writing to ' +
        RESPONSABLE.email +
        '. We answer within one month. You can complain to the Spanish Data Protection Agency (www.aepd.es).',
      'Minors: you must be 14 or older. If you are younger, your parents or guardians must sign you up.',
      'Delete without the app: use the app Delete account web page or write to ' +
        RESPONSABLE.email +
        ' with the subject Delete account and we will delete it within one month.',
      'Changes: if we change this policy, the app shows it when you sign in with the new date and asks you to accept it again.',
    ],
  },
  {
    titulo: 'Storage on your device and cookies',
    parrafos: [
      "The app does not use advertising or analytics cookies, or anyone else's. It only stores on your phone or browser what it needs to work: the signed-in session, your preferences, a copy of your data so you can use the app offline and the photos you have already seen, so they are not downloaded again.",
      'As this is essential technical storage, the law (article 22.2 of the Spanish LSSI) does not require asking for permission, but we tell you about it. It is deleted when you sign out, delete the account, uninstall the app or clear the browser data.',
    ],
  },
  {
    titulo: 'Legal notice',
    parrafos: [
      'Owner: ' +
        RESPONSABLE.nombre +
        ', final project of the Multiplatform Application Development course (2 DAM). Contact: ' +
        RESPONSABLE.email +
        '.',
      'The app is free and sells nothing. It follows the Spanish LSSI (Law 34/2002), the GDPR, the LOPDGDD (Organic Law 3/2018) and the Google Play and App Store user data rules.',
      'Intellectual property: the app code is published under the MIT licence. The icons come from free MIT-licensed collections (Ionicons, Material Design Icons and Microsoft Fluent Emoji) and the Fraunces font is under the SIL Open Font licence. Weather data is from Open-Meteo (open-meteo.com) under CC BY 4.0.',
    ],
  },
  {
    titulo: 'Terms of use',
    parrafos: [
      'What it is for: the app helps you log your garden work. Prices, weather, tips and harvest dates are only a guide and do not replace your own judgement.',
      'Your account: you must be 14 or older and give true details. You are responsible for keeping your password safe and for what is done with your account.',
      'What you can upload: only photos of your garden or of yourself. Do not upload photos of other people without their permission, or anything illegal, offensive or not yours. Code, strange links and files that are not photos are not allowed either: the app and the server reject them.',
      'What is yours: your data and photos remain yours. We only store them to show them to you and do not use them for anything else.',
      'Forbidden use: do not try to get into other accounts, attack or overload the server or get around the app protections. If that happens, we may block the account.',
      'Automatic watering: if you connect a valve, check from time to time that it waters properly. The app may fail or lose connection, and we are not liable for plant damage or wasted water caused by a sensor, valve or internet failure.',
      'Availability: this is a class project and is offered as is, with no guarantee that it will always work. If it ever closes, we will give notice so you can ask for a copy of your data.',
      'Leaving: you can delete your account whenever you want from the app or the web, free of charge.',
      'Changes: these terms may change. If they do, the app shows them again when you sign in and you must accept them to continue.',
      'Governing law: these terms are governed by Spanish law. If you are a consumer, you can go to the courts where you live.',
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
