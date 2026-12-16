# TSJ Motor · Prototipo navegable

Prototipo estático (HTML + CSS + JS, sin compilación) del rediseño de tsjmotor.es, para enseñar al cliente.

## Páginas
| Archivo | Página |
|---|---|
| `index.html` | Inicio |
| `motos.html` | Motos en venta (filtros por tipo y carnet, orden) |
| `moto.html?m=four-750` | Ficha de moto (funcionan las 6: urban-125, heritage-400, boxer-800, scooter-150, roadster-700, four-750) |
| `taller.html` | Taller: servicios, garantía, siniestros, marcas y preguntas frecuentes |
| `clasicas.html` | Clásicas: servicios, proceso de restauración, galería y clásicas en venta |
| `asesoria.html` | Asesoría: tasaciones, consultoría online y formulario de consulta |
| `contacto.html` | Contacto: formulario de cita, datos y mapa (se carga solo al pulsar) |
| `aviso-legal.html`, `privacidad.html`, `cookies.html` | Textos legales (borrador: completar los campos en naranja) |

Con `vercel.json` (`cleanUrls`) las direcciones quedan sin `.html`: `/taller`, `/contacto`…

## Publicar en Vercel
1. Sube el contenido de esta carpeta a un repositorio de GitHub (con `index.html` en la raíz).
2. En vercel.com → **Add New… → Project** → importa el repositorio.
3. Framework Preset: **Other**. Sin build command. **Deploy**.
4. Cada `git push` vuelve a publicar.

## Formularios
Por defecto, al enviar se valida el formulario y se abre **WhatsApp** con el mensaje redactado. No necesita servidor.

Para recibirlos por **email**, crea un formulario gratuito en Formspree (o Web3Forms) y añade su URL al `<form>` como atributo:

```html
<form class="form" data-form data-endpoint="https://formspree.io/f/XXXXXXX" …>
```

Si usas esta opción, cambia también el texto del bloque `.form__ok` (ahora habla de WhatsApp). Los adjuntos de la consulta solo se envían con un servicio que admita archivos.

## Editar
- **Catálogo:** `assets/js/data.js` (datos de ejemplo). Es el esquema que usaremos para el tipo de contenido "Motos" en WordPress.
- **Estilos y tokens:** `assets/css/styles.css`, con las variables del sistema de Figma.
- **Imágenes:** ver `img/LEEME.md`.

## Notas
- La web lleva `noindex` para que Google no indexe el prototipo.
- El mapa es un embed de Google Maps buscando "Carrer del Sol 12, Porreres": comprueba que el punto cae en el taller.
- Las fuentes se sirven desde `assets/fonts` (no se usa Google Fonts) y la web no instala cookies propias.
- Si se añade analítica u otro servicio con cookies, hay que actualizar `cookies.html` y poner un aviso de consentimiento.
- Se respeta la preferencia "reducir movimiento" del sistema.
