/* =============================================================================
   config.js — CENTRALIZACIÓN DE INFORMACIÓN PERSONAL
   =============================================================================
   Todo lo personal (nombres, fechas, lugares, coordenadas, fotos y textos)
   se modifica ÚNICAMENTE en este archivo. No hace falta tocar nada más.

   INSTRUCCIONES RÁPIDAS:
   1. Reemplaza «Nombre de ella» y «Tu nombre».
   2. Escribe las fechas y lugares reales de vuestra historia.
   3. Pon las coordenadas (lat, lng) de los dos lugares.
      → Cómo conseguir coordenadas: abre Google Maps, haz clic derecho sobre el
        punto exacto y elige "¿Qué hay aquí?". Verás los números tipo
        40.416775, -3.703790. El primero va en "lat", el segundo en "lng".
   4. (Opcional) Guarda las fotos en assets/images/ y pon su ruta en "foto".
   5. Personaliza los textos de las cartas y los recuerdos a tu gusto.
   ========================================================================== */

const CONFIG = {
  /* ---------- Nombres ---------- */
  herName: '<<mi princesa',
  myName: '«papucho»',

  /* ---------- Primer lugar: donde nos conocimos ---------- */
  dondeNosConocimos: {
    nombre: 'Proyecto CDI',
    fecha: '7 de julio de 2024',
    lat: 9.2614,                                 // Magangué, Colombia
    lng: -74.7769823,
    foto: '',                                 // ej: 'assets/images/primera-vez.jpg'
    descripcion: 'En este lugar, un 7 de julio de 2024, la vida nos puso en el mismo camino. No lo sabíamos aún, pero ese día empezó todo.',
    recuerdo: 'Donde una conversación cualquiera se convirtió en el comienzo de nosotros. 💛'
  },

  /* ---------- Segundo lugar: donde volvimos a estar juntos ---------- */
  dondeVolvimos: {
    nombre: 'Centro Histórico',
    fecha: '17 de agosto de 2024',
    lat: 10.4252736,                             // Cartagena de Indias, Colombia
    lng: -75.5512328,
    foto: '',
    descripcion: 'El 17 de agosto de 2024, entre calles coloniales y atardeceres dorados, volvimos a ser novios. Aquí dijimos sí otra vez.',
    recuerdo: 'El día en que todo volvió a encajar en su lugar. 💍'
  },

  /* ---------- Texto de la carta de amor ----------
     Se escribe progresivamente, párrafo a párrafo. Añade o quita párrafos
     libremente. */
  carta: {
    saludo: 'Hola, mi vida:',
    parrafos: [
      'Desde que llegaste a mi vida, los días dejan de ser solo días: se convierten en recuerdos que quiero guardar uno detrás de otro. Y en medio de todo, siempre estás tú, con esa sonrisa que me desarma.',
      'No sé explicar del todo lo que siento, pero sí sé que contigo todo es más sencillo. Tu voz, tu forma de mirarme, la manera en que haces de lo ordinario algo extraordinario… todo eso se quedó conmigo.',
      'Gracias por cada risa, por cada abrazo y también por los silencios, porque hasta en esos momentos contigo me siento en casa. Quiero seguir descubriendo contigo todos los capítulos que nos faltan.',
      'Esta carta es solo una forma bonita de decirte algo que ya sabes: te elijo, hoy y siempre. 💛'
    ],
    despedida: 'Con todo mi amor,'
  },

  /* ---------- Línea del tiempo ----------
     Cada evento: fecha, título, descripción y (opcional) foto.
     Si dejas "foto" vacío se muestra una decoración floral en su lugar. */
  lineaTiempo: [
    {
      fecha: '7 de julio de 2024',
      titulo: 'El día que nos conocimos',
      texto: 'Nuestra primera salida. Un día parecido a cualquier otro que se convirtió en el inicio de todo: nuestras primeras risas, nuestras primeras miradas y ese nervio bonito que todavía no sabíamos nombrar.',
      foto: 'assets/images/dia-que-nos-conocimos.jpg'
    },
    {
      fecha: '«Fecha»',
      titulo: 'Nuestro primer recuerdo especial',
      texto: 'Mi primer viaje junto a ella. Maletas, carretera y mil ganas de llegar… pero el viaje ya había empezado: cada parada fue un recuerdo más para guardar.',
      foto: 'assets/images/primer-viaje-juntos.jpg'
    },
    {
      fecha: '«Fecha»',
      titulo: 'El momento en que nos volvimos a enamorar',
      texto: 'La primera vez que llegó a Cartagena. Su primera visita, su primera sonrisa frente al mar… y ese día supe que quería seguir descubriendo el mundo a su lado.',
      foto: 'assets/images/llegada-cartagena.jpg'
    },
    {
      fecha: '17 de agosto de 2024',
      titulo: 'El día que volvimos a ser novios',
      texto: 'Un 17 de agosto de 2024, en el Centro Histórico, volvimos a decirnos sí. Ese día la historia se escribió de nuevo, y esta vez para siempre.',
      foto: 'assets/images/volvimos-novios.jpg'
    },
    {
      fecha: 'Por escribir',
      titulo: 'Los momentos que todavía nos quedan por vivir',
      texto: 'Estas son solo algunas caras de nuestra historia… y lo mejor es que la lista sigue creciendo. Cada foto es una promesa: aún nos faltan mil días por vivir juntos.',
      fotos: [
        'assets/images/momento-01.jpg',
        'assets/images/momento-02.jpg',
        'assets/images/momento-03.jpg',
        'assets/images/momento-04.jpg',
        'assets/images/momento-05.jpg',
        'assets/images/momento-06.jpg',
        'assets/images/momento-07.jpg'
      ]
    }
  ],

  /* ---------- Pregunta 1: primer encuentro ---------- */
  preguntaEncuentro: {
    titulo: '¿Recuerdas nuestro primer encuentro?',
    pista: 'Cuéntamelo con tus palabras… yo también lo recuerdo, pero quiero leerlo desde tu vista.'
  },

  /* ---------- Pregunta 2: qué le gusta de nosotros ---------- */
  preguntaGusto: {
    titulo: '¿Qué es lo que más te gusta de nosotros?',
    opciones: [
      'Nuestras risas sin motivo',
      'Cómo nos entendemos sin hablar',
      'Que juntos todo parece más fácil',
      'Los planes inesperados',
      'Nuestros abrazos de larga duración',
      'Que me haces creer en los cuentos'
    ]
  },

  /* ---------- Pregunta 3: mensaje para mí ---------- */
  mensajeParaMi: {
    titulo: 'Un mensaje para mí',
    pista: 'Escríbeme lo que quieras… lo guardaré aquí como un tesoro.'
  },

  /* ---------- Pregunta 4: seguir escribiendo la historia ---------- */
  preguntaSeguir: {
    titulo: '¿Te gustaría seguir escribiendo nuestra historia?',
    opciones: [
      'Sí, contigo siempre toda mi vida 💛',
  
     
    ]
  },

  /* ---------- Carta final (editable por ella en la página) ---------- */
  cartaFinal: {
    titulo: 'Para ti, siempre',
    texto:
      'Si llegaste hasta aquí, entonces ya lo sabes: nuestra historia es de las que se quedan. ' +
      'Gracias por ser mi persona favorita, por cada día a tu lado y por todos los que vendrán. ' +
      'Te prometo seguir eligiéndote en lo grande y en lo pequeño, en los días de sol y en los días de lluvia.'
  },

  /* ---------- Frase destacada final ---------- */
  fraseFinal: 'No sé cuántas páginas tendrá nuestra historia, pero sí sé con quién quiero seguir escribiéndola. Contigo. 💛',

  /* ---------- Mensaje de despedida ----------
     Aparece al pulsar «Volver a leer nuestra historia». */
  despedida: {
    titulo: 'Y esto no termina aquí…',
    texto:
      'Gracias por quedarte hasta el final. Si esta carta tuviera mil páginas, las escribiría todas contigo: ' +
      'en cada una aparecerías tú, con esa sonrisa que me vuelve loco. ' +
      'Te elijo hoy, te elegiré mañana y todos los días que nos falten. ' +
      'Eres mi lugar favorito en el mundo y la mejor parte de mis días. 💛',
    firma: 'Con todo mi amor,',
    boton: 'Volver a leer nuestra historia ↺'
  },

  /* ---------- Nuestra próxima cita (con cuenta atrás) ----------
     "fecha" en formato AAAA-MM-DD (la cuenta atrás usa la medianoche local).
     Si la fecha ya pasó, la web muestra un mensaje bonito en su lugar. */
  cita: {
    fecha: '2026-12-17',
    fechaTexto: '17 de diciembre',
    titulo: 'Cumplimos mes 🥐',
    texto: 'El 17 de diciembre cumplimos mes… y la mejor manera de celebrarlo es un desayuno juntos. Nada de grandes planes: solo nosotros, algo rico y todo el tiempo del mundo para mirarnos a los ojos.',
    boton: '¡Ahí estaré! 💛',
    mensaje: '¡Contado! Entonces será el 17… no veo la hora. ✨'
  },

  /* ---------- Música de fondo ----------
     "M.A.I" de Milo J, en bucle y a volumen moderado (0 a 1).
     Cambia "ruta" por cualquier otro MP3 dentro de assets/audio/.
     Deja "activa": false para que no empiece sola. */
  musica: {
    activa: true,
    ruta: 'assets/audio/milo-j-mai.mp3',
    volumen: 0.35
  }
};

// Exponer en window para facilitar depuración desde la consola del navegador
window.CONFIG = CONFIG;
