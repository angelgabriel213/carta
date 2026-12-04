# 📸 Fotos de vuestra historia

Guarda aquí las fotografías de la carta y referencia sus rutas desde `js/config.js`.

## Cómo usarlas

1. Copia tus fotos en esta carpeta, por ejemplo:
   - `assets/images/primera-vez.jpg`
   - `assets/images/volver.jpg`
   - `assets/images/recuerdo-1.jpg`
2. Abre `js/config.js` y pon la ruta en el campo correspondiente:

   ```js
   foto: 'assets/images/primera-vez.jpg'
   ```

   Si dejas `foto: ''`, la página muestra una decoración floral en su lugar.

## Recomendaciones de optimización (rendimiento)

- **Formato:** JPG para fotos con personas/paisajes, PNG solo si necesitas transparencia.
- **Tamaño máximo recomendado:** 1600 px de ancho.
- **Calidad:** 75–80 % suele ser invisible a simple vista y pesa mucho menos.
- **Peso ideal:** menos de 250 KB por foto.
- Las imágenes se cargan con `loading="lazy"` (solo se cargan al acercarse a la pantalla).
- Puedes comprimir gratis en [squoosh.app](https://squoosh.app) o [tinypng.com](https://tinypng.com).
