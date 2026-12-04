# 🔤 Fuentes tipográficas

Las tipografías se cargan automáticamente desde Google Fonts en `index.html`:

- **Dancing Script** → textos manuscritos (encabezados delicados, saludos).
- **Cormorant Garamond** → títulos y cuerpo de la carta (elegante y clásico).
- **Nunito Sans** → interfaz y botones (moderna y muy legible).

## ¿Quieres usarlas sin internet?

Si prefieres autoalojarlas (recomendado para máxima fiabilidad):

1. Descarga cada fuente desde [fonts.google.com](https://fonts.google.com).
2. Guarda los `.woff2` en esta carpeta.
3. En `index.html`, sustituye el bloque `<link>` de Google Fonts por un `@font-face`
   en `css/styles.css`, por ejemplo:

   ```css
   @font-face {
     font-family: 'Dancing Script';
     src: url('../assets/fonts/DancingScript.woff2') format('woff2');
     font-weight: 600;
     font-display: swap;
   }
   ```

Nada de esto es obligatorio: la página funciona perfectamente con Google Fonts.
