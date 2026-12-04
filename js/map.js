/* =============================================================================
   map.js — Mapa interactivo con los dos lugares de nuestra historia
   Usa Leaflet + OpenStreetMap (sin API de pago).
   Las coordenadas se leen desde js/config.js (CONFIG.dondeNosConocimos / dondeVolvimos).
   ========================================================================== */

const MapaHistoria = (() => {
  let map = null;

  /**
   * Crea un marcador en forma de corazón con un número dentro.
   * @param {number} numero 1 o 2
   * @returns {L.Icon}
   */
  function iconoCorazon(numero) {
    return L.divIcon({
      className: '',
      html: `<div class="marcador marcador--${numero === 1 ? 'uno' : 'dos'}"><span>${numero}</span></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 42],
      popupAnchor: [0, -40]
    });
  }

  /**
   * Construye el contenido HTML de la ventana emergente de un lugar.
   */
  function contenidoPopup(lugar, etiqueta) {
    const foto = lugar.foto
      ? `<img src="${lugar.foto}" alt="${lugar.nombre}" style="width:100%;border-radius:10px;margin-bottom:.5rem">`
      : '';
    return `
      <div>
        <p class="popup-titulo">${etiqueta}</p>
        <strong>${lugar.nombre}</strong><br>
        <em>${lugar.fecha}</em>
        ${foto}
        <p style="margin:.5rem 0 0">${lugar.descripcion}</p>
      </div>`;
  }

  /**
   * Comprueba si un lugar tiene coordenadas válidas.
   */
  function tieneCoordenadas(lugar) {
    return typeof lugar.lat === 'number' && typeof lugar.lng === 'number';
  }

  /**
   * Inicializa el mapa si ambos lugares tienen coordenadas.
   * Si no, muestra un aviso amable para que se configuren en config.js.
   */
  function init() {
    const contenedor = document.getElementById('map');
    if (!contenedor) return;

    const p1 = CONFIG.dondeNosConocimos;
    const p2 = CONFIG.dondeVolvimos;

    // Sin coordenadas → aviso en lugar de un mapa vacío
    if (!tieneCoordenadas(p1) || !tieneCoordenadas(p2)) {
      const aviso = document.createElement('div');
      aviso.className = 'mapa-sin-config';
      aviso.style.height = '100%';
      aviso.innerHTML =
        '📍 El mapa aparecerá aquí cuando configures las coordenadas ' +
        'de los dos lugares en <strong>js/config.js</strong>.<br>' +
        '<small>(Haz clic derecho en Google Maps → “¿Qué hay aquí?” para copiarlas)</small>';
      contenedor.replaceWith(aviso);
      return;
    }

    if (typeof L === 'undefined') {
      contenedor.innerHTML =
        '<div class="mapa-sin-config" style="height:100%">No se pudo cargar el mapa. Comprueba tu conexión a internet. 🌍</div>';
      return;
    }

    // --- Mapa centrado entre los dos puntos ---
    map = L.map('map', {
      scrollWheelZoom: false,          // que la rueda no secuestre el scroll de la página
      attributionControl: true
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // --- Marcadores ---
    const m1 = L.marker([p1.lat, p1.lng], { icon: iconoCorazon(1) })
      .addTo(map)
      .bindPopup(contenidoPopup(p1, '💛 Donde nos conocimos'));

    const m2 = L.marker([p2.lat, p2.lng], { icon: iconoCorazon(2) })
      .addTo(map)
      .bindPopup(contenidoPopup(p2, '💛 Donde volvimos a estar juntos'));

    // --- Línea animada que conecta los dos momentos ---
    const linea = L.polyline(
      [[p1.lat, p1.lng], [p2.lat, p2.lng]],
      {
        className: 'linea-historia',
        color: '#E8B84B',
        weight: 4,
        opacity: .9,
        lineCap: 'round'
      }
    ).addTo(map);

    // --- Encuadre: ver ambos puntos con un margen cómodo ---
    const grupo = L.featureGroup([m1, m2, linea]);
    map.fitBounds(grupo.getBounds().pad(0.35));

    // Abrir el primer marcador para invitar a tocar
    setTimeout(() => m1.openPopup(), 900);

    // Ajustar el tamaño al recargar/redimensionar (evita tiles grises)
    window.addEventListener('resize', () => map.invalidateSize());
    // Leaflet necesita que el contenedor tenga tamaño visible
    setTimeout(() => map.invalidateSize(), 400);
  }

  return { init };
})();
