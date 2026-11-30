# Forjamundos

Herramienta web para alumnos de videojuegos 2D: un formulario guiado genera el One Pager del proyecto y una trama con conflictos, personajes y frases gancho.

Sin instalación: es una página estática que se usa desde el navegador. La IA es Groq, con la clave gratuita de cada alumno.

## Uso

Abre `index.html` (con doble clic o publicado en GitHub Pages), pega tu clave de Groq, elige las opciones y pulsa **Forjar mi historia**. El documento se puede descargar en Word, Markdown o PDF.

## Para cada alumno (una vez, 2 minutos)

1. Entra en console.groq.com/keys e inicia sesión con Google, GitHub o correo.
2. Pulsa *Create API Key* y copia la clave (empieza por `gsk_`).
3. Pégala en Forjamundos. Solo se guarda en tu navegador si marcas «Recordar».

## Archivos

- `index.html`: la página y sus estilos.
- `data.js`: opciones del formulario (géneros, estéticas, temáticas, enfoques), tonos y baraja de tarot heredada de Fabula.
- `app.js`: formulario, llamadas a Groq (mundo → personajes → trama → One Pager) y descargas.
- `prueba.html`: comprueba si un ordenador llega a Groq.

## Publicar en GitHub Pages

Sube el repositorio a GitHub → *Settings* → *Pages* → *Deploy from a branch* → `main` / raíz. La dirección será `https://USUARIO.github.io/Forjamundos/`.
