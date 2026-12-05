# Forjamundos

Herramienta web para alumnos de videojuegos 2D: un formulario guiado genera el One Pager del proyecto y una trama con conflictos, personajes y frases gancho.

Sin instalación: es una página estática que se usa desde el navegador. La IA es Groq, con la clave gratuita de cada alumno.

## Uso

Abre `index.html` (con doble clic o publicado en GitHub Pages), pega tu clave de Groq, elige las opciones y pulsa **Forjar mi historia**. El documento se puede descargar en Word, Markdown o PDF.

**Escribe tú** (`escribe.html`): el alumno escribe el mundo, los personajes, la trama y el diseño (cada apartado explica qué poner al pasar el ratón) y ve su One Pager montado mientras escribe. La IA solo propone títulos, loglines y frases gancho a partir de lo que ha escrito.

## Para cada alumno (una vez, 2 minutos)

1. Entra en console.groq.com/keys e inicia sesión con Google, GitHub o correo.
2. Pulsa *Create API Key* y copia la clave (empieza por `gsk_`).
3. Pégala en Forjamundos. Solo se guarda en tu navegador si marcas «Recordar».

## Archivos

- `index.html`: la página principal (la IA propone la historia).
- `escribe.html`: la página «Escribe tú».
- `estilos.css`: estilos de las dos páginas.
- `data.js`: opciones del formulario (géneros, estéticas, temáticas, enfoques), tonos, baraja de tarot heredada de Fabula y los campos de «Escribe tú» con sus descripciones.
- `app.js`: formularios, llamadas a Groq (mundo → personajes → trama → One Pager, o solo títulos y frases en «Escribe tú») y descargas.
- `prueba.html`: comprueba si un ordenador llega a Groq.

## Publicar en GitHub Pages

Sube el repositorio a GitHub → *Settings* → *Pages* → *Deploy from a branch* → `main` / raíz. La dirección será `https://USUARIO.github.io/Forjamundos/`.
