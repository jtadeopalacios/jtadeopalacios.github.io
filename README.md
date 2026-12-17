# Página web de Tadeo Palacios Valverde

Sitio publicado en **https://jtadeopalacios.github.io**. GitHub Pages lo construye automáticamente con Jekyll cada vez que se guarda un cambio; la actualización tarda entre uno y tres minutos en verse.

## Dónde está cada cosa

| Para cambiar… | Abre… |
|---|---|
| Una entrada del blog | `_posts/` |
| Actividades y eventos | `_data/actividades.yml` |
| Fotos y videos de la galería | `_data/galeria.yml` |
| Libros, relatos, manga y ediciones críticas | `_data/obras.yml` |
| Ensayos, artículos, reseñas y tesis | `_data/ensayos.yml` |
| Ponencias y conferencias | `_data/ponencias.yml` |
| Cursos y talleres | `_data/docencia.yml` |
| Premios y distinciones | `_data/premios.yml` |
| Podcasts y audiorrelatos | `_data/podcasts.yml` |
| Citas de la crítica | `_data/citas.yml` |
| Nombres de «Autores y temas» de la portada | `_data/temas.yml` |
| Correo, WhatsApp y redes | `_data/perfiles.yml` |
| Menú del sitio | `_data/menu.yml` |
| Textos de la portada | `index.html` |
| Biografía, Formación, Contacto y páginas de cada libro | `secciones/` (un archivo por página) |
| Colores y tipografía | `recursos/estilos.css`, primer bloque |

Cada archivo de `_data` empieza con una explicación de sus campos. Para agregar algo, copia un bloque completo, pégalo donde indica el archivo y cambia los datos. Al guardar, la novedad aparece en su página, en la portada cuando corresponde y en el buscador.

Carpetas para subir archivos: `portadas/` (portadas de libros y revistas), `galeria/` (fotos y videos) y `archivos/` (PDF). Usa nombres sin tildes ni espacios, por ejemplo `aladaa-2026-1.jpg`.

Archivos técnicos que no hace falta tocar: `_layouts/`, `_includes/`, `buscador.json`, `recursos/sitio.js`, `_config.yml`, `_data/meses.yml`.

---

## 1. Publicar una entrada en el blog

1. En GitHub, entra a la carpeta `_posts` y pulsa **Add file → Create new file**.
2. Escribe el nombre con este formato exacto: `AAAA-MM-DD-titulo-sin-tildes.md`. Ejemplo: `2026-10-15-notas-sobre-churata.md`. La fecha del nombre es la fecha de la entrada; el resto será su dirección web (`/blog/notas-sobre-churata/`).
3. Pega este bloque al inicio y complétalo:

```
---
title: "Título de la entrada"
categoria: "Ensayo"
etiquetas: ["Pilar Dughi", "Memoria"]
resumen: "Una o dos líneas que aparecerán en la lista de entradas."
---

Aquí empieza el texto. Cada párrafo se separa con una línea en blanco.
```

4. Pulsa **Commit changes**. La entrada aparece en el blog, ordenada por año, y en la portada si es la más reciente.

**Campos opcionales** (se agregan debajo de `resumen`):

- `imagen: "/galeria/foto.jpg"` muestra una imagen junto al texto y en la lista.
- `archivo: "/archivos/mi-ensayo.pdf"` agrega un PDF que se puede leer en pantalla o descargar.
- `enlace: "https://..."` agrega un botón hacia la publicación original.

Escribe cada etiqueta siempre igual (mismas tildes y mayúsculas) para que las entradas se agrupen bien. Los botones de categoría aparecen cuando hay más de una.

**Formato del texto:** `*cursiva*`, `**negrita**`, `## Subtítulo`, `> cita en bloque`, y notas al pie con `texto[^1]` y, al final, `[^1]: texto de la nota.`

> Si el título o el resumen llevan comillas dobles dentro, usa comillas latinas « » o comillas simples para no romper el formato.

---

## 2. Agregar un ensayo, un libro, una ponencia o un curso

Abre el archivo correspondiente de `_data`, pulsa el lápiz y pega un bloque nuevo. Ejemplo para `_data/ensayos.yml`:

```
- tipo: "articulo"
  anio: "2026"
  titulo: "Título del artículo con su punto final."
  resto: "<em>Nombre de la revista</em>, <em>5</em>(9), 10-25."
  doi: "https://doi.org/..."
  portada: "/portadas/nombre-de-la-revista.jpg"
  alt: "Portada de la revista"
  publicacion: "Nombre de la revista"
  numero: "Núm. 9 · 2026"
  enlace: "https://..."
  enlaces:
    - texto: "Leer"
      url: "https://..."
  temas:
    - "Miguel Gutiérrez"
```

La referencia en APA se arma sola con esos datos. El campo `temas` decide con qué nombres la encuentra el buscador.

**Reglas de formato de todos los archivos `_data`:** la primera línea de cada bloque empieza con guion; las demás llevan **dos espacios** al inicio; los textos van entre comillas dobles. Si el texto lleva comillas dobles dentro, enciérralo en comillas simples.

**Portadas:** conviene subirlas a la carpeta `portadas` en vez de enlazarlas desde otra web, porque esas imágenes pueden dejar de cargar. Si una portada no carga, la página muestra en su lugar el título y la editorial.

---

## 3. Agregar una actividad o evento (con sus fotos)

1. Si tienes fotos del evento, súbelas primero a la carpeta `galeria`.
2. Abre `_data/actividades.yml` y pega este bloque arriba de todas las actividades:

```
- fecha: "2026-11-18"
  fecha_fin: "2026-11-20"
  titulo: "Nombre del congreso o actividad"
  lugar: "Institución, ciudad"
  descripcion: "Ponencia: «Título de la ponencia»."
  linkedin: "https://www.linkedin.com/posts/tadeopalacios_..."
  instagram: "https://www.instagram.com/p/XXXXXXXX/"
  enlace: ""
  fotos:
    - "/galeria/aladaa-2026-1.jpg"
    - "/galeria/aladaa-2026-2.jpg"
```

- Las fechas van con el formato `AAAA-MM-DD`. Si la actividad dura un solo día, borra la línea `fecha_fin`.
- Los campos que no uses pueden quedar vacíos (`""`) o borrarse.
- Las actividades futuras aparecen en **Próximas** y en la portada, y pasan solas a **Realizadas** cuando termina la fecha.
- Las fotos de los eventos aparecen también en la Galería, sin repetirlas en `galeria.yml`.

---

## 4. Agregar fotos y videos a la galería

Abre `_data/galeria.yml` y agrega un bloque.

```
- tipo: "foto"
  archivo: "/galeria/presentacion-fil-2026.jpg"
  titulo: "Presentación en la FIL Lima"
  descripcion: "Texto breve"
```

```
- tipo: "video"
  youtube: "5RN82l5wHlI"
  titulo: "Tráiler de Mañana nunca llega"
```

Para un video propio, usa `archivo: "/galeria/lectura.mp4"` en lugar de `youtube` (menos de 25 MB). El código de YouTube es lo que sigue a `watch?v=` en el enlace.

---

## 5. Formulario de comentarios

El formulario de **Contacto** envía los mensajes a `tadeo.palacios@pucp.edu.pe` mediante el servicio gratuito FormSubmit. Para activarlo, envía un comentario de prueba desde la página publicada y pulsa **Activate Form** en el mensaje que llegará a tu correo (revisa también la carpeta de spam).

Para recibirlos en otra dirección, abre `secciones/contacto.html` y cambia el correo en `data-email` y en `action`. Tendrás que activar de nuevo el formulario.

---

## 6. Tu foto y tu CV

- Foto: sube una imagen cuadrada con el nombre exacto `foto.jpg` a la carpeta principal.
- CV: sube el PDF con el nombre exacto `cv.pdf` a la carpeta principal.

---

## 7. Dominio propio y Google

- **Dirección del sitio:** cuando conectes tu dominio, cambia la línea `url:` de `_config.yml`, por ejemplo `url: "https://www.tadeopalacios.com"`. Con eso se actualizan la dirección canónica para Google, el mapa del sitio (`sitemap.xml`), `robots.txt` y las vistas previas en redes sociales.
- **Título y descripción en Google:** están al inicio de cada archivo de `secciones` (`title`, `titulo_seo` y `description`).
- **Mapa del sitio:** está en `/sitemap.xml` e incluye todas las páginas y entradas.

---

## 8. Tipografías

Archivo (Omnibus-Type) y Andada Pro (Huerta Tipográfica), ambas con licencia SIL Open Font License. Los archivos y sus licencias están en `recursos/fuentes`.
