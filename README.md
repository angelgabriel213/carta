# 💛 Nuestra historia — Carta de amor interactiva

Una experiencia web romántica, delicada y hecha con mimo: un sobre que se abre,
una carta que se escribe sola, su color favorito, un mapa con los lugares de
vuestra historia, una línea del tiempo y una sorpresa final.

> Diseñada para vivirse en el móvil primero, con animaciones suaves y sin
> servicios de pago: todo es **HTML + CSS + JavaScript puro** y funciona como
> sitio **estático** (perfecta para Azure Static Web Apps).

---

## ✨ Qué incluye

| Sección | Descripción |
|---|---|
| 💌 Bienvenida | Sobre animado + botón «Abrir mi sorpresa» con transición suave |
| 📜 Carta de amor | Se escribe progresivamente, como si alguien la escribiera ahora |
| 🎨 Su color favorito | 7 tarjetas de color + color personalizado; cambia los acentos de la web y se guarda |
| 📍 Nuestra historia | Mapa interactivo (Leaflet + OpenStreetMap) con dos marcadores en forma de corazón y línea animada |
| ❤️ Línea del tiempo | 5 acontecimientos con fecha, tarjeta y foto opcional |
| 🕊️ Opciones románticas | 4 preguntas interactivas con reacciones visuales distintas |
| 🌻 Sorpresa final | Fondo amarillo, flores, corazones flotantes, carta editable y frase destacada |
| 📅 Próxima cita | Tarjeta con **cuenta atrás** hasta el 17 de diciembre (desayuno por cumplir mes) + confirmación |
| 🎵 Música de fondo | Melodía suave en bucle que empieza al abrir el sobre; botón flotante para silenciarla |

Todas las respuestas (color, mensajes, elecciones, confirmación de la cita) se
guardan en `localStorage`.

### 🎨 Detalles de diseño interactivo

- **Barra de progreso** dorada en la parte superior al desplazarte.
- **Onda táctil** al pulsar cualquier botón.
- **Brillo dorado** recorre los títulos cuando aparecen en pantalla.
- **Tarjetas con profundidad** (se elevan suavemente al pasar el cursor).
- Botón de música con **ecualizador animado** mientras suena.

---

## 📁 Estructura

```
carta/
├── index.html               # Página única con todas las secciones
├── css/styles.css           # Estilo completo (paleta amarilla romántica)
├── js/config.js             # ⭐ TODA LA INFORMACIÓN PERSONAL (edita solo esto)
├── js/main.js               # Interacciones, animaciones y guardado local
├── js/map.js                # Mapa interactivo con Leaflet
├── assets/images/           # Tus fotos
├── assets/audio/            # Música de fondo (milo-j-mai.mp3)
├── musica/                  # Canción original descargada (MILO J - M.A.I)
├── assets/fonts/            # (Opcional) tipografías autoalojadas
├── tools/generar_musica.py  # (Opcional) regenera la melodía por defecto
├── staticwebapp.config.json # Configuración de Azure Static Web Apps
└── README.md
```

---

## ⭐ Personaliza la carta (solo tocas `js/config.js`)

Abre `js/config.js` y rellena:

| Campo | Qué poner |
|---|---|
| `herName` / `myName` | Su nombre y el tuyo |
| `dondeNosConocimos` | Nombre, fecha, coordenadas, foto y descripción del primer lugar |
| `dondeVolvimos` | Nombre, fecha, coordenadas, foto y descripción del lugar donde volvieron |
| `carta.parrafos` | Los párrafos de la carta de amor |
| `lineaTiempo` | Los 5 acontecimientos de vuestra historia |
| `cartaFinal.texto` | El mensaje final (ella podrá editarlo en la propia página) |
| `fraseFinal` | La frase destacada del cierre |
| `cita` | Próxima cita: `fecha` (AAAA-MM-DD), textos y botón de confirmación |
| `musica` | `activa`, `ruta` y `volumen` de la música de fondo |

### 🎵 Cambiar la música de fondo

Ahora suena **«M.A.I» de Milo J** (`assets/audio/milo-j-mai.mp3`, copiada desde
la carpeta `musica/`), en bucle y a volumen moderado (`volumen: 0.35` de 0 a 1).
Para usar otra canción: copia el MP3 a `assets/audio/`, cambia
`CONFIG.musica.ruta` (y `volumen` si hace falta), o pon `activa: false` para que
no empiece sola (el botón 🎵 seguirá ahí).

La melodía generada por defecto sigue disponible como respaldo en
`assets/audio/musica.mp3`; para regenerarla (opcional):

```bash
pip install numpy scipy lameenc
python tools/generar_musica.py
```

### 📅 Cambiar la fecha de la cita

Edita `CONFIG.cita.fecha` (formato `AAAA-MM-DD`) y los textos. Cuando la fecha
pasa, la tarjeta muestra un mensaje bonito en lugar de la cuenta atrás.

### 📍 Cómo conseguir las coordenadas

1. Abre [Google Maps](https://maps.google.com).
2. Haz **clic derecho** sobre el punto exacto.
3. Elige **«¿Qué hay aquí?»**.
4. Verás unos números tipo `40.416775, -3.703790`.
   - El primero → `lat`
   - El segundo → `lng`

> Mientras las coordenadas sean `null`, el mapa muestra un aviso amable en lugar
> de romperse.

### 📸 Cómo añadir fotos

Guarda las imágenes en `assets/images/` y pon su ruta en `config.js`:

```js
foto: 'assets/images/primera-vez.jpg'
```

Si dejas `foto: ''`, se muestra una decoración floral en su lugar.
Consejos de compresión en `assets/images/README.md`.

---

## 🚀 Desplegar en Azure Static Web Apps

### Opción A — GitHub + Actions (recomendada)

1. Sube el proyecto a un repositorio de GitHub.
2. En Azure Portal → **Create Static Web App** → elige el repositorio.
3. Configura:
   - **Build:** `None`
   - **App location:** `/` (raíz)
   - **Output location:** (vacío)
4. Azure crea automáticamente un workflow de GitHub y publica la web. ✅

### Opción B — Visual Studio Code

1. Instala la extensión **Azure Static Web Apps**.
2. Abre la carpeta del proyecto → clic derecho → **Create Static Web App**.
3. Sigue el asistente (framework: *Other*, carpeta de assets: `/`).

### Opción C — Azure CLI

```bash
az staticwebapp create \
  --name mi-carta-de-amor \
  --resource-group mi-grupo \
  --source . \
  --location "West Europe" \
  --branch main
```

> El archivo `staticwebapp.config.json` ya incluye enrutado, caché y cabeceras
> de seguridad: no necesitas configurar nada más.

---

## 🧪 Probar en local

Cualquier servidor estático sirve. Por ejemplo, con [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
en VS Code, o con Python:

```bash
python -m http.server 8080
```

Luego abre <http://localhost:8080>.

---

## ✅ Accesibilidad y rendimiento

- Diseño **responsive** (móvil primero): probado de 320 px a pantallas grandes.
- Navegación completa con **teclado** y foco visible.
- Respeta **`prefers-reduced-motion`** (desactiva animaciones si el sistema lo pide).
- Textos con contraste legible sobre fondo crema.
- `loading="lazy"` en todas las fotos.
- Menos partículas en móvil para cuidar batería y rendimiento.
- Sin bases de datos, sin backend, sin API de pago. **100 % estático.**
