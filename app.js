// Forjamundos: formulario → 4 llamadas a Groq (mundo, personajes, trama, One Pager) → documento descargable.
// En escribe.html («Escribe tú») el estudiante escribe todo y la IA solo propone títulos y frases gancho.
"use strict";

const TALLER_PAGE = document.body.dataset.page === "escribe";
const API = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";  // ponytail: modelo fijo; cambiarlo aquí si Groq lo retira
const KEY = "forjamundos-clave";      // la misma que usa prueba.html
const STORE = TALLER_PAGE ? "forjamundos-escribe" : "forjamundos-estado";
const GROUPS = { generos: GENEROS, esteticas: ESTETICAS, tematicas: TEMATICAS, enfoques: ENFOQUES };
const ROLES = { protagonistas: ["Protagonista", 1, 4], aliados: ["Aliado", 0, 6], enemigos: ["Enemigo", 0, 6] };

const $ = s => document.querySelector(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// ---------- estado (se guarda en el navegador para no perderlo al recargar) ----------

const blank = () => ({
  sel: { generos: [], esteticas: [], tematicas: [], enfoques: [] },
  propias: { generos: [], esteticas: [], tematicas: [], enfoques: [] },  // opciones escritas por el estudiante
  pais: "", tono: "drama", idea: "",
  counts: { protagonistas: 1, aliados: 2, enemigos: 2 },
  cantidades: {},  // «Escribe tú»: cuántas tarjetas de lugares, referencias y colores (por ruta)
  fichas: { protagonistas: [], aliados: [], enemigos: [] },  // { nombre, genero, otro, desc }; vacío = aleatorio
  results: {},
});
let state = blank();
try { state = { ...state, ...JSON.parse(localStorage.getItem(STORE)) }; } catch {}
if (state.nombres) {  // estado guardado por la versión anterior, que solo pedía nombres
  for (const role of Object.keys(ROLES)) state.fichas[role] = (state.nombres[role] || []).map(nombre => ({ nombre }));
  delete state.nombres;
}
if (state.otro) {  // versión anterior: una sola opción propia por categoría
  for (const [id, text] of Object.entries(state.otro)) if (text.trim()) state.propias[id] = [text.trim()];
  delete state.otro;
}
for (const [id, options] of Object.entries(GROUPS))  // opciones guardadas que ya no existen (p. ej., renombradas)
  state.sel[id] = state.sel[id].filter(n => options.some(o => o.nombre === n));
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

const choices = id => [...state.sel[id], ...state.propias[id]];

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
    // opciones propias: se escriben y se añaden con Enter o con el botón; cada una queda como etiqueta con ×
    const other = document.querySelector(`.otro[data-group=${id}]`);
    const addOwn = () => {
      const text = other.value.trim();
      if (text && !choices(id).includes(text)) state.propias[id].push(text);
      other.value = "";
      changed();
    };
    other.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); addOwn(); } };
    const row = el("div", { className: "otro-fila" });
    other.replaceWith(row);
    row.append(other, el("button", { type: "button", className: "sec", textContent: "Añadir", onclick: addOwn }));
  }
  for (const id of ["pais", "idea", "tono"].filter(id => $("#" + id))) {
    $("#" + id).value = state[id];
    $("#" + id).oninput = e => { state[id] = e.target.value; save(); countIdea(); };
  }
  countIdea();
  for (const role of Object.keys(ROLES)) {
    const input = $(`#n-${role}`);
    input.value = state.counts[role];
    input.oninput = () => {
      const [, min, max] = ROLES[role];
      state.counts[role] = Math.min(max, Math.max(min, Number(input.value) || 0));
      TALLER_PAGE ? buildCharacters() : renderNames();
      save(); render();
    };
  }
  const key = $("#clave");
  try { key.value = localStorage.getItem(KEY) || ""; $("#recordar").checked = !!key.value; } catch {}
  $("#clave-box").open = !key.value;
  if (TALLER_PAGE) buildWriting(); else renderNames();
  changed();
}

function countIdea() {
  const box = $("#idea");
  if (box) $("#cuenta-idea").textContent = `${box.value.length}/${box.maxLength}`;
}

// ---------- «Escribe tú»: el formulario escribe directamente en state.results (el mismo documento que hace la IA) ----------

const getPath = path => path.split(".").reduce((x, k) => x?.[k], state.results);
function setPath(path, value) {
  const keys = path.split(".");
  let x = state.results;
  keys.slice(0, -1).forEach((k, i) => { x = x[k] ??= /^\d+$/.test(keys[i + 1]) ? [] : {}; });
  x[keys.at(-1)] = value;
}

function fieldEl(f, path) {
  const wrap = el("label", { className: "campo-t" });
  const head = el("span", { className: "rotulo", textContent: f.label });
  if (f.desc) head.dataset.desc = f.desc;
  const input = el(f.largo || f.lineas ? "textarea" : "input", { rows: f.lineas ? 3 : 2, placeholder: f.ph || "" });
  input.dataset.field = path;
  if (f.lineas) input.dataset.lineas = "";
  if (f.lista) input.setAttribute("list", f.lista);
  if (f.desc) input.setAttribute("aria-description", f.desc);
  wrap.append(head, input);
  return wrap;
}

function groupHead(f) {
  const head = el("p", { className: "rotulo grupo-t", textContent: f.label });
  if (f.desc) head.dataset.desc = f.desc;
  return head;
}

// grupo con selector «¿Cuántos?» ([al empezar, máximo]); al cambiarlo se rehacen sus tarjetas.
// Lo escrito en las tarjetas que se quitan se guarda por si se vuelve a subir el número.
function countedGroup(f, path, [initial, max], makeItem) {
  const box = el("div", { className: "grupo" });
  const items = el("div");
  state.cantidades[path] ??= initial;
  const input = el("input", { type: "number", min: 0, max, value: state.cantidades[path], className: "cuantos" });
  input.setAttribute("aria-label", `Cuántos: ${f.label.toLowerCase()}`);
  const draw = () => {
    items.replaceChildren(...Array.from({ length: state.cantidades[path] }, (_, i) => makeItem(i)));
    syncForm();
  };
  input.oninput = () => {
    state.cantidades[path] = Math.min(max, Math.max(0, Number(input.value) || 0));
    draw(); save(); render();
  };
  const head = el("div", { className: "grupo-cabeza" });
  head.append(groupHead(f), el("label", { className: "rotulo", textContent: "¿Cuántos? " }));
  head.lastChild.append(input);
  box.append(head, items);
  draw();
  return box;
}

function paletteEl(f, path) {
  return countedGroup(f, path, f.colores, i => {
    const row = el("div", { className: "color-fila" });
    const color = el("input", { type: "color", className: "muestra" });
    color.dataset.field = `${path}.${i}.hex`;
    color.setAttribute("aria-label", `Color ${i + 1}`);
    const name = el("input", { placeholder: `Color ${i + 1}: nombre` });
    name.dataset.field = `${path}.${i}.nombre`;
    const uso = el("input", { placeholder: "Uso: fondos, personajes, interfaz…" });
    uso.dataset.field = `${path}.${i}.uso`;
    const clear = el("button", { type: "button", className: "sec quitar", textContent: "×", title: "Quitar este color" });
    clear.onclick = () => { setPath(`${path}.${i}`, { hex: "", nombre: "", uso: "" }); save(); render(); };
    row.append(color, name, uso, clear);
    return row;
  });
}

function fieldsEl(campos, base) {
  const out = [];
  for (const f of campos) {
    const path = [base, f.k].join(".");
    if (f.colores) { out.push(paletteEl(f, path)); continue; }
    if (!f.repite && !f.cantidad) { out.push(fieldEl(f, path)); continue; }
    const card = i => {
      const c = el("fieldset", { className: "ficha" });
      c.append(el("legend", { textContent: f.rotulos?.[i] || `${f.rotulo} ${i + 1}` }));
      for (const sub of f.campos.filter(sub => sub.solo === undefined || sub.solo === i))
        c.append(fieldEl(sub, sub.raiz ? `${base}.${sub.k}` : `${path}.${i}.${sub.k}`));
      return c;
    };
    if (f.cantidad) { out.push(countedGroup(f, path, f.cantidad, card)); continue; }
    const box = el("div", { className: "grupo" });
    box.append(groupHead(f), ...Array.from({ length: f.repite }, (_, i) => card(i)));
    out.push(box);
  }
  return out;
}

function buildWriting() {
  for (const s of TALLER.filter(s => s.campos)) $(`#campos-${s.caja || s.id}`).append(...fieldsEl(s.campos, s.id));
  buildCharacters();
  // cada tecla se guarda y se ve al momento en el documento de abajo
  $("#escribe").addEventListener("input", e => {
    const f = e.target.dataset?.field;
    if (!f) return;
    const value = "lineas" in e.target.dataset ? e.target.value.split("\n").map(t => t.trim()).filter(Boolean) : e.target.value;
    setPath(f, value);
    e.target.classList.remove("vacio");
    const summary = /^personajes\.\w+\.\d+\.nombre$/.test(f) && e.target.closest("details")?.querySelector("summary");
    if (summary) summary.textContent = summary.textContent.replace(/:.*$/, "") + (value.trim() ? `: ${value.trim()}` : "");
    save(); render();
  });
  syncForm();
}

function buildCharacters() {
  const box = $("#fichas");
  box.replaceChildren();
  for (const [role, [label]] of Object.entries(ROLES)) {
    for (let i = 0; i < state.counts[role]; i++) {
      const card = el("details", { className: "ficha", open: i === 0 && role === "protagonistas" });
      const name = getPath(`personajes.${role}.${i}.nombre`);
      card.append(el("summary", { textContent: `${label} ${i + 1}${name ? `: ${name}` : ""}` }),
        ...fieldsEl([...PJ_CAMPOS, ...PJ_EXTRA[role]], `personajes.${role}.${i}`));
      box.append(card);
    }
  }
  syncForm();
}

// copia en el formulario lo que haya en el documento (al cargar, o tras corregir en el documento)
function syncForm() {
  for (const input of document.querySelectorAll("#escribe [data-field]")) {
    if (input === document.activeElement) continue;
    const value = getPath(input.dataset.field);
    if (input.type === "color") {
      input.value = /^#[0-9a-f]{6}$/i.test(value) ? value : "#cccccc";
      input.classList.toggle("vacio", !value);
    } else input.value = "lineas" in input.dataset ? list(value).map(str).join("\n") : str(value);
  }
}

function changed() {
  for (const id of Object.keys(GROUPS)) {
    const box = document.getElementById(id);
    box.querySelectorAll(".propia").forEach(chip => chip.remove());
    for (const chip of box.children) chip.setAttribute("aria-pressed", state.sel[id].includes(chip.textContent));
    for (const text of state.propias[id]) {
      const chip = el("button", { type: "button", className: "chip propia", textContent: text, title: "Quitar" });
      chip.setAttribute("aria-pressed", true);
      chip.setAttribute("aria-label", `${text} (quitar)`);
      chip.onclick = () => { state.propias[id] = state.propias[id].filter(t => t !== text); changed(); };
      box.append(chip);
    }
    const n = choices(id).length;
    document.querySelector(`.cuenta[data-group=${id}]`).textContent = n ? `${n} ${n === 1 ? "elegida" : "elegidas"}` : "";
  }
  $("#pais-box").hidden = !state.sel.esteticas.includes(PAIS);
  save();
}

const GENEROS_PJ = [["", "Género: aleatorio"], ["él", "Él"], ["ella", "Ella"], ["elle", "Elle"], ["otro", "Otro…"]];

function renderNames() {
  const box = $("#nombres");
  box.replaceChildren();
  for (const [role, [label]] of Object.entries(ROLES)) {
    for (let i = 0; i < state.counts[role]; i++) {
      const f = state.fichas[role][i] ||= {};
      const who = `${label.toLowerCase()} ${i + 1}`;
      const field = (tag, key, props) => {
        const input = el(tag, { value: f[key] || "", ...props });
        input.setAttribute("aria-label", `${props["aria-label"]} de ${who}`);
        input.oninput = () => { f[key] = input.value; other.hidden = f.genero !== "otro"; save(); };
        return input;
      };
      const name = field("input", "nombre", { placeholder: "Nombre: aleatorio", "aria-label": "Nombre" });
      const gender = field("select", "genero", { "aria-label": "Género" });
      gender.append(...GENEROS_PJ.map(([value, text]) => el("option", { value, textContent: text })));
      gender.value = f.genero || "";
      const other = field("input", "otro", { placeholder: "Escribe el género", "aria-label": "Otro género", hidden: f.genero !== "otro" });
      const desc = field("textarea", "desc", { rows: 2, placeholder: "Descripción libre (opcional): carácter, aspecto, historia…", "aria-label": "Descripción" });
      const row = el("div", { className: "ficha-fila" });
      row.append(name, gender, other);
      const card = el("div", { className: "ficha" });
      card.append(el("strong", { textContent: `${label} ${i + 1}` }), row, desc);
      box.append(card);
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
    state.idea.trim() && `Guion o idea del estudiante (respétalo: es la base de la historia; desarrolla lo que falte sin contradecirlo):\n${state.idea.trim()}`,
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
        Array.from({ length: state.counts[role] }, (_, i) => {
          const f = state.fichas[role][i] || {};
          const genero = (f.genero === "otro" ? f.otro || "" : f.genero || "").trim();
          const fixed = [
            f.nombre?.trim() && `nombre «${f.nombre.trim()}»`,
            genero && `género ${genero}${genero === "elle" ? " (usa lenguaje neutro: elle, -e)" : ""}`,
            f.desc?.trim() && `descripción del estudiante: ${f.desc.trim()}`,
          ].filter(Boolean);
          return { label: `${label} ${i + 1}`, fixed: fixed.join("; ") };
        }));
      const fixed = people.filter(p => p.fixed).map(p => `- ${p.label}: ${p.fixed}`);
      return `${brief()}

Mundo: ${m.nombre}. ${m.situacion} Amenaza vigente: ${m.amenaza_vigente} Amenaza al acecho: ${m.amenaza_acecho} Secreto: ${m.secreto}
Estilo de nombres: ${m.estilo_nombres}

Crea exactamente ${state.counts.protagonistas} protagonista(s), ${state.counts.aliados} aliado(s) y ${state.counts.enemigos} enemigo(s).
${fixed.length ? `Datos fijados por el estudiante (respeta nombres y géneros tal cual y construye el personaje a partir de su descripción, sin contradecirla):
${fixed.join("\n")}
Lo que no esté fijado, invéntalo; los nombres, con el estilo de nombres del mundo.` : "Inventa todos los nombres con el estilo de nombres del mundo."}

${cardLines(people.map(p => p.label), drawCards(people.length))}

Devuelve JSON con tres listas (vacías si el número es 0), en el orden indicado:
Cada personaje lleva además genero (él, ella, elle u otro; si es elle, descríbele en lenguaje neutro).
- protagonistas: cada uno con nombre, quien (quién es y su carácter: cómo habla, una manía; menos de 25 palabras), aspecto (para el concept art: edad, complexión, ropa, colores y un rasgo reconocible; menos de 35 palabras), aparenta (lo que muestra a los demás), quiere, oculta (un secreto o una intención que no confiesa), eres (su oficio o su don, con dos caras), pesa (su pasado o su herida), buscas (su deseo) y habilidad (cómo se traduce en jugabilidad).
- aliados: cada uno con nombre, quien, aspecto, aparenta, quiere, oculta y relacion (qué le une al protagonista y qué podría romperlo).
- enemigos: cada uno con nombre, quien, aspecto, aparenta, quiere, oculta, relacion (con el protagonista y con las amenazas del mundo) y combate (cómo se le enfrenta en el juego: jefe, mecánica, puzle, diálogo...).
${state.counts.enemigos ? "El primer enemigo es el antagonista principal y está ligado a la amenaza vigente." : "No hay enemigos: el conflicto viene del mundo, de la naturaleza o del propio protagonista."}
Que sean muy distintos entre sí (edades, géneros, complexiones, orígenes) y que sus nombres no se parezcan (ni la misma inicial ni el mismo sonido).`;
    },
  },
  trama: {
    title: "Trama",
    prompt() {
      const m = state.results.mundo || {}, p = state.results.personajes || {};
      const cast = ["protagonistas", "aliados", "enemigos"].flatMap(r => list(p[r]).map(c => `${c.nombre} (${r.slice(0, -1)}): quiere ${c.quiere}; oculta ${c.oculta}`));
      const labels = ["Catalizador", "Primer punto de giro", "Segundo punto de giro", "Clímax"];
      return `${brief()}

Mundo: ${m.nombre}. ${m.situacion} Amenaza vigente: ${m.amenaza_vigente} Amenaza al acecho: ${m.amenaza_acecho} En juego: ${m.en_juego} Secreto: ${m.secreto}
Lugares: ${list(m.lugares).map(l => `${l.nombre} (${l.reto})`).join("; ")}
Personajes:
${cast.join("\n")}

${cardLines(labels, drawCards(labels.length))}

Escribe la trama del juego en introducción, nudo y desenlace, ligada a la jugabilidad. Devuelve JSON con:
- premisa: la historia en 3 frases.
- actos: lista de 3 partes (introducción, nudo y desenlace, en ese orden), cada una con titulo, resumen (3 o 4 frases), zonas (lista con nombres de lugares del mundo), reto_final (jefe, puzle o desafío que la cierra) y mecanica_nueva (qué aprende o desbloquea el jugador).
- catalizador: el suceso de la introducción que rompe la normalidad y pone la historia en marcha (1 o 2 frases).
- giro_1: el primer punto de giro, que cierra la introducción y lanza al protagonista al nudo (1 o 2 frases).
- giro_2: el segundo punto de giro, que cierra el nudo y precipita el desenlace (1 o 2 frases; usa los secretos de los personajes y del mundo).
- climax: el enfrentamiento o la decisión decisiva del desenlace (1 o 2 frases).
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
Antagonista: ${list(p.enemigos)[0]?.nombre || "ninguno (el conflicto viene del mundo o del protagonista)"}
Premisa: ${t.premisa}
Introducción, nudo y desenlace: ${list(t.actos).map(a => a.titulo).join(" / ")}

Prepara el One Pager del juego. Devuelve JSON con:
- titulos: lista de 5 títulos originales de estilos distintos (corto, descriptivo, poético, con juego de palabras, en inglés).
- loglines: lista de 3 frases gancho de una sola frase: quién, qué quiere y qué se lo impide.
- referencias: lista de 3 juegos 2D reales de referencia, cada uno con juego y por_que (qué tomar de él, 1 frase).
- estetica: objeto coherente con la estética elegida, con paleta (lista de 5 o 6 colores, cada uno con nombre evocador de 2 o 3 palabras, hex en formato #RRGGBB y uso: dónde se usa, como fondos, personajes, interfaz o acentos), formas, interfaz y musica (1 frase cada uno).
- ambientacion: el mundo en 2 frases.
- core_loop: lista de 3 o 4 pasos de lo que hace el jugador minuto a minuto, ligados a la historia.
- usp: lista de 3 cosas que hacen único al juego.
- publico: público objetivo (edad y tipo de jugador, 1 frase).
- frases_gancho: lista de 7 frases cortas para tráiler, página de Steam o carteles, de tonos distintos.
- siguientes_pasos: lista de 3 preguntas que el estudiante debe responder por su cuenta para hacer suya la historia.`;
    },
  },
  // solo en «Escribe tú»: la IA no toca lo que ha escrito el estudiante, solo propone material promocional
  ganchos: {
    title: "Títulos y frases gancho",
    keys: ["titulos", "loglines", "frases_gancho"],
    prompt() {
      const o = state.results.onepager || {};
      const own = { ...state.results, onepager: Object.fromEntries(Object.entries(o).filter(([k]) => !this.keys.includes(k))) };
      const labels = { titulos: "Títulos", loglines: "Loglines", frases_gancho: "Frases gancho" };
      const already = this.keys.filter(k => list(o[k]).length).map(k => `${labels[k]}: ${list(o[k]).map(str).join(" / ")}`);
      return `${brief()}

Este es el documento que ha escrito el estudiante. Es la única fuente: no inventes personajes, lugares ni sucesos que no estén aquí.
${markdown(own)}
${already.length ? `\nYa tiene estas propuestas (no las repitas; propón otras distintas):\n${already.join("\n")}\n` : ""}
Propón material promocional fiel a esta historia, sin desvelar el secreto, los giros ni el final. Devuelve JSON con:
- titulos: lista de 5 títulos originales de estilos distintos (corto, descriptivo, poético, con juego de palabras, en inglés).
- loglines: lista de 3 frases gancho de una sola frase: quién, qué quiere y qué se lo impide.
- frases_gancho: lista de 7 frases cortas para tráiler, página de Steam o carteles, de tonos distintos.`;
    },
    // se añaden debajo de lo que ya hubiera (lo escrito por el estudiante no se toca)
    store(r) {
      const o = state.results.onepager ||= {};
      for (const k of this.keys) {
        const mine = list(o[k]).map(str);
        o[k] = [...mine, ...list(r[k]).map(str).filter(x => x.trim() && !mine.includes(x))];
      }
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
  if (TALLER_PAGE && !str(getPath("trama.premisa")).trim() && !str(getPath("mundo.situacion")).trim())
    out.push("escribe al menos la premisa de la trama o la situación del mundo");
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
      const r = await ask(PARTS[id].prompt(), secs => status(`Groq pide una pausa: esperando ${secs} s y sigo con ${label}…`));
      PARTS[id].store ? PARTS[id].store(r) : state.results[id] = r;
      save();
      render();
    }
    // las partes que vienen después se escribieron con la versión anterior de esta
    const stale = ORDER.slice(ORDER.indexOf(ids[0]) + 1).filter(id => state.results[id] && !ids.includes(id));
    status(stale.length
      ? `¡Listo! Ojo: ${stale.map(id => PARTS[id].title).join(", ")} se basa en la versión anterior; rehazlo si quieres que encaje.`
      : "¡Listo! Revisa el documento: puedes corregir cualquier texto y descargarlo al final.");
    if (ids.length > 1) $("#resultado").scrollIntoView({ behavior: "smooth" });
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
// Cada bloque es una lista de trozos { t, b (negrita), i (cursiva), path }. Los trozos con path son textos de la IA
// que el estudiante puede corregir en pantalla: el cambio se escribe en state.results y llega a descargas y prompts.

const list = x => Array.isArray(x) ? x : x ? [x] : [];
const str = x => x == null ? "" : typeof x === "object" ? Object.values(x).map(str).join(". ") : String(x);
const ORDER = TALLER_PAGE ? ["ganchos"] : ["mundo", "personajes", "trama", "onepager"];
// botón «Rehacer» de cada sección del documento (en «Escribe tú» solo se rehace lo que propone la IA)
const REGEN = TALLER_PAGE ? { onepager: "ganchos" } : { mundo: "mundo", personajes: "personajes", trama: "trama", onepager: "onepager" };

// La IA no siempre devuelve la paleta como se le pide ([{ nombre, hex, uso }]): a veces son frases
// («Óxido (#8A4B2E): fondos»), un objeto { nombre: hex } o un único texto. Si hay al menos 2 códigos, se pasa
// al formato pedido; si no, se deja como estaba y se muestra como texto.
const HEX = /#[0-9a-f]{6}\b|\b(?=[a-f]*\d)[0-9a-f]{6}\b/i;  // sin «#», exige algún número (para no confundir palabras)
function colorList(x) {
  const one = (c, key = "") => {
    const isObj = c && typeof c === "object";
    const text = isObj ? Object.values(c).map(str).join(" · ") : str(c);
    const hex = text.match(HEX)?.[0];
    if (!hex) return null;
    if (isObj) {
      const other = Object.values(c).map(str).find(val => !HEX.test(val)) || "";
      return { nombre: str(c.nombre ?? c.name ?? (key || other)), hex, uso: str(c.uso ?? c.use ?? "") };
    }
    const [nombre = "", ...uso] = text.replace(hex, "").split(/[():·–]+|\s-\s|\spara\s/).map(t => t.trim()).filter(Boolean);
    return key ? { nombre: key, hex, uso: [nombre, ...uso].join(", ") } : { nombre, hex, uso: uso.join(", ") };
  };
  const items = Array.isArray(x) ? x.map(c => one(c))
    : x && typeof x === "object" ? Object.entries(x).map(([k, c]) => one(c, k))
    : str(x).split(/[;\n]|,(?![^(]*\))|\sy\s(?=[^,;]*#[0-9a-f]{6})/i).map(t => one(t));
  const ok = items.filter(Boolean);
  return ok.length >= 2 ? ok : x;
}

function blocks(R = state.results) {
  const { mundo: m = {}, personajes: p = {}, trama: t = {}, onepager: o = {} } = R;
  const out = [];
  const v = (...path) => ({ t: str(path.reduce((x, k) => x?.[k], R)).trim(), path: path.join(".") });
  // un bloque se omite si todos sus textos editables están vacíos (salvo que algún trozo lleve keep)
  const add = (type, ...segs) => {
    segs = segs.map(s => typeof s === "string" ? { t: s } : s).filter(s => s.t || s.path);
    const editable = segs.filter(s => s.path);
    if (!(editable.length ? editable.some(s => s.t) || segs.some(s => s.keep) : segs.length)) return null;
    out.push({ type, segs });
    return out.at(-1);
  };
  const kv = (k, val) => val.t && add("li", { t: `${k}:`, b: true }, " ", val);
  const items = (...path) => list(path.reduce((x, k) => x?.[k], R)).forEach((_, i) => add("li", v(...path, i)));
  const section = (id, ...segs) => { const b = add("h2", ...segs); if (b) b.regen = REGEN[id]; };
  // si falta el texto editable de un título, se usa el rótulo fijo
  const heading = (type, label, val) => val.t ? add(type, `${label}: `, val) : add(type, label);
  // en «Escribe tú» solo se muestran las tarjetas que ha pedido el estudiante (las demás se guardan)
  const upto = (path, x) => list(x).slice(0, TALLER_PAGE ? state.cantidades[path] : undefined);

  add("h1", Array.isArray(o.titulos) && o.titulos[0] ? v("onepager", "titulos", 0) : m.nombre ? v("mundo", "nombre") : "Mi juego");
  add("p", ...[["Jugabilidad", choices("generos")], ["Estética", choices("esteticas").map(n => n === PAIS ? `inspirada en ${state.pais || "un país"}` : n)],
    ["Temática", choices("tematicas")], ["Enfoque", choices("enfoques")]]
    .filter(([, vals]) => vals.length).flatMap(([k, vals], i) => [i ? " · " : "", { t: `${k}:`, b: true }, ` ${vals.join(", ")}`]));

  if (Object.keys(o).length) {
    section("onepager", "One Pager");
    add("h3", "Títulos propuestos"); items("onepager", "titulos");
    add("h3", "Frase gancho (logline)"); items("onepager", "loglines");
    add("h3", "Juegos de referencia");
    upto("onepager.referencias", o.referencias).forEach((r, i) => r?.juego
      ? add("li", { ...v("onepager", "referencias", i, "juego"), b: true }, ": ", v("onepager", "referencias", i, "por_que"))
      : add("li", v("onepager", "referencias", i)));
    add("h3", "Estética");
    const paleta = o.estetica && (o.estetica.paleta = colorList(o.estetica.paleta));
    const colores = upto("onepager.estetica.paleta", paleta);
    // muestras de color; si no hay códigos de color, la paleta queda como texto
    if (Array.isArray(paleta) && colores.some(c => str(c?.hex).trim() || str(c?.nombre).trim())) {
      add("p", { t: "Paleta:", b: true });
      colores.forEach((c, i) => {
        const raw = str(c?.hex).trim();
        const hex = /^#?[0-9a-f]{6}$/i.test(raw) && "#" + raw.replace("#", "").toUpperCase();
        const nombre = v("onepager", "estetica", "paleta", i, "nombre"), uso = v("onepager", "estetica", "paleta", i, "uso");
        const b = add("li", { ...nombre, b: true }, { t: [nombre.t && " · ", hex || raw, " · "].join(""), keep: !!hex }, uso);
        if (b && hex) Object.assign(b, { color: hex, colorPath: `onepager.estetica.paleta.${i}.hex` });
      });
    } else kv("Paleta", v("onepager", "estetica", "paleta"));
    kv("Formas", v("onepager", "estetica", "formas"));
    kv("Interfaz", v("onepager", "estetica", "interfaz")); kv("Música", v("onepager", "estetica", "musica"));
    add("h3", "Ambientación"); add("p", v("onepager", "ambientacion"));
    add("h3", "Core loop"); items("onepager", "core_loop");
    add("h3", "Qué lo hace único"); items("onepager", "usp");
    add("h3", "Público objetivo"); add("p", v("onepager", "publico"));
  }

  if (Object.keys(m).length) {
    const nombre = v("mundo", "nombre");
    nombre.t ? section("mundo", "El mundo: ", nombre) : section("mundo", "El mundo");
    add("p", v("mundo", "situacion"));
    add("h3", "Reglas del mundo"); items("mundo", "reglas");
    add("h3", "Conflicto");
    kv("Amenaza vigente", v("mundo", "amenaza_vigente")); kv("Amenaza al acecho", v("mundo", "amenaza_acecho"));
    kv("Qué está en juego", v("mundo", "en_juego")); kv("Secreto", v("mundo", "secreto"));
    add("h3", "Lugares");
    upto("mundo.lugares", m.lugares).forEach((l, i) => l?.nombre
      ? add("li", { ...v("mundo", "lugares", i, "nombre"), b: true }, ": ", v("mundo", "lugares", i, "descripcion"),
          " ", { t: "Reto:", i: true }, " ", v("mundo", "lugares", i, "reto"))
      : add("li", v("mundo", "lugares", i)));
  }

  const groups = [["protagonistas", "Protagonistas"], ["aliados", "Aliados"], ["enemigos", "Enemigos"]];
  if (groups.some(([k]) => list(p[k]).length)) {
    section("personajes", "Personajes");
    for (const [k, title] of groups) {
      if (!list(p[k]).length) continue;
      add("h3", title);
      // en «Escribe tú» se guardan las fichas aunque se baje el número; solo se muestran las que se piden
      list(p[k]).slice(0, TALLER_PAGE ? state.counts[k] : undefined).forEach((pj, i) => {
        if (!Object.values(pj || {}).some(x => str(x).trim())) return;
        const c = (...f) => v("personajes", k, i, ...f);
        add("h4", c("nombre")) || add("h4", `${ROLES[k][0]} ${i + 1}`);
        kv("Género", c("genero")); kv("Quién es", c("quien")); kv("Aspecto", c("aspecto")); kv("Aparenta", c("aparenta"));
        kv("Quiere", c("quiere")); kv("Oculta", c("oculta")); kv("Lo que es", c("eres")); kv("Lo que le pesa", c("pesa"));
        kv("Lo que busca", c("buscas")); kv("Habilidad en el juego", c("habilidad"));
        kv("Relación", c("relacion")); kv("Cómo se le enfrenta", c("combate"));
      });
    }
  }

  if (Object.keys(t).length) {
    section("trama", "Trama");
    add("h3", "Premisa"); add("p", v("trama", "premisa"));
    const hitos = [[["Catalizador", "catalizador"], ["Primer punto de giro", "giro_1"]], [["Segundo punto de giro", "giro_2"]], [["Clímax", "climax"]]];
    // siempre las 3 partes: en «Escribe tú» puede haber hitos (catalizador…) sin nada más escrito en su parte
    Array.from({ length: Math.max(list(t.actos).length, 3) }, (_, i) => list(t.actos)[i]).forEach((a, i) => {
      heading("h3", ["Introducción", "Nudo", "Desenlace"][i] || `Parte ${i + 1}`, v("trama", "actos", i, "titulo"));
      add("p", v("trama", "actos", i, "resumen"));
      for (const [k, f] of hitos[i] || []) kv(k, v("trama", f));
      // las zonas son una lista; si el estudiante las corrige, pasan a ser un texto
      kv("Zonas", { t: list(a?.zonas).map(str).join(", "), path: `trama.actos.${i}.zonas` });
      kv("Reto final", v("trama", "actos", i, "reto_final")); kv("Mecánica nueva", v("trama", "actos", i, "mecanica_nueva"));
    });
    if (t.giros) {  // documentos generados con la versión anterior
      add("h3", "Giros de guion");
      list(t.giros).forEach((g, i) => g?.giro
        ? add("li", { ...v("trama", "giros", i, "acto"), b: true }, ": ", v("trama", "giros", i, "giro"))
        : add("li", v("trama", "giros", i)));
    }
    add("h3", "Finales"); kv("Final", v("trama", "final")); kv("Final alternativo", v("trama", "final_alternativo"));
  }

  if (Object.keys(o).length) {
    add("h2", "Frases gancho para tráiler y Steam"); items("onepager", "frases_gancho");
    if (list(o.siguientes_pasos).length) {
      add("h2", "Siguientes pasos");
      add("p", "Preguntas para responder por tu cuenta y hacer tuya la historia:");
      items("onepager", "siguientes_pasos");
    }
  }
  // quita los títulos fijos (h2, h3) que se han quedado sin nada debajo; se quedan los que tienen botón o texto propio
  const level = b => ({ h2: 2, h3: 3 })[b.type];
  const kept = [];
  for (const b of out.reverse()) {
    const next = kept[0];
    if (!level(b) || b.regen || b.segs.some(s => s.path && s.t) || (next && (!level(next) || level(next) > level(b)))) kept.unshift(b);
  }
  return kept;
}

const plain = b => b.segs.map(s => !s.t ? "" : s.b ? `**${s.t}**` : s.i ? `*${s.t}*` : s.t).join("");
const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function segHtml(s) {
  if (TALLER_PAGE && s.path && !s.t) return "";  // los huecos se rellenan desde el formulario
  let h = escape(s.t);
  if (s.path) h = `<span class="editable" contenteditable="plaintext-only" data-path="${s.path}">${h}</span>`;
  return s.b ? `<strong>${h}</strong>` : s.i ? `<em>${h}</em>` : h;
}

function render() {
  const has = Object.keys(state.results).length > 0;
  $("#resultado").hidden = !has;
  if (!has) return;
  let html = "", open = null;  // open: "ul" o "paleta" (lista de muestras de color)
  for (const b of blocks()) {
    const kind = b.type !== "li" ? null : b.color ? "paleta" : "ul";
    if (kind !== open) {
      if (open) html += "</ul>";
      if (kind) html += kind === "paleta" ? `<ul class="paleta">` : "<ul>";
      open = kind;
    }
    const regen = b.regen ? ` <button class="sec regen" type="button" data-regen="${b.regen}">${TALLER_PAGE ? "Proponer títulos y frases" : "Rehacer"}</button>` : "";
    const swatch = b.color ? `<input type="color" class="muestra" value="${b.color}" data-path="${b.colorPath}" aria-label="Cambiar color">` : "";
    html += `<${b.type}>${swatch}<span>${b.segs.map(segHtml).join("")}</span>${regen}</${b.type}>`;
  }
  $("#documento").innerHTML = html + (open ? "</ul>" : "");
  const missing = TALLER_PAGE ? [] : ORDER.filter(id => !state.results[id]);
  $("#completar").hidden = !missing.length;
  $("#completar").textContent = `Escribir lo que falta (${missing.map(id => PARTS[id].title).join(", ")})`;
  if (TALLER_PAGE) syncForm();
}

// correcciones a mano: se guardan mientras se escribe
const docBox = $("#documento");
docBox.addEventListener("input", e => {
  const span = e.target.closest?.("[data-path]");
  if (!span) return;
  const keys = span.dataset.path.split(".");
  const last = keys.pop();
  const parent = keys.reduce((x, k) => x?.[k], state.results);
  if (parent && typeof parent === "object") { parent[last] = span.type === "color" ? span.value : span.innerText.trim(); save(); }
});
docBox.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.closest?.("[data-path]")) { e.preventDefault(); e.target.blur(); }
});
docBox.addEventListener("focusout", e => { if (e.target.closest?.("[data-path]")) setTimeout(() => docBox.contains(document.activeElement) || render()); });
docBox.addEventListener("change", e => { if (e.target.type === "color") render(); });  // actualiza el código hex
docBox.addEventListener("click", e => {
  const b = e.target.closest("[data-regen]");
  if (b) generate([b.dataset.regen]);
});

function markdown(R) {
  const prefix = { h1: "# ", h2: "## ", h3: "### ", h4: "#### ", li: "- ", p: "" };
  return blocks(R).map((b, i, all) => prefix[b.type] + plain(b) + (b.type === "li" && all[i + 1]?.type === "li" ? "\n" : "\n\n")).join("");
}

function fileName(ext) {
  const first = blocks()[0];
  const title = first ? first.segs.map(s => s.t).join("") : "forjamundos";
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
      bullet: b.type === "li" && !b.color ? { level: 0 } : undefined,
      spacing: { after: 120 },
      children: [
        ...(b.color ? [new d.TextRun({ text: "■ ", color: b.color.slice(1), size: 36 })] : []),
        ...b.segs.filter(s => s.t).map(s => new d.TextRun({ text: s.t, bold: s.b, italics: s.i })),
      ],
    }));
    const doc = new d.Document({ creator: "Forjamundos", styles: { default: { document: { run: { font: "Calibri", size: 22 } } } }, sections: [{ children }] });
    download(await d.Packer.toBlob(doc), fileName("docx"));
    status("Word descargado.");
  } catch (e) {
    status(`No se pudo crear el Word (${e.message}). Prueba con Markdown o PDF.`, true);
  }
}

// ---------- botones ----------

$("#generar").onclick = () => generate(ORDER);
$("#completar").onclick = () => generate(ORDER.filter(id => !state.results[id]));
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
