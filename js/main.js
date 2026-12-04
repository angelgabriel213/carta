/* =============================================================================
   main.js — Lógica de la carta de amor interactiva
   Secciones: bienvenida → carta (escritura progresiva) → color favorito →
   mapa → línea del tiempo → preguntas románticas → sorpresa final.
   Todas las respuestas se guardan en localStorage.
   ========================================================================== */

(() => {
  'use strict';

  /* ==========================================================================
     0. Utilidades
     ========================================================================== */

  /** Guarda un valor en localStorage de forma segura (modo privado, etc.). */
  const almacenar = (clave, valor) => {
    try { localStorage.setItem(`carta:${clave}`, JSON.stringify(valor)); } catch (_) { /* sin soporte */ }
  };

  /** Lee un valor de localStorage. */
  const leer = (clave, defecto = null) => {
    try {
      const v = localStorage.getItem(`carta:${clave}`);
      return v === null ? defecto : JSON.parse(v);
    } catch (_) { return defecto; }
  };

  /** @param {string} id */
  const $ = (id) => document.getElementById(id);

  /** Activa las animaciones "aparece" cuando los elementos entran en pantalla. */
  function observarApariciones() {
    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll('.aparece').forEach((el) => observer.observe(el));
  }

  /** Lanza una lluvia de confeti en los colores dados. */
  function confeti(colores, cantidad = 40) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < cantidad; i++) {
      const g = document.createElement('div');
      g.className = 'confeti';
      g.style.left = Math.random() * 100 + 'vw';
      g.style.background = colores[Math.floor(Math.random() * colores.length)];
      g.style.animationDuration = 2.4 + Math.random() * 2 + 's';
      g.style.animationDelay = Math.random() * 0.6 + 's';
      g.style.transform = `rotate(${Math.random() * 360}deg)`;
      document.body.appendChild(g);
      setTimeout(() => g.remove(), 5200);
    }
  }

  /* ==========================================================================
     0b. Música de fondo (se activa con el gesto de abrir el sobre)
     ========================================================================== */
  const Musica = (() => {
    let audio = null;
    let btn = null;
    let iniciada = false;

    function init() {
      audio = $('musica');
      btn = $('btn-musica');
      if (!audio || !btn) return;

      btn.addEventListener('click', () => {
        if (audio.paused) {
          audio.play().catch(() => { /* sin audio: se queda silencio */ });
        } else {
          audio.pause();
        }
      });

      // Sincroniza el estado visual del botón con el audio real
      audio.addEventListener('play', () => btn.setAttribute('aria-pressed', 'true'));
      audio.addEventListener('pause', () => btn.setAttribute('aria-pressed', 'false'));

      // Si ella había silenciado la música, se recuerda
      if (leer('musicaSilenciada', false)) audio.muted = true;
    }

    /** Empieza a sonar (llamado desde el gesto de abrir el sobre). */
    function empezar() {
      if (!audio || !btn) return;
      // El botón aparece siempre al abrir la experiencia
      btn.hidden = false;
      if (iniciada || CONFIG.musica?.activa === false) return;
      iniciada = true;
      const cfg = CONFIG.musica || {};
      // Ruta y volumen desde CONFIG (config.js es la única fuente)
      if (cfg.ruta && audio.getAttribute('src') !== cfg.ruta) audio.src = cfg.ruta;
      if (typeof cfg.volumen === 'number') audio.volume = cfg.volumen;
      audio.play().catch(() => { /* el navegador puede bloquearla: hay botón */ });
    }

    /** Guarda el estado de silencio para la próxima visita. */
    function recordarSilencio() {
      if (audio) almacenar('musicaSilenciada', audio.muted);
    }

    return { init, empezar, recordarSilencio };
  })();

  /* ==========================================================================
     0c. Barra de progreso de lectura (parte superior)
     ========================================================================== */
  function iniciarProgreso() {
    const barra = $('progreso');
    const relleno = $('progreso-relleno');
    if (!barra || !relleno) return;

    let pendiente = false;
    function actualizar() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      relleno.style.width = pct.toFixed(1) + '%';
      barra.classList.toggle('visible', window.scrollY > 40);
      pendiente = false;
    }

    window.addEventListener('scroll', () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    }, { passive: true });
    actualizar();
  }

  /* ==========================================================================
     0d. Onda táctil al pulsar cualquier botón
     ========================================================================== */
  function iniciarOndas() {
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.boton');
      if (!b) return;
      const onda = document.createElement('span');
      onda.className = 'boton__onda';
      const tam = Math.max(b.offsetWidth, b.offsetHeight);
      onda.style.width = onda.style.height = tam + 'px';
      onda.style.left = (e.clientX - b.getBoundingClientRect().left - tam / 2) + 'px';
      onda.style.top = (e.clientY - b.getBoundingClientRect().top - tam / 2) + 'px';
      b.appendChild(onda);
      setTimeout(() => onda.remove(), 650);
    }, { passive: true });
  }

  /* ==========================================================================
     Visor de fotos (lupa) para las galerías de la línea del tiempo
     ========================================================================== */
  const AmpliarFoto = (() => {
    let capa = null;

    function crear() {
      if (capa) return capa;
      capa = document.createElement('div');
      capa.className = 'visor-fotos';
      capa.setAttribute('role', 'dialog');
      capa.setAttribute('aria-modal', 'true');
      capa.setAttribute('aria-label', 'Foto ampliada');
      capa.hidden = true;
      capa.innerHTML = `
        <button type="button" class="visor-fotos__cerrar" aria-label="Cerrar foto">✕</button>
        <img class="visor-fotos__img" alt="Foto ampliada de nuestra historia">
        <p class="visor-fotos__pista">toca fuera de la foto para cerrar</p>`;
      document.body.appendChild(capa);

      capa.addEventListener('click', (e) => {
        // Tocar en cualquier lugar (foto incluida) cierra el visor
        cerrar();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !capa.hidden) cerrar();
      });
      return capa;
    }

    function abrir(ruta) {
      const c = crear();
      c.querySelector('.visor-fotos__img').src = ruta;
      c.hidden = false;
      document.body.classList.add('no-scroll');
      c.querySelector('.visor-fotos__cerrar').focus();
    }

    function cerrar() {
      if (!capa) return;
      capa.hidden = true;
      document.body.classList.remove('no-scroll');
    }

    return { abrir };
  })();

  /* ==========================================================================
     1. Partículas de fondo (flores, corazones, estrellas suaves)
     ========================================================================== */
  function iniciarParticulas() {
    const canvas = $('particulas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const GLIFOS = ['🌼', '💛', '✨', '🌸', '⭐'];
    let particulas = [];
    let ancho = 0;
    let alto = 0;

    function redimensionar() {
      ancho = canvas.width = window.innerWidth;
      alto = canvas.height = window.innerHeight;
      // Menos partículas en móvil para cuidar la batería
      const n = ancho < 600 ? 12 : 22;
      particulas = Array.from({ length: n }, () => nuevaParticula(true));
    }

    function nuevaParticula(inicial = false) {
      return {
        x: Math.random() * ancho,
        y: inicial ? Math.random() * alto : alto + 30,
        vy: 0.25 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 0.35,
        giro: Math.random() * Math.PI * 2,
        giroVel: (Math.random() - 0.5) * 0.015,
        tam: 14 + Math.random() * 16,
        alfa: 0.25 + Math.random() * 0.4,
        glifo: GLIFOS[Math.floor(Math.random() * GLIFOS.length)]
      };
    }

    function pintar() {
      ctx.clearRect(0, 0, ancho, alto);
      for (const p of particulas) {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.y / 90) * 0.2;
        p.giro += p.giroVel;
        if (p.y < -40) Object.assign(p, nuevaParticula());

        ctx.save();
        ctx.globalAlpha = p.alfa;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.font = `${p.tam}px serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.glifo, 0, 0);
        ctx.restore();
      }
      requestAnimationFrame(pintar);
    }

    redimensionar();
    window.addEventListener('resize', redimensionar);
    if (!reducido) pintar();
    else { // versión estática, sin animación
      particulas.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alfa;
        ctx.font = `${p.tam}px serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.glifo, p.x, p.y);
        ctx.restore();
      });
    }
  }

  /* ==========================================================================
     2. Bienvenida: apertura del sobre y transición a la carta
     ========================================================================== */
  function iniciarBienvenida() {
    const bienvenida = $('bienvenida');
    const sobre = $('sobre');
    const btnAbrir = $('btn-abrir');
    const experiencia = $('experiencia');
    let abriendo = false;

    function abrir() {
      if (abriendo) return;
      abriendo = true;

      // La música empieza con este gesto (política de autoplay de los navegadores)
      Musica.empezar();

      sobre.classList.add('abierto');
      btnAbrir.disabled = true;

      // Espera a que la solapa se abra y la carta salga…
      setTimeout(() => {
        bienvenida.classList.add('abriendo');
        // …y luego una transición suave hacia la experiencia
        setTimeout(() => {
          bienvenida.classList.add('oculta');
          experiencia.hidden = false;
          // forzar reflow para que la transición de opacidad funcione
          void experiencia.offsetWidth;
          experiencia.classList.add('visible');
          document.body.classList.remove('no-scroll');
          bienvenida.setAttribute('aria-hidden', 'true');

          // Lanzamiento de corazoncitos de bienvenida
          confeti(['#F2C744', '#FBD5DE', '#F7E7CE'], 26);

          // Enfocar la sección de la carta para lectores de pantalla
          const carta = $('carta');
          carta.setAttribute('tabindex', '-1');
          carta.focus({ preventScroll: true });

          // Iniciar la escritura progresiva de la carta
          Carta.empezar();

          // Preparar el mapa (solo cuando la sección existe en el DOM)
          prepararApariciones();
        }, 850);
      }, 950);
    }

    document.body.classList.add('no-scroll');
    btnAbrir.addEventListener('click', abrir);
    sobre.addEventListener('click', abrir);
    sobre.setAttribute('role', 'button');
    sobre.setAttribute('tabindex', '0');
    sobre.setAttribute('aria-label', 'Abrir el sobre');
    sobre.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); }
    });
  }

  /** Marca como "aparece" las tarjetas principales y las observa. */
  function prepararApariciones() {
    document
      .querySelectorAll('.tarjeta-central, .papel, .seccion__cabecera, .lugar, .linea, .final__carta')
      .forEach((el) => el.classList.add('aparece'));
    observarApariciones();
  }

  /* ==========================================================================
     3. La carta: escritura progresiva párrafo a párrafo
     ========================================================================== */
  const Carta = (() => {
    const contenedorParrafos = () => $('carta-parrafos');
    const saludoEl = () => $('carta-saludo');
    const despedidaEl = () => $('carta-despedida');
    const cursor = () => $('cursor-escribir');
    const btn = () => $('btn-seguir-carta');

    let parrafoActual = 0;      // índice del párrafo que se está escribiendo
    let escribiendo = false;    // evita dobles clics durante la animación
    let listo = false;          // todos los párrafos escritos
    let textoPendiente = '';    // si la animación está a medias, al pulsar se completa

    /** Escribe un texto carácter a carácter dentro de un elemento. */
    function escribir(elemento, texto, alTerminar) {
      escribiendo = true;
      let i = 0;
      textoPendiente = texto;
      const velocidad = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 26;

      function paso() {
        if (velocidad === 0) { // movimiento reducido: texto instantáneo
          elemento.textContent = texto;
          i = texto.length;
        } else {
          i++;
          elemento.textContent = texto.slice(0, i);
        }
        textoPendiente = texto.slice(i);

        if (i < texto.length) {
          elemento._timer = setTimeout(paso, velocidad + Math.random() * 34);
        } else {
          escribiendo = false;
          textoPendiente = '';
          alTerminar();
        }
      }
      paso();
    }

    /** Completa de golpe el párrafo en curso (si pulsó antes de tiempo). */
    function completarActual() {
      const enCurso = contenedorParrafos().querySelector('p[data-escribiendo]');
      if (enCurso && escribiendo) {
        clearTimeout(enCurso._timer);
        enCurso.textContent = enCurso.dataset.completo;
        delete enCurso.dataset.escribiendo;
        escribiendo = false;
        textoPendiente = '';
        avanzar();
      }
    }

    /** Muestra el siguiente párrafo o termina la carta. */
    function avanzar() {
      const parrafos = CONFIG.carta.parrafos;

      if (parrafoActual < parrafos.length) {
        const p = document.createElement('p');
        p.dataset.escribiendo = '1';
        p.dataset.completo = parrafos[parrafoActual];
        contenedorParrafos().appendChild(p);

        const indice = parrafoActual;
        parrafoActual++;

        escribir(p, parrafos[indice], () => {
          delete p.dataset.escribiendo;
          actualizarBoton();
        });
      } else {
        // Carta terminada: mostrar despedida y cambiar el botón
        const desp = despedidaEl();
        desp.hidden = false;
        desp.textContent = `${CONFIG.carta.despedida} ${CONFIG.myName}`;
        cursor().classList.add('listo');
        listo = true;
        actualizarBoton();
        confeti(['#F2C744', '#FBD5DE'], 18);
      }
    }

    /** Configura el texto del botón según el estado. */
    function actualizarBoton() {
      const b = btn();
      if (listo) {
        b.textContent = 'Descubrir algo más de ti 🎨';
        b.dataset.destino = 'color';
      } else {
        b.textContent = parrafoActual > 1 ? 'Continuar leyendo 💛' : 'Continuar descubriendo 💛';
        b.dataset.destino = 'carta';
      }
    }

    function empezar() {
      saludoEl().textContent = CONFIG.carta.saludo;
      avanzar(); // escribe el primer párrafo

      btn().addEventListener('click', () => {
        if (escribiendo) { completarActual(); return; }
        if (!listo) { avanzar(); return; }
        // Carta completa → ir a la sección del color
        mostrarSeccion('color');
      });
    }

    return { empezar };
  })();

  /* ==========================================================================
     4. Utilidad: mostrar una sección oculta con transición suave
     ========================================================================== */
  function mostrarSeccion(id) {
    const sec = $(id);
    if (!sec) return;

    // El mapa necesita su contenedor visible para inicializarse
    if (id === 'mapa' && !sec.hidden) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (!sec.hidden) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    sec.hidden = false;
    void sec.offsetWidth; // reflow
    sec.classList.add('aparece');
    observarApariciones();

    if (id === 'mapa') MapaHistoria.init();

    setTimeout(() => {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  /* ==========================================================================
     5. Su color favorito
     ========================================================================== */

  /** Mapa de colores: [color base, color suave de fondo, color de texto] */
  const PALETA = {
    amarillo: ['#F2C744', '#FFE9A3', '#8A6A12'],
    rosado:   ['#F4A9BC', '#FBD5DE', '#B25A72'],
    azul:     ['#8FBEE8', '#D9ECFB', '#3F6E9B'],
    morado:   ['#B79BE0', '#E9DFF7', '#6A4E9E'],
    verde:    ['#96C9A0', '#DFF2E2', '#4C7A55'],
    rojo:     ['#E87979', '#FADDDD', '#A63C3C'],
    otro:     ['#E8B84B', '#F7E7CE', '#8A6A12']
  };

  const NOMBRES_COLOR = {
    amarillo: 'Amarillo', rosado: 'Rosado', azul: 'Azul',
    morado: 'Morado', verde: 'Verde', rojo: 'Rojo', otro: 'Otro'
  };

  function iniciarColores() {
    const cont = $('colores');
    const form = $('form-color-propio');
    const input = $('input-color-propio');
    const confirmacion = $('color-confirmacion');
    const mensaje = $('color-confirmacion-mensaje');

    // --- Generar tarjetas de color ---
    const claves = ['amarillo', 'rosado', 'azul', 'morado', 'verde', 'rojo', 'otro'];
    claves.forEach((clave) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-op';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.dataset.color = clave;

      const bola = document.createElement('span');
      bola.className = 'color-op__bola';
      // Para "otro" se muestra un arcoíris suave
      bola.style.background = clave === 'otro'
        ? 'conic-gradient(#F4A9BC, #F2C744, #96C9A0, #8FBEE8, #B79BE0, #F4A9BC)'
        : PALETA[clave][0];

      const texto = document.createElement('span');
      texto.textContent = NOMBRES_COLOR[clave];

      btn.append(bola, texto);
      btn.addEventListener('click', () => elegirColor(clave, NOMBRES_COLOR[clave]));
      cont.appendChild(btn);
    });

    // --- Color personalizado ---
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = input.value.trim();
      if (!valor) { input.focus(); return; }
      elegirColor('otro', valor.charAt(0).toUpperCase() + valor.slice(1));
    });

    /**
     * Aplica el color elegido: variables CSS, confirmación, confeti y guardado.
     * @param {boolean} celebrar si es una elección nueva (no al restaurar)
     */
    function elegirColor(clave, nombreMostrado, celebrar = true) {
      // Marcar la tarjeta elegida
      cont.querySelectorAll('.color-op').forEach((b) => {
        b.setAttribute('aria-checked', String(b.dataset.color === clave));
      });

      const [base, suave, texto] = PALETA[clave] || PALETA.otro;
      const raiz = document.documentElement.style;
      raiz.setProperty('--acento', base);
      raiz.setProperty('--acento-suave', suave);
      raiz.setProperty('--acento-texto', texto);

      // Mensaje romántico con el nombre del color
      mensaje.textContent = `Ahora conozco un poquito más de ti. 💛 Elegiste ${nombreMostrado}.`;
      confirmacion.hidden = false;

      // Celebración (solo si es una elección nueva)
      if (celebrar) confeti([base, suave, '#FFFFFF'], 46);

      // Guardar para el resto de la sesión/navegador
      if (celebrar) almacenar('color', { clave, nombre: nombreMostrado });
    }

    // Restaurar color guardado
    const guardado = leer('color');
    if (guardado) elegirColor(guardado.clave, guardado.nombre, false);

    // Botón continuar → mapa
    $('btn-seguir-color').addEventListener('click', () => mostrarSeccion('mapa'));
  }

  /* ==========================================================================
     6. Línea del tiempo (desde CONFIG.lineaTiempo)
     ========================================================================== */
  function iniciarTiempo() {
    const lista = $('linea-tiempo');
    const iconos = ['💛', '🌸', '💞', '💍', '⭐'];

    CONFIG.lineaTiempo.forEach((ev, i) => {
      const li = document.createElement('li');
      li.className = 'evento';

      // Soporta una foto (foto) o varias (fotos) en el mismo acontecimiento
      const rutas = Array.isArray(ev.fotos) && ev.fotos.length
        ? ev.fotos
        : (ev.foto ? [ev.foto] : []);

      let galeria = '';
      if (rutas.length === 1) {
        galeria = `<img class="evento__foto" src="${rutas[0]}" alt="${ev.titulo}" loading="lazy">`;
      } else if (rutas.length > 1) {
        // Galería en miniatura: se puede ampliar tocando cada foto
        galeria = `<div class="evento__galeria">` + rutas.map((ruta, j) =>
          `<button type="button" class="evento__mini" data-ampliar="${ruta}"
                   aria-label="Ampliar foto ${j + 1} de ${rutas.length} de ${ev.titulo}">
             <img src="${ruta}" alt="" loading="lazy">
           </button>`
        ).join('') + `</div>`;
      }

      li.innerHTML = `
        <span class="evento__punto" aria-hidden="true">${iconos[i] || '💛'}</span>
        <article class="evento__tarjeta">
          <p class="evento__fecha">${ev.fecha}</p>
          <h3 class="evento__titulo">${ev.titulo}</h3>
          <p class="evento__texto">${ev.texto}</p>
          ${galeria}
        </article>`;

      lista.appendChild(li);
    });

    // Lupa: ampliar una foto de la galería
    lista.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ampliar]');
      if (btn) AmpliarFoto.abrir(btn.dataset.ampliar);
    });
  }

  /* ==========================================================================
     7. Relleno de textos personales (data-lugar, data-preg, data-final)
     ========================================================================== */
  function rellenarTextos() {
    const p1 = CONFIG.dondeNosConocimos;
    const p2 = CONFIG.dondeVolvimos;

    const datos = {
      '1-nombre': p1.nombre, '1-fecha': p1.fecha,
      '1-descripcion': p1.descripcion, '1-recuerdo': p1.recuerdo,
      '2-nombre': p2.nombre, '2-fecha': p2.fecha,
      '2-descripcion': p2.descripcion, '2-recuerdo': p2.recuerdo,
      '1-titulo': CONFIG.preguntaEncuentro.titulo,
      '1-pista': CONFIG.preguntaEncuentro.pista,
      '2-titulo': CONFIG.preguntaGusto.titulo,
      '3-titulo': CONFIG.mensajeParaMi.titulo,
      '3-pista': CONFIG.mensajeParaMi.pista,
      '4-titulo': CONFIG.preguntaSeguir.titulo,
      'titulo': CONFIG.cartaFinal.titulo,
      'frase': CONFIG.fraseFinal
    };

    // Lugares
    document.querySelectorAll('[data-lugar]').forEach((el) => {
      const v = datos[el.dataset.lugar];
      if (v != null) el.textContent = v;
    });

    // Preguntas
    document.querySelectorAll('[data-preg]').forEach((el) => {
      const v = datos[el.dataset.preg];
      if (v != null) el.textContent = v;
    });

    // Sección final
    document.querySelectorAll('[data-final]').forEach((el) => {
      const v = datos[el.dataset.final];
      if (v != null) el.textContent = v;
    });

    // Fotos de los lugares (opcional)
    [[p1, '1'], [p2, '2']].forEach(([lugar, n]) => {
      const caja = document.querySelector(`[data-lugar="${n}-foto"]`);
      if (caja && lugar.foto) {
        const img = document.createElement('img');
        img.src = lugar.foto;
        img.alt = lugar.nombre;
        img.loading = 'lazy';
        img.className = 'lugar__foto';
        img.style.cssText = 'width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:14px;margin-bottom:.8rem';
        caja.replaceWith(img);
      }
    });
  }

  /* ==========================================================================
     8. Opciones románticas interactivas (4 bloques encadenados)
     ========================================================================== */
  function iniciarMomentos() {
    /* ---- Opción 1: ¿Recuerdas nuestro primer encuentro? ---- */
    $('form-respuesta-1').addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = $('respuesta-1').value.trim();
      if (!valor) { $('respuesta-1').focus(); return; }
      almacenar('respuesta1', valor);
      $('gracias-1').hidden = false;
      e.target.hidden = true;
      confeti(['#F4A9BC', '#F2C744'], 24);
    });

    // Si ya había respondido, mostrar estado guardado
    const r1 = leer('respuesta1');
    if (r1) {
      $('respuesta-1').value = r1;
      $('gracias-1').hidden = false;
    }

    /* ---- Opción 2: qué le gusta de nosotros ---- */
    const cont2 = $('opciones-2');
    CONFIG.preguntaGusto.opciones.forEach((texto, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opcion';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.dataset.indice = String(i);
      btn.textContent = texto;
      btn.addEventListener('click', () => elegirOpcion2(i, texto, btn));
      cont2.appendChild(btn);
    });

    function elegirOpcion2(i, texto, btn) {
      cont2.querySelectorAll('.opcion').forEach((b) =>
        b.setAttribute('aria-checked', String(b === btn)));
      almacenar('gusto', { indice: i, texto });
      const g = $('gracias-2');
      g.textContent = `“${texto}” — también lo anoto en mi corazón. 💛`;
      g.hidden = false;
      confeti(['#F2C744', '#FBD5DE', '#F7E7CE'], 20);
    }

    const gustoGuardado = leer('gusto');
    if (gustoGuardado != null) {
      const btn = cont2.querySelector(`[data-indice="${gustoGuardado.indice}"]`);
      if (btn) elegirOpcion2(gustoGuardado.indice, gustoGuardado.texto, btn);
    }

    /* ---- Opción 3: mensaje para mí ---- */
    $('form-respuesta-3').addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = $('respuesta-3').value.trim();
      if (!valor) { $('respuesta-3').focus(); return; }
      almacenar('respuesta3', valor);
      $('gracias-3').hidden = false;
      confeti(['#F4A9BC', '#F2C744'], 30);
    });
    const r3 = leer('respuesta3');
    if (r3) { $('respuesta-3').value = r3; $('gracias-3').hidden = false; }

    /* ---- Opción 4: seguir escribiendo la historia ---- */
    const cont4 = $('opciones-4');
    const formAlgo = $('form-algo-que-decir');

    CONFIG.preguntaSeguir.opciones.forEach((texto, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opcion';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.dataset.indice = String(i);
      btn.textContent = texto;
      btn.addEventListener('click', () => elegirOpcion4(i, texto, btn));
      cont4.appendChild(btn);
    });

    function elegirOpcion4(i, texto, btn) {
      cont4.querySelectorAll('.opcion').forEach((b) =>
        b.setAttribute('aria-checked', String(b === btn)));
      almacenar('seguir', { indice: i, texto });

      const g = $('gracias-4');
      const panelFinal = $('btn-seguir-4');

      // Cada respuesta tiene una reacción distinta
      if (i === 0) {
        // "Sí, contigo siempre" → lluvia de corazones
        g.textContent = 'Y yo contigo, siempre. 💛';
        g.hidden = false;
        formAlgo.hidden = true;
        lluviaCorazones();
      } else if (i === 1) {
        // "Quiero más aventuras" → confeti de colores
        g.textContent = '¡Entonces preparo la mochila! Nuestras aventuras empiezan hoy. 🌍✨';
        g.hidden = false;
        formAlgo.hidden = true;
        confeti(['#F2C744', '#F4A9BC', '#8FBEE8', '#B79BE0', '#96C9A0'], 55);
      } else {
        // "Tengo algo que decirte" → aparece el campo para escribir
        g.hidden = true;
        formAlgo.hidden = false;
        setTimeout(() => $('algo-que-decir').focus(), 120);
      }

      panelFinal.hidden = false;
    }

    formAlgo.addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = $('algo-que-decir').value.trim();
      if (!valor) { $('algo-que-decir').focus(); return; }
      almacenar('algoQueDecir', valor);
      formAlgo.hidden = true;
      const g = $('gracias-4');
      g.textContent = 'Lo leí con el corazón latiendo. Gracias por decírmelo. 💌';
      g.hidden = false;
      confeti(['#F2C744', '#FBD5DE'], 34);
    });

    const seguirGuardado = leer('seguir');
    if (seguirGuardado != null) {
      const btn = cont4.querySelector(`[data-indice="${seguirGuardado.indice}"]`);
      if (btn) elegirOpcion4(seguirGuardado.indice, seguirGuardado.texto, btn);
    }
    const algoGuardado = leer('algoQueDecir');
    if (algoGuardado) $('algo-que-decir').value = algoGuardado;

    /* ---- Encadenar los bloques 1 → 2 → 3 → 4 ---- */
    $('btn-seguir-1').addEventListener('click', () => mostrarSeccionSiguiente('bloque-1', 'bloque-2'));
    $('btn-seguir-2').addEventListener('click', () => mostrarSeccionSiguiente('bloque-2', 'bloque-3'));
    $('btn-seguir-3').addEventListener('click', () => mostrarSeccionSiguiente('bloque-3', 'bloque-4'));
    $('btn-seguir-4').addEventListener('click', () => mostrarSeccion('final'));
  }

  /** Oculta el bloque actual y muestra el siguiente con animación. */
  function mostrarSeccionSiguiente(actual, siguiente) {
    const a = $(actual);
    const b = $(siguiente);
    if (!b || !b.hidden) return;
    a.style.transition = 'opacity .4s ease, transform .4s ease';
    a.style.opacity = '0';
    a.style.transform = 'translateY(-16px)';
    setTimeout(() => {
      a.hidden = true;
      b.hidden = false;
      void b.offsetWidth;
      b.style.opacity = '0';
      b.style.transform = 'translateY(24px)';
      b.style.transition = 'opacity .6s ease, transform .6s ease';
      requestAnimationFrame(() => {
        b.style.opacity = '1';
        b.style.transform = 'none';
      });
      b.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 420);
  }

  /** Lluvia de corazones que sube desde el fondo. */
  function lluviaCorazones() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const corazon = '💛';
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('span');
      s.textContent = corazon;
      s.style.cssText = `
        position:fixed; bottom:-40px; left:${Math.random() * 100}vw;
        font-size:${16 + Math.random() * 20}px; z-index:95; pointer-events:none;
        animation: subir-corazon ${4 + Math.random() * 3}s linear forwards;
        animation-delay:${Math.random() * 1.4}s;`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 8500);
    }
  }

  /* ==========================================================================
     9. Sorpresa final: carta editable + corazones flotantes + volver
     ========================================================================== */
  function iniciarFinal() {
    const texto = $('final-texto');
    const nota = $('final-nota');

    // Cargar texto guardado o el de CONFIG
    const guardado = leer('finalTexto');
    texto.textContent = guardado != null ? guardado : CONFIG.cartaFinal.texto;

    // Guardado automático (con "debounce" para no grabar en cada tecla)
    let temporizador = null;
    texto.addEventListener('input', () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        almacenar('finalTexto', texto.textContent);
        nota.hidden = false;
        clearTimeout(temporizador);
        temporizador = setTimeout(() => { nota.hidden = true; }, 2600);
      }, 700);
    });

    // Corazones flotantes continuos en la sección final
    const caja = $('final-corazones');
    const emoji = ['💛', '🌸', '✨', '🌼', '💗'];
    setInterval(() => {
      if (caja.children.length > 14) return;
      const s = document.createElement('span');
      s.textContent = emoji[Math.floor(Math.random() * emoji.length)];
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDuration = 6 + Math.random() * 5 + 's';
      caja.appendChild(s);
      setTimeout(() => s.remove(), 11500);
    }, 700);

    // Volver a leer la historia → antes, un mensaje final con mucho amor
    $('btn-volver').addEventListener('click', () => Despedida.abrir());
  }

  /* ==========================================================================
     9c. Despedida: mensaje final con revelado palabra por palabra
     ========================================================================== */
  const Despedida = (() => {
    let capa = null;

    function crear() {
      if (capa) return capa;
      capa = $('despedida');
      if (!capa) return null;

      // Textos desde CONFIG
      document.querySelectorAll('[data-desp]').forEach((el) => {
        const v = CONFIG.despedida?.[el.dataset.desp];
        if (v != null) el.textContent = v;
      });
      const firma = $('despedida-firma');
      if (firma) firma.textContent = `${CONFIG.despedida?.firma || ''} ${CONFIG.myName}`.trim();

      $('btn-cerrar-despedida').addEventListener('click', () => {
        cerrar();
        // «Volver a leer nuestra historia» → lleva al inicio
        window.scrollTo({ top: 0, behavior: 'smooth' });
        confeti(['#F2C744', '#FBD5DE'], 24);
      });
      capa.addEventListener('click', (e) => {
        if (e.target === capa) cerrar();      // tocar el fondo también cierra
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !capa.hidden) cerrar();
      });
      return capa;
    }

    /** Revela el texto palabra a palabra (con calma, para que se lea). */
    function revelarTexto() {
      const el = capa.querySelector('.despedida__texto');
      const texto = CONFIG.despedida?.texto || '';
      el.textContent = '';
      // Nota: el espacio va como NODO DE TEXTO aparte (si va dentro del span
      // inline-block, el navegador lo recorta y las palabras quedan pegadas)
      texto.split(' ').forEach((palabra, i, arr) => {
        const span = document.createElement('span');
        span.className = 'palabra';
        span.textContent = palabra;
        span.style.animationDelay = (0.6 + i * 0.045) + 's';
        el.appendChild(span);
        if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
      });
    }

    /** Lanza corazones desde el fondo de la capa. */
    function corazones() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const caja = $('despedida-corazones');
      const emo = ['💛', '💗', '🌸', '✨', '🥰', '🌼'];
      for (let i = 0; i < 22; i++) {
        const s = document.createElement('span');
        s.textContent = emo[Math.floor(Math.random() * emo.length)];
        s.style.left = Math.random() * 100 + '%';
        s.style.animationDuration = (5 + Math.random() * 4) + 's';
        s.style.animationDelay = (Math.random() * 2.5) + 's';
        caja.appendChild(s);
        setTimeout(() => s.remove(), 12000);
      }
    }

    function abrir() {
      const c = crear();
      if (!c) return;
      revelarTexto();
      c.hidden = false;
      document.body.classList.add('no-scroll');
      $('btn-cerrar-despedida').focus({ preventScroll: true });
      corazones();
      confeti(['#F2C744', '#FBD5DE', '#F7E7CE', '#F4A9BC'], 44);
    }

    function cerrar() {
      if (!capa) return;
      capa.hidden = true;
      document.body.classList.remove('no-scroll');
      $('btn-volver').focus({ preventScroll: true });
    }

    return { abrir };
  })();

  /* ==========================================================================
     9b. Nuestra próxima cita: cuenta atrás + confirmación
     ========================================================================== */
  function iniciarCita() {
    const cfg = CONFIG.cita;
    const caja = $('cita');
    if (!cfg || !caja) return;

    // Rellenar textos desde CONFIG
    document.querySelectorAll('[data-cita]').forEach((el) => {
      const v = cfg[el.dataset.cita];
      if (v != null) el.textContent = v;
    });

    const cuenta = $('cita-cuenta');
    const pasada = $('cita-pasada');
    const btn = $('btn-aceptar-cita');
    const gracias = $('cita-gracias');

    /** Convierte '2026-12-17' en una Date a medianoche local. */
    function fechaObjetivo() {
      const partes = String(cfg.fecha || '').split('-').map(Number);
      if (partes.length !== 3 || partes.some(Number.isNaN)) return null;
      return new Date(partes[0], partes[1] - 1, partes[2]);
    }

    const objetivo = fechaObjetivo();

    function pintarCuenta() {
      const ahora = new Date();
      let ms = objetivo - ahora;

      if (ms <= 0) {
        // La fecha ya llegó (o pasó): mensaje bonito en su lugar
        cuenta.hidden = true;
        pasada.hidden = false;
        const mismoDia = ahora.toDateString() === objetivo.toDateString();
        pasada.textContent = mismoDia
          ? '¡Es hoy! Este es nuestro día. 🥐💛'
          : 'Ese día ya es un recuerdo precioso… y valió cada minuto. 💛';
        btn.hidden = true;
        clearInterval(temporizador);
        return;
      }

      const dias = Math.floor(ms / 86400000);
      const horas = Math.floor(ms / 3600000) % 24;
      const min = Math.floor(ms / 60000) % 60;
      const seg = Math.floor(ms / 1000) % 60;

      $('cita-dias').textContent = String(dias);
      $('cita-horas').textContent = String(horas).padStart(2, '0');
      $('cita-min').textContent = String(min).padStart(2, '0');
      $('cita-seg').textContent = String(seg).padStart(2, '0');
    }

    let temporizador = null;
    if (objetivo) {
      cuenta.hidden = false;
      pintarCuenta();
      temporizador = setInterval(pintarCuenta, 1000);
    } else {
      // Sin fecha válida: se oculta la cuenta atrás, se queda la tarjeta
      cuenta.hidden = true;
    }

    // Confirmación de la cita (se guarda en el dispositivo)
    function confirmar(celebrar) {
      btn.hidden = true;
      gracias.hidden = false;
      gracias.textContent = cfg.mensaje || '¡Nos vemos entonces! 💛';
      if (celebrar) {
        confeti(['#F2C744', '#FBD5DE', '#F7E7CE', '#F4A9BC'], 60);
        lluviaCorazones();
      }
    }

    if (leer('citaAceptada', false)) confirmar(false);
    btn.addEventListener('click', () => {
      almacenar('citaAceptada', true);
      confirmar(true);
    });
  }

  /* ==========================================================================
     10. Navegación entre secciones principales
     ========================================================================== */
  function iniciarNavegacion() {
    $('btn-seguir-mapa').addEventListener('click', () => mostrarSeccion('tiempo'));
    $('btn-seguir-tiempo').addEventListener('click', () => mostrarSeccion('momentos'));
  }

  /* ==========================================================================
     11. Arranque
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    iniciarParticulas();
    rellenarTextos();
    iniciarBienvenida();
    iniciarColores();
    iniciarTiempo();
    iniciarMomentos();
    iniciarFinal();
    iniciarCita();
    iniciarNavegacion();
    iniciarProgreso();
    iniciarOndas();
    Musica.init();
  });
})();
