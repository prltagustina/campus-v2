/**
 * Réplica del Campus actual (WordPress + Elementor), independiente de V3.
 *
 * Arma en public/campus-actual/ tres páginas estáticas:
 * - /campus-actual/modo-secundaria: la primera sección de Modo Secundaria
 *   tal como está hoy en el Campus (mismo HTML y CSS de Elementor, sin los
 *   scripts del sitio), con el banner nuevo de «Planificación 2027» en el
 *   lugar del título «ACCESOS». El resto del contenido se saca para que la
 *   maqueta no maree; solo funciona el banner nuevo.
 * - /campus-actual/modo-secundaria/planificacion-2027: la página interna,
 *   hecha clonando bloques que ya usa Modo Secundaria (título con degradé,
 *   tarjeta con pestañas, acordeón, fila de documento con «Descargar PDF» y
 *   la lista de descargas de «Técnicas Profesionales»), para que el equipo
 *   de Elementor la pueda replicar con los mismos widgets. Los dos grupos
 *   van uno debajo del otro (cada uno es el widget de pestañas con una sola
 *   pestaña) y los documentos empiezan cerrados, con su tapa chiquita en el
 *   título.
 * - /campus-actual/plan-provincial-de-matematica: la portada del Plan y la
 *   tarjeta de Educación Secundaria, con «Matemáticas en articulación»
 *   sumado en Materiales › 1er. Año. Inicial y Primaria se sacan; solo
 *   funcionan las pestañas, los acordeones y «Volver».
 *
 * Las imágenes del contenido siguen en el servidor del Campus; el CSS y la
 * fuente Inter se copian acá (el Campus no permite cargar sus fuentes desde
 * otro dominio). El contenido de Planificación 2027 y lo que se suma al Plan
 * están en ./planificacion-2027.mjs.
 *
 * Uso (necesita Playwright, por ejemplo el de la caché de npx):
 *   PLAYWRIGHT_DIR=/ruta/a/node_modules node scripts/campus-actual/armar.mjs
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { PLANIFICACION_2027, PLAN_MATEMATICA } from "./planificacion-2027.mjs";

const require = createRequire(path.join(process.env.PLAYWRIGHT_DIR ?? "/Users/agustinaperalta/.npm/_npx/e41f203b7505f1fb/node_modules", "/"));
const { chromium } = require("playwright");

const ORIGEN = "https://campuseducativo.santafe.edu.ar";
const PAGINAS = {
  modo: `${ORIGEN}/programas/modo-secundaria/`,
  plan: `${ORIGEN}/plan-provincial-de-matematica/`,
};
const RUTA = "/campus-actual";
const SALIDA = path.join(process.cwd(), "public", "campus-actual");
const DIR = { css: path.join(SALIDA, "assets", "css"), fuentes: path.join(SALIDA, "assets", "fonts"), img: path.join(SALIDA, "assets", "img") };
const RUTA_MODO = `${RUTA}/modo-secundaria`;
const BANNER = `${RUTA}/assets/img/banner_planificacion_2027.png`;

// CSS del sitio que no hace falta: iconos de Font Awesome (la página usa SVG)
// y las fuentes del widget de accesibilidad, que sin sus scripts no aparece.
const CSS_DESCARTADO = /font-awesome6|pojo-accessibility\/assets\/build\/fonts\.css/;

for (const d of Object.values(DIR)) await mkdir(d, { recursive: true });

const traer = async (url) => {
  const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
};
const existe = (f) => access(f).then(() => true, () => false);
const decodificar = (s) => s.replace(/&#0?38;|&amp;/g, "&");

/* ------------------------------------------------------------------ CSS */

/** Resuelve los url() de una hoja: fuentes woff2 a copia local, el resto absoluto. */
async function resolverUrls(css, base) {
  const fuentes = new Map();
  for (const [, , u] of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
    if (u.startsWith("data:") || u.startsWith("#")) continue;
    const abs = new URL(u, base).href;
    if (/\.woff2([?#]|$)/.test(abs)) {
      const nombre = path.basename(new URL(abs).pathname);
      const destino = path.join(DIR.fuentes, nombre);
      if (!(await existe(destino))) await writeFile(destino, Buffer.from(await (await traer(abs)).arrayBuffer()));
      fuentes.set(u, `${RUTA}/assets/fonts/${nombre}`);
    } else fuentes.set(u, abs);
  }
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => (fuentes.has(u) ? `url(${q}${fuentes.get(u)}${q})` : m));
}

/** Inter: solo estilo normal, latín y latín extendido (dos archivos variables). */
const recortarInter = (css) =>
  [...css.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face \{[^}]*\}/g)]
    .filter(([bloque, subset]) => ["latin", "latin-ext"].includes(subset) && /font-style:\s*normal/.test(bloque))
    .map(([bloque]) => bloque)
    .join("\n");

async function copiarCss(html, pagina) {
  const enlaces = [...html.matchAll(/<link\b[^>]*rel=['"]stylesheet['"][^>]*>/gi)];
  for (const [etiqueta] of enlaces) {
    const href = decodificar(etiqueta.match(/href=['"]([^'"]+)['"]/)[1]);
    if (CSS_DESCARTADO.test(href)) { html = html.replace(etiqueta, ""); continue; }
    const { pathname } = new URL(href);
    const nombre = pathname.replace(/^\/wp-content\/(plugins|themes|uploads\/sites\/3)\//, "").replace(/\//g, "_");
    let css = await (await traer(href)).text();
    if (nombre.includes("google-fonts_css_inter")) css = recortarInter(css);
    await writeFile(path.join(DIR.css, nombre), await resolverUrls(css, href));
    html = html.replace(etiqueta, `<link rel="stylesheet" href="${RUTA}/assets/css/${nombre}" media="all">`);
  }
  // Hojas incrustadas: mismas reglas para sus url().
  for (const [bloque] of html.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)) {
    if (!bloque.includes("url(")) continue;
    html = html.replace(bloque, await resolverUrls(bloque, pagina));
  }
  return html;
}

/* -------------------------------------------------------------- Imágenes */

async function fuenteInterDataUrl() {
  const css = await readFile(path.join(DIR.css, "elementor_google-fonts_css_inter.css"), "utf8");
  let salida = css;
  for (const [, ruta] of css.matchAll(/url\(([^)]+\.woff2)\)/g)) {
    const datos = await readFile(path.join(SALIDA, ruta.replace(`${RUTA}/`, "")));
    salida = salida.replace(ruta, `data:font/woff2;base64,${datos.toString("base64")}`);
  }
  return salida;
}

const TRIANGULOS = (color) => `<svg width="132" height="40" viewBox="0 0 132 40" fill="none">${[0, 44, 88].map((x) => `<path d="M${x + 4} 4 L${x + 36} 20 L${x + 4} 36 Z" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`).join("")}</svg>`;

/** Banner de acceso, 2:1 como los otros de Accesos (se exporta al doble). */
const htmlBanner = (fuentes) => `<!DOCTYPE html><html><head><style>${fuentes}
*{margin:0;box-sizing:border-box}
body{width:768px;height:384px;font-family:Inter,sans-serif}
.b{position:relative;width:768px;height:384px;overflow:hidden;background:linear-gradient(115deg,#48139C 0%,#7B1FA2 38%,#E32153 72%,#FFA102 100%)}
.blob1{position:absolute;width:420px;height:420px;border-radius:50%;right:-120px;bottom:-230px;background:#FFA102;opacity:.55;filter:blur(2px)}
.blob2{position:absolute;width:260px;height:260px;border-radius:50%;left:-90px;top:-120px;background:#fff;opacity:.08}
.aro{position:absolute;width:150px;height:150px;border-radius:50%;border:3px solid rgba(255,255,255,.28);right:228px;top:-48px}
.tri{position:absolute;left:52px;bottom:34px;opacity:.55}
.txt{position:absolute;left:52px;top:58px;color:#fff}
.pill{display:inline-block;border:2px solid rgba(255,255,255,.85);border-radius:100px;padding:6px 14px 7px;font-size:14px;font-weight:700;letter-spacing:.14em}
.t1{margin-top:16px;font-size:50px;font-weight:800;letter-spacing:-1.2px;line-height:1}
.t2{margin-top:2px;font-size:132px;font-weight:900;letter-spacing:-5px;line-height:.92;color:#FFD23F}
.hojas{position:absolute;right:64px;top:64px;width:210px;height:258px}
.hoja{position:absolute;width:170px;height:224px;border-radius:14px;background:#fff;box-shadow:0 14px 30px rgba(40,0,80,.28)}
.h1{right:0;top:0;transform:rotate(8deg);background:#FFE0EC}
.h2{left:0;top:26px;transform:rotate(-6deg);padding:22px 18px}
.barra{height:16px;border-radius:8px;background:linear-gradient(90deg,#FFA102,#E32153);width:70%}
.fila{display:flex;align-items:center;gap:10px;margin-top:20px}
.check{width:20px;height:20px;border-radius:50%;background:#48139C;flex:none;display:grid;place-items:center}
.check svg{width:12px;height:12px}
.linea{height:9px;border-radius:5px;background:#E4E0EE;flex:1}
</style></head><body><div class="b">
<div class="blob1"></div><div class="blob2"></div><div class="aro"></div>
<div class="tri">${TRIANGULOS("#fff")}</div>
<div class="txt"><div class="pill">MODO SECUNDARIA</div><div class="t1">Planificación</div><div class="t2">2027</div></div>
<div class="hojas"><div class="hoja h1"></div><div class="hoja h2"><div class="barra"></div>
${[1, 0.8, 0.9, 0.65].map((w) => `<div class="fila"><div class="check"><svg viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2 5 8.5l4.5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="linea" style="flex:0 0 ${Math.round(w * 92)}px"></div></div>`).join("")}
</div></div>
</div></body></html>`;

/** Tapa provisoria de documento, 212 × 300 como las del Campus (se exporta al doble). */
const htmlTapa = (fuentes, t) => `<!DOCTYPE html><html><head><style>${fuentes}
*{margin:0;box-sizing:border-box}
body{width:212px;height:300px;font-family:Inter,sans-serif}
.c{width:212px;height:300px;background:#fff;display:flex;flex-direction:column;overflow:hidden;border:1px solid #E3E1EA}
.top{position:relative;flex:0 0 196px;background:${t.fondo};color:#fff;padding:18px 16px;display:flex;flex-direction:column}
.k{font-size:8px;font-weight:700;letter-spacing:.16em;opacity:.9}
.a{margin-top:auto;font-size:11px;font-weight:700;opacity:.92}
.t{margin-top:4px;font-size:18px;font-weight:800;line-height:1.08;letter-spacing:-.3px}
.tri{position:absolute;right:12px;top:14px;transform:scale(.42);transform-origin:top right;opacity:.6}
.bot{flex:1;padding:12px 16px;display:flex;flex-direction:column;justify-content:space-between}
.ms{font-size:9px;font-weight:800;letter-spacing:.08em;color:#494963}
.ms b{color:#fff;background:#FFA102;padding:1px 4px;border-radius:3px;margin-right:3px}
.pie{font-size:7px;color:#7A7A7A;letter-spacing:.04em}
</style></head><body><div class="c">
<div class="top"><div class="k">PLANIFICACIÓN 2027</div><div class="tri">${TRIANGULOS("#fff")}</div><div class="a">${t.antetitulo}</div><div class="t">${t.titulo}</div></div>
<div class="bot"><div class="ms"><b>MODO</b>SECUNDARIA</div><div class="pie">Ministerio de Educación · Santa Fe</div></div>
</div></body></html>`;

async function generarImagenes(navegador) {
  const fuentes = await fuenteInterDataUrl();
  const pagina = await navegador.newPage({ deviceScaleFactor: 2 });
  const exportar = async (html, ancho, alto, archivo) => {
    await pagina.setViewportSize({ width: ancho, height: alto });
    await pagina.setContent(html, { waitUntil: "load" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.screenshot({ path: path.join(DIR.img, archivo), clip: { x: 0, y: 0, width: ancho, height: alto } });
  };
  await exportar(htmlBanner(fuentes), 768, 384, "banner_planificacion_2027.png");
  for (const grupo of PLANIFICACION_2027.grupos)
    for (const doc of grupo.documentos) await exportar(htmlTapa(fuentes, doc.tapa), 212, 300, doc.tapa.archivo);
  await pagina.close();
}

/* ----------------------------------------------------------------- HTML */

// Lo que hacían los scripts de Elementor y hace falta en una copia estática:
// cambiar de pestaña y mantener el estado del acordeón. El encabezado es
// ficticio (ver encabezadoFicticio), así que el menú no tiene script.
const SCRIPT = `<script>(function(){
document.querySelectorAll('.e-n-tabs').forEach(function(tabs){
  var btns=tabs.querySelectorAll(':scope>.e-n-tabs-heading>.e-n-tab-title');
  btns.forEach(function(btn){btn.addEventListener('click',function(){
    tabs.classList.add('e-activated');
    btns.forEach(function(b){var on=b===btn;b.setAttribute('aria-selected',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');
      var p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.classList.toggle('e-active',on);});
  });});
});
document.querySelectorAll('details.e-n-accordion-item').forEach(function(d){d.addEventListener('toggle',function(){
  var s=d.querySelector(':scope>summary');if(s)s.setAttribute('aria-expanded',d.open?'true':'false');
});});
})();</script>`;
// El pie siempre al fondo de la pantalla, aunque el contenido sea corto
// (por ejemplo, una pestaña con los acordeones cerrados o una pantalla alta):
// el cuerpo ocupa al menos el alto de la ventana y el contenido se estira.
// Entre 1025 y 1200 px el Campus pega todo al borde (el contenido mide 1140 px
// y los contenedores no tienen margen lateral): ahí el contenido deja 30 px
// por lado, como en tableta. Desde 1200 px no cambia nada.
const ESTILO = `body{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh}
body>.elementor-location-single{flex:1 0 auto}
[data-elementor-type="header"],[data-elementor-type="header"] *,.elementor-widget-ucaddon_ajax_search,.elementor-widget-ucaddon_ajax_search *{pointer-events:none}
@media (min-width:1025px){body .elementor .e-con-boxed.e-parent>.e-con-inner{max-width:min(var(--content-width),calc(100% - 60px))}}`;
// «Volver» (ver sumarVolver): el botón de «Descargar PDF» sin borde ni fondo,
// alineado a la izquierda y separado de lo que sigue. Lo usan las dos
// páginas internas.
const V = "body .elementor .elementor-element.campus-actual-volver";
const ESTILO_VOLVER = `${V}{width:100%;margin-bottom:24px;margin-block-end:24px}.campus-actual-volver .elementor-button-wrapper{text-align:left}
${V} .elementor-button,${V} .elementor-button:hover,${V} .elementor-button:focus{background-color:transparent;border:0;padding:0;width:auto;color:#E32153;fill:#E32153}
${V} .elementor-button:hover svg,${V} .elementor-button:focus svg{fill:#E32153}
${V} .elementor-button:hover .elementor-button-text{text-decoration:underline;text-underline-offset:3px}
${V} .elementor-button{font-family:Inter,sans-serif;font-size:.9rem;font-weight:500;line-height:1}${V} .elementor-button-content-wrapper{gap:10px}`;
// Selector con más peso que el de Elementor para un elemento por su id
// (Elementor usa «.elementor-<página> .elementor-element.elementor-element-<id>»).
const E = (id) => `body .elementor .elementor-element.elementor-element-${id}`;
// Filas de documento (tapa, título y «Descargar PDF»): el botón no se parte en
// dos líneas ni se achica cuando el título es largo; en celular, tapa, título
// y botón van uno debajo del otro y centrados, sea cual sea el largo del
// título. «Volver» es un clon del mismo botón y queda afuera de estas reglas.
const filasDocumento = ({ fila, titulo, columnaBoton, boton }) => `${E(columnaBoton)}{flex-shrink:0}
${E(boton)}:not(.campus-actual-volver) .elementor-button{white-space:nowrap}
@media (max-width:767px){${E(fila)}{flex-direction:column;align-items:center}${E(titulo)}{width:100%}${E(boton)}:not(.campus-actual-volver) .elementor-button-wrapper{text-align:center}}`;
// Modo Secundaria: en tableta, la introducción va antes de los accesos, como
// en celular y escritorio (en el Campus, el contenedor de los accesos tiene
// «Orden: primero» solo en tableta), y los accesos dejan el mismo margen que
// la introducción en vez de ir de borde a borde. La sección es un contenedor
// interno, así que también necesita el margen de 30 px entre 1025 y 1200 px.
const ESTILO_MODO = `@media (max-width:1024px){${E("20ae5f8d")}{--order:0;order:0}}
@media (min-width:1025px){${E("dc690a3")}>.e-con-inner{max-width:min(var(--content-width),calc(100% - 60px))}}
@media (min-width:768px) and (max-width:1024px){${E("20ae5f8d")}{--padding-left:30px;--padding-right:30px;padding-left:30px;padding-right:30px}}`;
// Solo en Planificación 2027, equivalentes a ajustes de los widgets en
// Elementor: la tapa no se achica con títulos largos; la bajada va a la
// izquierda también en tableta, alineada con el título; el segundo grupo se
// separa del primero; el título de cada grupo es una pestaña única, que no se
// cliquea y que baja a otra línea si no entra (Pestañas anidadas ›
// «Desplazamiento horizontal»: no); la tapa chiquita va a la izquierda del
// título de cada acordeón.
const ESTILO_PLANIFICACION = `.elementor-element-b7835c5{flex-shrink:0}
${E("c17ecc4")},${E("c17ecc4")} .elementor-heading-title{text-align:left}
.elementor-element-9abf152+.elementor-element-9abf152{margin-top:24px}
.elementor-element-9abf152 .e-n-tab-title{pointer-events:none;cursor:default;min-width:0;flex-shrink:1;white-space:normal}
.elementor-element-9abf152 .e-n-tab-title-text{white-space:normal}
.elementor-element-9abf152 .e-n-accordion-item-title-header{display:flex;align-items:center;gap:14px}
.campus-actual-tapa-icono{flex:none;display:block;width:30px;height:auto;aspect-ratio:212/300;border:1px solid #E3E1EA;border-radius:2px}
@media (max-width:767px){.elementor-element-9abf152 .e-n-tabs-heading{flex-wrap:wrap;overflow-x:visible}}
${filasDocumento({ fila: "7ec196b", titulo: "5985946", columnaBoton: "bdccdd6", boton: "2df8283" })}`;
// Solo en el Plan de Matemática: «Volver» va arriba a la izquierda de la
// portada, en el aire que ya tiene sobre la imagen (en escritorio la portada
// baja 20 px para que no quede pegado a la foto; en celular, donde la portada
// es una columna, queda primero); en tableta y celular la foto no se
// estira al alto de «Material Educativo» (si no, asoma el fondo del recuadro
// debajo); en celular las pestañas bajan de línea en vez de cortarse; la tapa
// del documento nuevo no se achica con su título largo.
const P = "body .elementor .elementor-element.elementor-element-7f4a2ec3";
const ESTILO_PLAN = `@media (min-width:768px){${P}>.e-con-inner{position:relative}${P} .elementor-element.campus-actual-volver{position:absolute;top:20px;left:0;width:auto;margin:0}}
@media (min-width:1025px){${P}>.e-con-inner{padding-top:20px}}
@media (max-width:1024px){${E("4595016f")}{align-self:center;--min-height:0px;min-height:0}}
@media (max-width:767px){${E("55002c0")} .e-n-tabs-heading{flex-wrap:wrap;overflow-x:visible}}
.elementor-element-994a9d7{flex-shrink:0}
${filasDocumento({ fila: "170096f", titulo: "05874e6", columnaBoton: "a745612", boton: "9c7b653" })}`;

/** Limpieza común: lo que sin los scripts del sitio quedaría oculto o roto. */
function limpiar(RUTA_MODO) {
  /**
   * Encabezado ficticio: se ve como el del Campus pero no navega ni trae el
   * contenido del menú. Sin enlaces, sin submenús (el desplegable de
   * Programas y el menú de celular completos), y la búsqueda solo de muestra.
   * Las tres rayitas de celular quedan visibles pero no abren nada.
   */
  function encabezadoFicticio() {
    const encabezado = document.querySelector('[data-elementor-type="header"]');
    if (!encabezado) throw new Error("No encontré el encabezado");
    encabezado.querySelectorAll("ul.sub-menu, nav.elementor-nav-menu--dropdown").forEach((n) => n.remove());
    // Flechita de «Programas», como se ve en el Campus (la agrega SmartMenus).
    const flecha = '<span class="sub-arrow"><svg aria-hidden="true" class="e-font-icon-svg e-fas-caret-down" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path d="M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z"></path></svg></span>';
    encabezado.querySelectorAll("li.menu-item-has-children > a").forEach((a) => {
      a.classList.add("has-submenu");
      if (!a.querySelector(".sub-arrow")) a.insertAdjacentHTML("beforeend", flecha);
    });
    const busquedas = [encabezado, ...document.querySelectorAll(".elementor-widget-ucaddon_ajax_search")];
    for (const zona of busquedas) {
      zona.querySelectorAll("a[href]").forEach((a) => a.removeAttribute("href"));
      zona.querySelectorAll("input, button, [tabindex]").forEach((c) => {
        c.setAttribute("tabindex", "-1");
        if (c.tagName === "INPUT") c.setAttribute("readonly", "");
      });
      zona.querySelectorAll("form").forEach((f) => f.removeAttribute("action"));
    }
    encabezado.querySelectorAll(".elementor-menu-toggle").forEach((t) => {
      t.removeAttribute("aria-controls");
      t.setAttribute("aria-hidden", "true");
    });
  }

  document.querySelectorAll(".elementor-invisible").forEach((e) => e.classList.remove("elementor-invisible"));
  document.querySelectorAll('link[rel="alternate"],link[rel="canonical"],link[rel="shortlink"],link[rel="dns-prefetch"],link[rel="profile"],link[rel="https://api.w.org/"],link[rel="EditURI"],meta[name="generator"]').forEach((e) => e.remove());
  document.querySelectorAll('[id^="ea11y"]:not(link), .ea11y-skip-to-content-link, .ea11y-skip-to-content-backdrop').forEach((e) => e.remove());
  const robots = document.createElement("meta");
  robots.name = "robots";
  robots.content = "noindex, nofollow";
  document.head.prepend(robots);
  encabezadoFicticio();
  document.querySelectorAll("a[href]").forEach((a) => {
    if (/^https:\/\/campuseducativo\.santafe\.edu\.ar\/programas\/modo-secundaria\/?$/.test(a.getAttribute("href"))) a.setAttribute("href", RUTA_MODO);
  });
}

/** Modo Secundaria: el banner nuevo ocupa el lugar del título «ACCESOS» en la grilla. */
function sumarBanner({ BANNER, ruta }) {
  const titulo = document.querySelector('[data-id="24796d1f"]');
  const modelo = document.querySelector('[data-id="13b1623f"]');
  if (!titulo || !modelo) throw new Error("No encontré la grilla de Accesos");
  const nuevo = modelo.cloneNode(true);
  const enlace = nuevo.querySelector("a");
  enlace.setAttribute("href", ruta);
  enlace.removeAttribute("target"); // página interna de Modo Secundaria: misma pestaña
  const img = nuevo.querySelector("img");
  img.setAttribute("src", BANNER);
  img.removeAttribute("srcset");
  img.removeAttribute("sizes");
  img.setAttribute("alt", "Planificación 2027");
  img.setAttribute("width", "768");
  img.setAttribute("height", "384");
  img.classList.forEach((c) => c.startsWith("wp-image-") && img.classList.remove(c));
  titulo.replaceWith(nuevo);

  // En la réplica solo funciona el banner nuevo: los otros accesos quedan sin
  // enlace ni el efecto de subir al pasar el mouse, para que nadie salga al
  // Campus real creyendo que sigue en la maqueta.
  const grilla = nuevo.parentElement;
  grilla.querySelectorAll(":scope > .elementor-widget-image").forEach((w) => {
    if (w === nuevo) return;
    const a = w.querySelector("a[href]");
    if (a) {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      a.style.cursor = "default";
    }
    w.querySelectorAll(".elementor-animation-float").forEach((i) => i.classList.remove("elementor-animation-float"));
  });
}

/** Modo Secundaria en la maqueta: solo la primera sección (logo, introducción y Accesos). */
function soloPrimeraSeccion() {
  const contenido = document.querySelector('[data-elementor-type="wp-page"]');
  const primera = contenido?.querySelector(':scope > [data-id="25c0cd7e"]');
  if (!primera) throw new Error("No encontré la primera sección de Modo Secundaria");
  [...contenido.children].forEach((hijo) => hijo !== primera && hijo.remove());
}

/**
 * «Volver»: el Campus no tiene botón para volver en sus páginas internas (solo
 * el menú). Se suma con el mismo widget de botón que «Descargar PDF» (`modelo`),
 * con flecha, justo antes de `antes`. Va antes de los demás pasos, mientras el
 * modelo sigue en la página.
 */
function sumarVolver({ modelo, antes, ruta, texto }) {
  const original = document.querySelector(`[data-id="${modelo}"]`);
  const referencia = document.querySelector(antes);
  if (!original || !referencia) throw new Error(`No encontré dónde poner «${texto}»`);
  const volver = original.cloneNode(true);
  // Sin data-id, para que los otros pasos no lo confundan con el original (los
  // estilos de Elementor van por la clase elementor-element-…, que se queda).
  volver.removeAttribute("data-id");
  volver.removeAttribute("data-ce-share");
  volver.classList.remove("elementor-align-right", "elementor-mobile-align-left", "elementor-widget-mobile__width-inherit");
  volver.classList.add("campus-actual-volver");
  const enlace = volver.querySelector("a.elementor-button");
  enlace.setAttribute("href", ruta);
  enlace.removeAttribute("target");
  enlace.removeAttribute("download");
  enlace.querySelector(".elementor-button-text").textContent = texto;
  enlace.querySelector(".elementor-button-icon").innerHTML = '<svg aria-hidden="true" class="e-font-icon-svg e-fas-arrow-left" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.2 288 416 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-306.7 0L214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"></path></svg>';
  referencia.parentElement.insertBefore(volver, referencia);
}

/** Planificación 2027: deja solo el bloque del Plan de Matemática y lo rellena. */
function armarPlanificacion({ C, RUTA }) {
  const $ = (sel, raiz = document) => {
    const n = raiz.querySelector(sel);
    if (!n) throw new Error(`No encontré ${sel}`);
    return n;
  };
  const textoDe = (nodo, texto) => { nodo.textContent = texto; };

  document.title = `${C.titulo} – Campus Educativo`;
  textoDe($(".elementor-widget-theme-page-title .elementor-heading-title"), C.titulo);

  // Modelos, antes de sacar los bloques donde están.
  const subtitulo = [...document.querySelectorAll(".elementor-widget-heading")].find((w) => w.textContent.trim().startsWith("1) Fortalecer"));
  if (!subtitulo) throw new Error("No encontré el subtítulo modelo");
  const modelos = {
    acordeon: $('[data-id="e0b10a9"]').cloneNode(true),
    filaDocumento: $('[data-id="7ec196b"]').cloneNode(true),
    lista: $('[data-id="443e118"]').cloneNode(true),
    filaLista: $('[data-id="278187e"]').cloneNode(true),
    filaEnlace: $('[data-id="95571d7"]').cloneNode(true),
    subtitulo: subtitulo.cloneNode(true),
    iconoDescarga: $('[data-id="2df8283"] .elementor-button-icon svg').cloneNode(true),
  };

  const contenido = $('[data-elementor-type="wp-page"]');
  const bloque = $('[data-id="aaf4ab3"]', contenido);
  [...contenido.children].forEach((hijo) => hijo !== bloque && hijo.remove());

  const titulo = $("h2.ue-text", $('[data-id="91ebc95"]', bloque));
  textoDe($(".ue_beginning_text", titulo), C.tituloInicio);
  textoDe($(".ue_gradient_text", titulo), C.tituloDegrade);
  textoDe($('[data-id="c17ecc4"] .elementor-heading-title', bloque), C.bajada);

  let secuencia = 0;

  const filaDocumento = (doc) => {
    const fila = modelos.filaDocumento.cloneNode(true);
    fila.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", doc.url));
    const img = $("img", fila);
    img.setAttribute("src", `${RUTA}/assets/img/${doc.tapa.archivo}`);
    ["srcset", "sizes", "loading", "decoding"].forEach((a) => img.removeAttribute(a));
    img.setAttribute("alt", "");
    img.setAttribute("width", "212");
    img.setAttribute("height", "300");
    img.classList.forEach((c) => c.startsWith("wp-image-") && img.classList.remove(c));
    textoDe($(".elementor-icon-box-title a", fila), doc.titulo);
    textoDe($(".elementor-icon-box-description", fila), doc.formato);
    return fila;
  };

  const listaDescargas = (doc) => {
    const lista = modelos.lista.cloneNode(true);
    ["id", "role", "aria-labelledby", "tabindex", "style"].forEach((a) => lista.removeAttribute(a));
    lista.classList.remove("e-active");
    lista.replaceChildren();
    for (const d of doc.descargas) {
      const fila = modelos.filaLista.cloneNode(true);
      fila.setAttribute("href", d.url);
      textoDe($(".elementor-icon-box-title span", fila), d.titulo);
      textoDe($(".elementor-icon-box-description", fila), d.formato);
      $(".elementor-widget-icon .elementor-icon svg", fila).replaceWith(modelos.iconoDescarga.cloneNode(true));
      lista.append(fila);
    }
    return lista;
  };

  const filaEnlace = (e) => {
    const fila = modelos.filaEnlace.cloneNode(true);
    fila.setAttribute("href", e.url);
    // Las páginas de la maqueta se abren en la misma pestaña, como el banner.
    if (e.url.startsWith("/")) fila.removeAttribute("target");
    textoDe($(".elementor-icon-box-title span", fila), e.titulo);
    textoDe($(".elementor-icon-box-description", fila), e.detalle);
    return fila;
  };

  /** Tapa chiquita, como ícono, a la izquierda del título del acordeón. */
  const tapaIcono = (doc) => {
    const img = document.createElement("img");
    img.className = "campus-actual-tapa-icono";
    img.setAttribute("src", `${RUTA}/assets/img/${doc.tapa.archivo}`);
    img.setAttribute("alt", "");
    img.setAttribute("width", "212");
    img.setAttribute("height", "300");
    return img;
  };

  // Un grupo debajo del otro, sin pestañas para cambiar: cada grupo es una
  // copia del widget de pestañas que deja una sola (la i-ésima, que trae su
  // ícono: hoja para Documentos generales, señalador para Articulación).
  const pestanas = $('[data-id="9abf152"]', bloque);
  const modeloPestanas = pestanas.cloneNode(true);
  let anterior = null;
  C.grupos.forEach((grupo, i) => {
    const widget = i === 0 ? pestanas : modeloPestanas.cloneNode(true);
    const panelDe = (b) => widget.querySelector(`[id="${b.getAttribute("aria-controls")}"]`);
    const botones = [...widget.querySelectorAll(".e-n-tabs-heading > .e-n-tab-title")];
    const boton = botones[i];
    if (!boton) throw new Error(`El widget de pestañas no tiene una pestaña ${i + 1}`);
    const panel = panelDe(boton);
    botones.forEach((b) => b !== boton && (panelDe(b)?.remove(), b.remove()));
    boton.setAttribute("aria-selected", "true");
    boton.setAttribute("tabindex", "-1");
    textoDe($(".e-n-tab-title-text", boton), grupo.titulo);
    panel.classList.add("e-active");
    panel.replaceChildren();

    // Todos los documentos cerrados: se ven los títulos de un vistazo y se
    // abren en una segunda instancia.
    const acordeon = modelos.acordeon.cloneNode(true);
    const modeloItem = $("details", acordeon);
    const contenedor = modeloItem.parentElement;
    contenedor.replaceChildren();
    grupo.documentos.forEach((doc, j) => {
      const item = modeloItem.cloneNode(true);
      const id = `e-n-accordion-item-2027${++secuencia}`;
      item.id = id;
      item.removeAttribute("open");
      const resumen = $("summary", item);
      resumen.setAttribute("aria-controls", id);
      resumen.setAttribute("aria-expanded", "false");
      resumen.setAttribute("data-accordion-index", String(j + 1));
      textoDe($(".e-n-accordion-item-title-text", item), doc.acordeon);
      $(".e-n-accordion-item-title-header", item).prepend(tapaIcono(doc));
      const region = $(':scope > [role="region"]', item);
      region.replaceChildren(filaDocumento(doc));
      if (doc.descargas?.length) {
        const sub = modelos.subtitulo.cloneNode(true);
        textoDe($(".elementor-heading-title", sub), doc.descargasTitulo);
        region.append(sub, listaDescargas(doc));
      }
      contenedor.append(item);
    });
    panel.append(acordeon);
    (grupo.enlaces ?? []).forEach((e) => panel.append(filaEnlace(e)));

    if (anterior) anterior.after(widget);
    anterior = widget;
  });
}

/**
 * Plan Provincial de Matemática: la portada (con «Material Educativo») y la
 * tarjeta del nivel donde se suma el documento, con el documento agregado en
 * su acordeón. Los otros niveles se sacan para que la maqueta no maree, y nada
 * lleva al Campus real.
 */
function armarPlanMatematica({ P, RUTA }) {
  const $ = (sel, raiz = document) => {
    const n = raiz.querySelector(sel);
    if (!n) throw new Error(`No encontré ${sel}`);
    return n;
  };
  const textoDe = (nodo, texto) => { nodo.textContent = texto; };

  const contenido = $('[data-elementor-type="wp-page"]');
  const portada = $(':scope > [data-id="7f4a2ec3"]', contenido);
  const niveles = $(':scope > [data-id="7ce307dd"]', contenido);
  [...contenido.children].forEach((hijo) => hijo !== portada && hijo !== niveles && hijo.remove());
  const nivel = $(`#${P.nivel}`, niveles);
  nivel.parentElement.querySelectorAll(":scope > .elementor-widget-template").forEach((t) => t !== nivel && t.remove());

  // El documento, en el acordeón pedido (abierto, como lo muestra el Campus),
  // después de los que ya están, clonando la fila del último.
  const item = [...nivel.querySelectorAll("details.e-n-accordion-item")].find((d) => d.querySelector(".e-n-accordion-item-title-text")?.textContent.trim() === P.acordeon);
  if (!item) throw new Error(`No encontré el acordeón «${P.acordeon}»`);
  item.setAttribute("open", "");
  $(":scope > summary", item).setAttribute("aria-expanded", "true");
  const region = $(':scope > [role="region"]', item);
  const doc = P.documento;
  const fila = region.lastElementChild.cloneNode(true);
  fila.querySelectorAll("a[href]").forEach((a) => {
    a.setAttribute("href", doc.url);
    a.removeAttribute("target");
  });
  fila.querySelectorAll("[data-ce-share]").forEach((n) => n.removeAttribute("data-ce-share"));
  const img = $("img", fila);
  img.setAttribute("src", `${RUTA}/assets/img/${doc.tapa.archivo}`);
  ["srcset", "sizes", "loading", "decoding"].forEach((a) => img.removeAttribute(a));
  img.setAttribute("alt", "");
  img.classList.forEach((c) => c.startsWith("wp-image-") && img.classList.remove(c));
  textoDe($(".elementor-icon-box-title a", fila), doc.titulo);
  textoDe($(".elementor-icon-box-description", fila), doc.formato);
  region.append(fila);

  // Sin salidas al Campus real: los otros niveles de «Material Educativo» y
  // los enlaces del resto del contenido quedan de muestra.
  for (const a of contenido.querySelectorAll("a[href]")) {
    if (fila.contains(a) || a.closest(".campus-actual-volver") || a.getAttribute("href") === `#${P.nivel}`) continue;
    a.removeAttribute("href");
    a.removeAttribute("target");
    a.setAttribute("aria-disabled", "true");
    a.style.cursor = "default";
  }
}

/* ---------------------------------------------------------------- Armado */

const navegador = await chromium.launch();
try {
  const traerPagina = async (url) => {
    const html = (await (await traer(url)).text())
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "");
    return copiarCss(html, url);
  };
  const htmlModo = await traerPagina(PAGINAS.modo);
  const htmlPlan = await traerPagina(PAGINAS.plan);
  await generarImagenes(navegador);

  // DOM sin red: solo se edita y se vuelve a escribir.
  const contexto = await navegador.newContext();
  await contexto.route("**/*", (r) => r.abort());
  const editar = async (html, pasos, estiloExtra = "") => {
    const pagina = await contexto.newPage();
    await pagina.setContent(html, { waitUntil: "domcontentloaded" });
    await pagina.evaluate(limpiar, RUTA_MODO);
    for (const [fn, arg] of pasos) await pagina.evaluate(fn, arg);
    await pagina.evaluate(({ script, estilo }) => {
      document.head.insertAdjacentHTML("beforeend", estilo);
      document.body.insertAdjacentHTML("beforeend", script);
    }, { script: SCRIPT, estilo: `<style id="campus-actual-replica">${ESTILO}\n${estiloExtra}</style>` });
    const salida = await pagina.content();
    await pagina.close();
    return salida;
  };

  const salidas = [
    [RUTA_MODO, await editar(htmlModo, [[sumarBanner, { BANNER, ruta: PLANIFICACION_2027.ruta }], [soloPrimeraSeccion]], ESTILO_MODO)],
    [PLANIFICACION_2027.ruta, await editar(htmlModo, [
      [sumarVolver, { modelo: "2df8283", antes: '[data-id="91ebc95"]', ruta: RUTA_MODO, texto: "Volver a Modo Secundaria" }],
      [armarPlanificacion, { C: PLANIFICACION_2027, RUTA }],
    ], `${ESTILO_VOLVER}\n${ESTILO_PLANIFICACION}`)],
    [PLAN_MATEMATICA.ruta, await editar(htmlPlan, [
      [sumarVolver, { modelo: "9c7b653", antes: '[data-id="7f4a2ec3"] > .e-con-inner > [data-id="4595016f"]', ruta: PLANIFICACION_2027.ruta, texto: "Volver a Planificación 2027" }],
      [armarPlanMatematica, { P: PLAN_MATEMATICA, RUTA }],
    ], `${ESTILO_VOLVER}\n${ESTILO_PLAN}`)],
  ];
  for (const [ruta, html] of salidas) {
    const carpeta = path.join(SALIDA, path.relative(RUTA, ruta));
    await mkdir(carpeta, { recursive: true });
    await writeFile(path.join(carpeta, "index.html"), html);
    console.log(`${ruta} (${Math.round(html.length / 1024)} KB)`);
  }
} finally {
  await navegador.close();
}
