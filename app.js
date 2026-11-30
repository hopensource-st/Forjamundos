// Forjamundos: formulario → 4 llamadas a Groq (mundo, personajes, trama, One Pager) → documento descargable.
"use strict";

const API = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";  // ponytail: modelo fijo; cambiarlo aquí si Groq lo retira
const KEY = "forjamundos-clave";      // la misma que usa prueba.html
const STORE = "forjamundos-estado";
const MAX = 3;                        // opciones por categoría, contando la escrita a mano
const GROUPS = { generos: GENEROS, esteticas: ESTETICAS, tematicas: TEMATICAS, enfoques: ENFOQUES };
const ROLES = { protagonistas: ["Protagonista", 1, 4], aliados: ["Aliado", 0, 6], enemigos: ["Enemigo", 1, 6] };

const $ = s => document.querySelector(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// ---------- estado (se guarda en el navegador para no perderlo al recargar) ----------

const blank = () => ({
  sel: { generos: [], esteticas: [], tematicas: [], enfoques: [] },
  otro: { generos: "", esteticas: "", tematicas: "", enfoques: "" },
  pais: "", tono: "drama", idea: "",
  counts: { protagonistas: 1, aliados: 2, enemigos: 2 },
  nombres: { protagonistas: [], aliados: [], enemigos: [] },
  results: {},
});
let state = blank();
try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE)) }; } catch {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

const choices = id => [...state.sel[id], state.otro[id].trim()].filter(Boolean);

// ---------- formulario ----------

function buildForm() {
  for (const [id, options] of Object.entries(GROUPS)) {
    const box = document.getElementById(id);
    for (const o of options) {
      const chip = el("button", { type: "button", className: "chip", textContent: o.nombre });
      if (o.desc) chip.dataset.desc = o.desc;
      chip.onclick = () => {
        const sel = state.sel[id], i = sel.indexOf(o.nombre);
        i >= 0 ? sel.splice(i, 1) : sel.push(o.nombre);
        changed();
      };
      box.append(chip);
    }
    const other = document.querySelector(`.otro[data-group=${id}]`);
    other.value = state.otro[id];
    other.oninput = () => { state.otro[id] = other.value; changed(); };
  }
  for (const id of ["pais", "idea", "tono"]) {
    $("#" + id).value = state[id];
    $("#" + id).oninput = e => { state[id] = e.target.value; save(); };
  }
  for (const role of Object.keys(ROLES)) {
    const input = $(`#n-${role}`);
    input.value = state.counts[role];
    input.oninput = () => {
      const [, min, max] = ROLES[role];
      state.counts[role] = Math.min(max, Math.max(min, Number(input.value) || 0));
      renderNames(); save();
    };
  }
  const key = $("#clave");
  try { key.value = localStorage.getItem(KEY) || ""; $("#recordar").checked = !!key.value; } catch {}
  $("#clave-box").open = !key.value;
  renderNames();
  changed();
}

function changed() {
  for (const id of Object.keys(GROUPS)) {
    const full = choices(id).length >= MAX;
    for (const chip of document.getElementById(id).children) {
      const on = state.sel[id].includes(chip.textContent);
      chip.setAttribute("aria-pressed", on);
      chip.disabled = !on && full;
    }
    const other = document.querySelector(`.otro[data-group=${id}]`);
    other.disabled = !other.value && full;
    document.querySelector(`.cuenta[data-group=${id}]`).textContent = `${choices(id).length}/${MAX}`;
  }
  $("#pais-box").hidden = !state.sel.esteticas.includes(PAIS);
  save();
}

function renderNames() {
  const box = $("#nombres");
  box.replaceChildren();
  for (const [role, [label]] of Object.entries(ROLES)) {
    const names = state.nombres[role];
    for (let i = 0; i < state.counts[role]; i++) {
      const input = el("input", { value: names[i] || "", placeholder: "Aleatorio" });
      input.oninput = () => { names[i] = input.value; save(); };
      box.append(el("label", { textContent: `${label} ${i + 1}` }), input);
      input.setAttribute("aria-label", `Nombre de ${label.toLowerCase()} ${i + 1}`);
    }
  }
}

// ---------- descripciones al pasar el ratón (o al enfocar con teclado o tocar en móvil) ----------

const tip = $("#tip");
function showTip(target) {
  tip.textContent = target.dataset.desc;
  tip.hidden = false;
  target.setAttribute("aria-describedby", "tip");
  const r = target.getBoundingClientRect();
  tip.style.left = `${Math.max(8, Math.min(r.left, innerWidth - tip.offsetWidth - 8)) + scrollX}px`;
  tip.style.top = `${r.bottom + 6 + scrollY}px`;
}
const hideTip = () => { tip.hidden = true; };
for (const type of ["pointerover", "focusin"]) {
  document.addEventListener(type, e => {
    const target = e.target.closest?.("[data-desc]");
    target ? showTip(target) : hideTip();
  });
}
document.addEventListener("focusout", hideTip);
addEventListener("scroll", hideTip, { passive: true });

// ---------- prompts ----------

const SYSTEM = `Eres guionista y diseñador narrativo de videojuegos 2D. Ayudas a estudiantes de desarrollo de videojuegos \
a crear historias originales, concretas y jugables: cada idea narrativa debe poder convertirse en niveles, mecánicas o retos.
Escribe en español de España. Responde solo con un objeto JSON válido, sin texto fuera del JSON.
Concreto y sin grandilocuencia: nada de profecías, elegidos ni metáforas hechas realidad. Motivos humanos y comprensibles.
Nombres inventados, raros y con personalidad; nunca uses: ${BANNED_NAMES.join(", ")}. \
En nombres de lugares evita estas palabras gastadas: ${BANNED_WORDS.join(", ")}.`;

function describe(list, name) {
  const desc = list.find(o => o.nombre === name)?.desc;
  return desc ? `${name} (${desc.split("\n")[0]})` : name;
}

function brief() {
  const est = choices("esteticas").map(n =>
    n === PAIS ? `inspirada en la cultura de ${state.pais.trim() || "un país real"} (con respeto y sin estereotipos)` : describe(ESTETICAS, n));
  return [
    "Videojuego 2D.",
    `Jugabilidad: ${choices("generos").join(", ")}.`,
    est.length && `Estética: ${est.join("; ")}.`,
    `Temática: ${choices("tematicas").join(", ")}.`,
    `Tono: ${TONOS[state.tono]}`,
    choices("enfoques").length && `Enfoque de worldbuilding (constrúyelo así): ${choices("enfoques").map(n => describe(ENFOQUES, n)).join("; ")}.`,
    state.idea.trim() && `Idea del estudiante: ${state.idea.trim()}`,
  ].filter(Boolean).join("\n");
}

const cardLines = (labels, cards) => "Cartas de tarot, una por elemento (interprétalas con libertad para inspirarte; no las cites):\n" +
  labels.map((l, i) => `- ${l}: ${cards[i]}`).join("\n");

const PARTS = {
  mundo: {
    title: "Mundo y conflicto",
    prompt() {
      const labels = ["Cómo está el mundo", "Amenaza vigente", "Amenaza al acecho", "Secreto"];
      return `${brief()}

${cardLines(labels, drawCards(labels.length))}

Diseña el mundo del juego. Devuelve JSON con:
- nombre: nombre propio inventado del mundo o la región (1 o 2 palabras).
- situacion: cómo está el mundo ahora y por qué (2 frases).
- reglas: lista de 3 reglas del mundo; cada una en 1 frase que diga la regla y cómo se nota al jugar.
- amenaza_vigente: el conflicto que ya está aquí y marca la vida diaria (1 frase).
- amenaza_acecho: un peligro mayor que se acerca y aún no ha estallado (1 frase).
- en_juego: qué se pierde si nadie hace nada (1 frase).
- secreto: una verdad oculta que el jugador descubrirá durante el juego (1 frase).
- estilo_nombres: cómo suenan los nombres de este mundo, con 4 ejemplos.
- lugares: lista de 4 zonas jugables, cada una con nombre, descripcion (sensorial, menos de 20 palabras) y reto (el obstáculo o la mecánica que la define, acorde con la jugabilidad).`;
    },
  },
  personajes: {
    title: "Personajes",
    prompt() {
      const m = state.results.mundo || {};
      const people = Object.entries(ROLES).flatMap(([role, [label]]) =>
        Array.from({ length: state.counts[role] }, (_, i) => ({ label: `${label} ${i + 1}`, name: (state.nombres[role][i] || "").trim() })));
      const fixed = people.filter(p => p.name).map(p => `${p.label}: ${p.name}`);
      return `${brief()}

Mundo: ${m.nombre}. ${m.situacion} Amenaza vigente: ${m.amenaza_vigente} Amenaza al acecho: ${m.amenaza_acecho} Secreto: ${m.secreto}
Estilo de nombres: ${m.estilo_nombres}

Crea exactamente ${state.counts.protagonistas} protagonista(s), ${state.counts.aliados} aliado(s) y ${state.counts.enemigos} enemigo(s).
${fixed.length ? `Nombres fijados por el estudiante (respétalos tal cual): ${fixed.join("; ")}. Los demás, invéntalos con el estilo de nombres del mundo.` : "Inventa todos los nombres con el estilo de nombres del mundo."}

${cardLines(people.map(p => p.label), drawCards(people.length))}

Devuelve JSON con tres listas (vacías si el número es 0), en el orden indicado:
- protagonistas: cada uno con nombre, quien (quién es y su carácter: cómo habla, una manía; menos de 25 palabras), aspecto (para el concept art: edad, complexión, ropa, colores y un rasgo reconocible; menos de 35 palabras), aparenta (lo que muestra a los demás), quiere, oculta (un secreto o una intención que no confiesa), eres (su oficio o su don, con dos caras), pesa (su pasado o su herida), buscas (su deseo) y habilidad (cómo se traduce en jugabilidad).
- aliados: cada uno con nombre, quien, aspecto, aparenta, quiere, oculta y relacion (qué le une al protagonista y qué podría romperlo).
- enemigos: cada uno con nombre, quien, aspecto, aparenta, quiere, oculta, relacion (con el protagonista y con las amenazas del mundo) y combate (cómo se le enfrenta en el juego: jefe, mecánica, puzle, diálogo...).
El primer enemigo es el antagonista principal y está ligado a la amenaza vigente.
Que sean muy distintos entre sí (edades, géneros, complexiones, orígenes) y que sus nombres no se parezcan (ni la misma inicial ni el mismo sonido).`;
    },
  },
  trama: {
    title: "Trama",
    prompt() {
      const m = state.results.mundo || {}, p = state.results.personajes || {};
      const cast = ["protagonistas", "aliados", "enemigos"].flatMap(r => list(p[r]).map(c => `${c.nombre} (${r.slice(0, -1)}): quiere ${c.quiere}; oculta ${c.oculta}`));
      const labels = ["Primer giro", "Segundo giro", "Final"];
      return `${brief()}

Mundo: ${m.nombre}. ${m.situacion} Amenaza vigente: ${m.amenaza_vigente} Amenaza al acecho: ${m.amenaza_acecho} En juego: ${m.en_juego} Secreto: ${m.secreto}
Lugares: ${list(m.lugares).map(l => `${l.nombre} (${l.reto})`).join("; ")}
Personajes:
${cast.join("\n")}

${cardLines(labels, drawCards(labels.length))}

Escribe la trama del juego en tres actos, ligada a la jugabilidad. Devuelve JSON con:
- premisa: la historia en 3 frases.
- actos: lista de 3 actos, cada uno con titulo, resumen (3 o 4 frases), zonas (lista con nombres de lugares del mundo), reto_final (jefe, puzle o desafío que cierra el acto) y mecanica_nueva (qué aprende o desbloquea el jugador).
- giros: lista de 2 o 3 giros de guion, cada uno con acto (en qué acto ocurre) y giro (1 o 2 frases; usa los secretos de los personajes y del mundo).
- final: cómo termina la historia (2 frases).
- final_alternativo: otro final posible según las decisiones o el desempeño del jugador (2 frases).`;
    },
  },
  onepager: {
    title: "One Pager",
    prompt() {
      const m = state.results.mundo || {}, p = state.results.personajes || {}, t = state.results.trama || {};
      return `${brief()}

Mundo: ${m.nombre}. ${m.situacion}
Protagonista(s): ${list(p.protagonistas).map(c => `${c.nombre}, ${c.quien}`).join("; ")}
Antagonista: ${list(p.enemigos)[0]?.nombre || ""}
Premisa: ${t.premisa}
Actos: ${list(t.actos).map(a => a.titulo).join(" / ")}

Prepara el One Pager del juego. Devuelve JSON con:
- titulos: lista de 5 títulos originales de estilos distintos (corto, descriptivo, poético, con juego de palabras, en inglés).
- loglines: lista de 3 frases gancho de una sola frase: quién, qué quiere y qué se lo impide.
- referencias: lista de 3 juegos 2D reales de referencia, cada uno con juego y por_que (qué tomar de él, 1 frase).
- estetica: objeto con paleta (colores concretos), formas, interfaz y musica, coherentes con la estética elegida (1 frase cada uno).
- ambientacion: el mundo en 2 frases.
- core_loop: lista de 3 o 4 pasos de lo que hace el jugador minuto a minuto, ligados a la historia.
- usp: lista de 3 cosas que hacen único al juego.
- publico: público objetivo (edad y tipo de jugador, 1 frase).
- frases_gancho: lista de 7 frases cortas para tráiler, página de Steam o carteles, de tonos distintos.
- siguientes_pasos: lista de 3 preguntas que el estudiante debe responder por su cuenta para hacer suya la historia.`;
    },
  },
};

// ---------- Groq ----------

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Segundos de espera que pide Groq en el mensaje de error («try again in 1m2.5s»)
function waitSeconds(message) {
  const m = /try again in (?:(\d+)h)?(?:(\d+)m)?([\d.]+)s/i.exec(message || "");
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + +m[3] : 15;
}

async function ask(prompt, onWait) {
  const key = $("#clave").value.trim();
  for (let attempt = 0; attempt < 6; attempt++) {
    let r;
    try {
      r = await fetch(API, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL, temperature: 0.9, max_completion_tokens: 6000, reasoning_effort: "low",
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }],
        }),
      });
    } catch {
      throw new Error("No hay conexión con Groq. Comprueba tu conexión (o si la red bloquea api.groq.com).");
    }
    const data = await r.json().catch(() => ({}));
    const message = data.error?.message || "";
    if (r.status === 401) throw new Error("La clave de Groq no es válida. Cópiala otra vez desde console.groq.com/keys.");
    if (r.status === 429 || r.status >= 500) {
      const secs = Math.ceil(waitSeconds(message));
      if (secs > 120) throw new Error("Has gastado el límite gratuito de Groq por hoy. Vuelve a intentarlo mañana.");
      onWait(secs);
      await sleep(secs * 1000 + 500);
      continue;
    }
    if (r.status === 400 && data.error?.code === "json_validate_failed") continue;  // JSON roto: se repite
    if (!r.ok) throw new Error(`Groq ha devuelto un error (${r.status}): ${message}`);
    try { return JSON.parse(data.choices[0].message.content); } catch { /* JSON roto: se repite */ }
  }
  throw new Error("Groq no está respondiendo bien ahora mismo. Prueba de nuevo en unos minutos.");
}

// ---------- generar ----------

let busy = false;

function problems() {
  const out = [];
  if (!$("#clave").value.trim()) out.push("pega tu clave de Groq (paso 0)");
  if (!choices("generos").length) out.push("elige al menos un género de jugabilidad");
  if (!choices("tematicas").length) out.push("elige al menos una temática");
  return out;
}

async function generate(ids) {
  if (busy) return;
  const missing = problems();
  if (missing.length) return status(`Antes de generar: ${missing.join(", ")}.`, true);
  try {
    $("#recordar").checked ? localStorage.setItem(KEY, $("#clave").value.trim()) : localStorage.removeItem(KEY);
  } catch {}
  busy = true;
  document.body.classList.add("busy");
  try {
    for (const [n, id] of ids.entries()) {
      const label = `${PARTS[id].title} (${n + 1}/${ids.length})`;
      status(`Escribiendo: ${label}…`);
      state.results[id] = await ask(PARTS[id].prompt(), secs => status(`Groq pide una pausa: esperando ${secs} s y sigo con ${label}…`));
      save();
      render();
    }
    status("¡Listo! Revisa el documento y descárgalo.");
    $("#resultado").scrollIntoView({ behavior: "smooth" });
  } catch (e) {
    status(e.message, true);
  }
  busy = false;
  document.body.classList.remove("busy");
}

function status(text, error = false) {
  for (const box of document.querySelectorAll(".estado")) {
    box.textContent = text;
    box.classList.toggle("error", error);
  }
}

// ---------- documento: una lista de bloques que se pinta en pantalla, en Markdown y en Word ----------

const list = x => Array.isArray(x) ? x : x ? [x] : [];
const str = x => x == null ? "" : typeof x === "object" ? Object.values(x).map(str).join(". ") : String(x);

function blocks() {
  const { mundo: m = {}, personajes: p = {}, trama: t = {}, onepager: o = {} } = state.results;
  const out = [];
  const add = (type, text) => { text = str(text).trim(); if (text) out.push({ type, text }); };
  const kv = (k, v) => str(v).trim() && add("li", `**${k}:** ${str(v)}`);

  add("h1", list(o.titulos)[0] || m.nombre || "Mi juego");
  add("p", [["Jugabilidad", choices("generos")], ["Estética", choices("esteticas").map(n => n === PAIS ? `inspirada en ${state.pais || "un país"}` : n)],
    ["Temática", choices("tematicas")], ["Enfoque", choices("enfoques")]]
    .filter(([, v]) => v.length).map(([k, v]) => `**${k}:** ${v.join(", ")}`).join(" · "));

  if (Object.keys(o).length) {
    add("h2", "One Pager");
    add("h3", "Títulos propuestos"); list(o.titulos).forEach(x => add("li", x));
    add("h3", "Frase gancho (logline)"); list(o.loglines).forEach(x => add("li", x));
    add("h3", "Juegos de referencia"); list(o.referencias).forEach(r => add("li", r.juego ? `**${str(r.juego)}:** ${str(r.por_que)}` : r));
    add("h3", "Estética");
    const e = o.estetica || {};
    kv("Paleta", e.paleta); kv("Formas", e.formas); kv("Interfaz", e.interfaz); kv("Música", e.musica);
    add("h3", "Ambientación"); add("p", o.ambientacion);
    add("h3", "Core loop"); list(o.core_loop).forEach(x => add("li", x));
    add("h3", "Qué lo hace único"); list(o.usp).forEach(x => add("li", x));
    add("h3", "Público objetivo"); add("p", o.publico);
  }

  if (Object.keys(m).length) {
    add("h2", `El mundo: ${str(m.nombre)}`);
    add("p", m.situacion);
    add("h3", "Reglas del mundo"); list(m.reglas).forEach(x => add("li", x));
    add("h3", "Conflicto");
    kv("Amenaza vigente", m.amenaza_vigente); kv("Amenaza al acecho", m.amenaza_acecho);
    kv("Qué está en juego", m.en_juego); kv("Secreto", m.secreto);
    add("h3", "Lugares");
    list(m.lugares).forEach(l => add("li", `**${str(l.nombre)}:** ${str(l.descripcion)} *Reto:* ${str(l.reto)}`));
  }

  const groups = [["protagonistas", "Protagonistas"], ["aliados", "Aliados"], ["enemigos", "Enemigos"]];
  if (groups.some(([k]) => list(p[k]).length)) {
    add("h2", "Personajes");
    for (const [k, title] of groups) {
      if (!list(p[k]).length) continue;
      add("h3", title);
      for (const c of list(p[k])) {
        add("h4", c.nombre);
        kv("Quién es", c.quien); kv("Aspecto", c.aspecto); kv("Aparenta", c.aparenta); kv("Quiere", c.quiere); kv("Oculta", c.oculta);
        kv("Lo que es", c.eres); kv("Lo que le pesa", c.pesa); kv("Lo que busca", c.buscas); kv("Habilidad en el juego", c.habilidad);
        kv("Relación", c.relacion); kv("Cómo se le enfrenta", c.combate);
      }
    }
  }

  if (Object.keys(t).length) {
    add("h2", "Trama");
    add("h3", "Premisa"); add("p", t.premisa);
    list(t.actos).forEach((a, i) => {
      add("h3", `Acto ${i + 1}: ${str(a.titulo)}`);
      add("p", a.resumen);
      kv("Zonas", list(a.zonas).map(str).join(", ")); kv("Reto final", a.reto_final); kv("Mecánica nueva", a.mecanica_nueva);
    });
    add("h3", "Giros de guion"); list(t.giros).forEach(g => add("li", g.giro ? `**${str(g.acto)}:** ${str(g.giro)}` : g));
    add("h3", "Finales"); kv("Final", t.final); kv("Final alternativo", t.final_alternativo);
  }

  if (Object.keys(o).length) {
    add("h2", "Frases gancho para tráiler y Steam"); list(o.frases_gancho).forEach(x => add("li", x));
    add("h2", "Siguientes pasos");
    add("p", "Preguntas para responder por tu cuenta y hacer tuya la historia:");
    list(o.siguientes_pasos).forEach(x => add("li", x));
  }
  return out;
}

// «**negrita**» y «*cursiva*» → trozos con formato
function runs(text) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map(s =>
    s.startsWith("**") ? { text: s.slice(2, -2), bold: true } : s.startsWith("*") && s.length > 2 ? { text: s.slice(1, -1), italics: true } : { text: s });
}

const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = text => runs(text).map(r => r.bold ? `<strong>${escape(r.text)}</strong>` : r.italics ? `<em>${escape(r.text)}</em>` : escape(r.text)).join("");

function render() {
  const has = Object.keys(state.results).length > 0;
  $("#resultado").hidden = !has;
  if (!has) return;
  let html = "", inList = false;
  for (const b of blocks()) {
    if (b.type === "li" && !inList) { html += "<ul>"; inList = true; }
    if (b.type !== "li" && inList) { html += "</ul>"; inList = false; }
    html += b.type === "li" ? `<li>${inline(b.text)}</li>` : `<${b.type}>${inline(b.text)}</${b.type}>`;
  }
  $("#documento").innerHTML = html + (inList ? "</ul>" : "");
}

function markdown() {
  const prefix = { h1: "# ", h2: "## ", h3: "### ", h4: "#### ", li: "- ", p: "" };
  return blocks().map((b, i, all) => prefix[b.type] + b.text + (b.type === "li" && all[i + 1]?.type === "li" ? "\n" : "\n\n")).join("");
}

function fileName(ext) {
  const title = blocks()[0]?.text || "forjamundos";
  return `${title.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "forjamundos"}.${ext}`;
}

function download(blob, name) {
  const a = el("a", { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function downloadWord() {
  status("Preparando el Word…");
  try {
    // ponytail: la librería (~1 MB) solo se descarga al pulsar el botón
    const d = await import("https://cdn.jsdelivr.net/npm/docx@9.15.3/+esm");
    const heading = { h1: d.HeadingLevel.TITLE, h2: d.HeadingLevel.HEADING_1, h3: d.HeadingLevel.HEADING_2, h4: d.HeadingLevel.HEADING_3 };
    const children = blocks().map(b => new d.Paragraph({
      heading: heading[b.type],
      bullet: b.type === "li" ? { level: 0 } : undefined,
      spacing: { after: 120 },
      children: runs(b.text).map(r => new d.TextRun(r)),
    }));
    const doc = new d.Document({ creator: "Forjamundos", styles: { default: { document: { run: { font: "Calibri", size: 22 } } } }, sections: [{ children }] });
    download(await d.Packer.toBlob(doc), fileName("docx"));
    status("Word descargado.");
  } catch (e) {
    status(`No se pudo crear el Word (${e.message}). Prueba con Markdown o PDF.`, true);
  }
}

// ---------- botones ----------

$("#generar").onclick = () => generate(Object.keys(PARTS));
for (const b of document.querySelectorAll("[data-regen]")) b.onclick = () => generate([b.dataset.regen]);
$("#word").onclick = downloadWord;
$("#md").onclick = () => download(new Blob([markdown()], { type: "text/markdown" }), fileName("md"));
$("#pdf").onclick = () => print();
$("#borrar").onclick = () => {
  if (!confirm("¿Borrar todas las respuestas y el documento generado?")) return;
  state = blank();
  save();
  location.reload();
};

buildForm();
render();
