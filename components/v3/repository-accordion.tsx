"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, Download, ExternalLink, Eye, FileText, Minus, Plus } from "lucide-react";
import { SolidAreaArrow } from "@/components/v3/area-nav-link";
import { ShareResourceButton } from "@/components/v3/share-resource-button";
import { TarjetasPortada } from "@/components/v3/tarjetas-portada";
import type { ItinerarioFile } from "@/lib/itinerarios-data";
import { colorSobreArea, colorTextoArea } from "@/lib/color-texto";
import { bajadaSecuencia } from "@/lib/contenidos-secuencias";

/**
 * Piezas presentacionales compartidas por los repositorios de materiales
 * (Materiales por ciclo e Itinerarios Didácticos): misma fila de material
 * con Descargar/Compartir, mismo acordeón por color de grupo y mismo
 * criterio de estado "Próximamente". Extraídas de lo que ya resolvía
 * `CycleRepository` para no duplicar esa lógica en Itinerarios.
 */

export function RepositoryMaterialRow({
  label,
  file,
  color,
}: {
  label?: string;
  file: ItinerarioFile;
  color: string;
}) {
  // Por defecto, descarga. "ver" (visor de Drive, Plan de Matemática): no se
  // promete una descarga que el enlace no hace. "abrir": una página (las
  // formaciones del Plan), con el ícono de formación de todo el sitio.
  const ver = file.accion === "ver";
  const abrir = file.accion === "abrir";
  const accionLabel = ver ? "Ver documento" : abrir ? "Abrir" : "Descargar";
  const meta = [file.formato ?? (abrir ? null : "PDF"), file.paginas ? `${file.paginas} páginas` : null, file.size]
    .filter(Boolean)
    .join(" · ");
  const Icono = abrir ? Bookmark : FileText;
  const IconoAccion = ver ? Eye : abrir ? ExternalLink : Download;
  // Secuencias con contenidos (mockup de Cami, 2026-12-04): el título es el
  // de la secuencia (sin comillas), la bajada son sus ejes y una breve
  // descripción, y «Ver más contenidos» despliega acá mismo (no popup) la
  // portada con cada eje y sus contenidos.
  const contenidos = file.contenidos;
  const titulo = (contenidos?.secuencia ?? file.nombre).replace(/["“”]/g, "");
  const bajada = contenidos ? bajadaSecuencia(contenidos) : file.descripcion;
  const [abierto, setAbierto] = useState(false);
  const filaRef = useRef<HTMLElement>(null);
  const desplegar = () => {
    const abrir = !abierto;
    setAbierto(abrir);
    // Al abrir, si la portada y los contenidos quedan abajo de la pantalla,
    // la fila se trae a la vista (sin saltar si ya se ven).
    if (abrir) requestAnimationFrame(() => requestAnimationFrame(() => filaRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })));
  };
  const panelId = `contenidos-${file.url.replace(/[^a-z0-9]/gi, "").slice(-24)}`;
  const estiloArea = {
    ["--area" as string]: color,
    ["--area-texto" as string]: colorTextoArea(color),
    ["--area-sobre" as string]: colorSobreArea(color),
  };

  const texto = (
    <a
      href={file.url}
      target="_blank"
      rel="noopener noreferrer"
      download={ver || abrir ? undefined : true}
      aria-label={`${accionLabel} ${titulo}`}
      // max-w-[30rem]: en pantallas anchas el título y la bajada no se
      // estiran de punta a punta (pedido de Agus, 2026-12-05).
      className="flex min-w-0 max-w-[30rem] items-start gap-3"
    >
      <Icono className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        {label ? (
          <span className="block text-[9px] font-bold uppercase leading-none tracking-[.15em] sm:text-[10px]" style={{ color: colorTextoArea(color) }}>
            {label}
          </span>
        ) : null}
        <span className={`block text-[15px] font-medium leading-snug text-[#494963] text-pretty sm:text-[17px] ${label ? "mt-1.5" : ""}`}>{titulo}</span>
        {bajada ? (
          <span className={`mt-1 block text-sm font-medium leading-relaxed text-pretty ${contenidos ? "text-[#494963]/80" : "text-[#494963]/60"}`}>{bajada}</span>
        ) : null}
        {meta ? <span className="mt-1 block text-xs text-[#494963]/42 sm:text-sm">{meta}</span> : null}
      </span>
    </a>
  );

  if (contenidos) {
    return (
      // Se mide la fila y no la pantalla (@container): en tablet y escritorio
      // chico el repositorio es angosto. Con lugar, Descargar y Compartir a
      // la derecha, al borde de la fila (mockup); el texto, en su columna
      // de 30rem. Si no hay lugar, debajo del texto, alineados con él. Descargar relleno del color del área, con su texto (blanco,
      // o el tono oscuro del área en las claras), y Compartir en su círculo.
      <article ref={filaRef} className="@container/fila min-w-0 px-4 py-4 transition-colors hover:bg-[#494963]/[.025] sm:px-7 sm:py-5" style={estiloArea}>
        <div className="grid grid-cols-1 gap-3 @min-[520px]/fila:grid-cols-[minmax(0,1fr)_auto] @min-[520px]/fila:items-start @min-[520px]/fila:gap-6">
          {texto}
          <div className="flex items-center gap-2 pl-7 @min-[520px]/fila:pl-0">
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              download={ver || abrir ? undefined : true}
              aria-label={`${accionLabel} ${titulo}`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[9px] bg-[var(--area)] px-4 text-sm font-semibold text-[var(--area-sobre)] transition-[filter] duration-150 hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#494963]"
            >
              <IconoAccion className="h-4 w-4 shrink-0" aria-hidden="true" />
              {accionLabel}
            </a>
            <ShareResourceButton title={titulo} url={file.url} />
          </div>
        </div>

        <div className="pl-7">
          {/* Texto con + / −, sin caja (pedido de Agus: menos contenedores). */}
          <button
            type="button"
            onClick={desplegar}
            aria-expanded={abierto}
            aria-controls={panelId}
            className="mt-3 inline-flex items-center gap-1.5 rounded-[6px] py-1 text-[13px] font-semibold text-[var(--area-texto)] transition-opacity duration-150 hover:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#494963]"
          >
            {abierto ? <Minus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" /> : <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
            {abierto ? "Ver menos contenidos" : "Ver más contenidos"}
          </button>
          {abierto ? (
            // Sin caja (menos contenedores): la portada arriba a la izquierda
            // y, al lado, cada eje con sus contenidos. Si la fila es angosta,
            // la portada arriba.
            <div id={panelId} className="mt-4 pb-1">
              <div className="flex flex-col gap-4 @min-[520px]/fila:flex-row @min-[520px]/fila:items-start @min-[520px]/fila:gap-6">
                {file.portada ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.portada} alt="" className="aspect-[212/300] w-24 shrink-0 rounded-[4px] object-cover shadow-[0_6px_16px_rgba(20,20,35,.14)] @min-[520px]/fila:w-[120px]" />
                ) : null}
                {/* Como el mockup de Cami: el eje en mayúsculas y negrita, en el
                   color del área, y sus contenidos con viñetas, en tinta, sin
                   cajas ni filetes. */}
                <div className="min-w-0 max-w-[34rem] flex-1 space-y-4">
                  {contenidos.ejes.map(({ eje, subeje, items }) => (
                    <section key={eje}>
                      <h5 className="text-sm font-bold uppercase leading-snug text-[var(--area-texto)]">{eje}</h5>
                      {/* Sub-eje en itálica debajo del eje, como en las portadas. */}
                      {subeje ? <p className="mt-0.5 text-sm italic leading-snug text-[#494963]/[.86]">{subeje}</p> : null}
                      {items?.length ? (
                        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#494963]/[.86] marker:text-[#494963]/60">
                          {items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : null}
                    </section>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    // grid-cols-[minmax(0,1fr)_auto] items-center ya desde mobile (antes
    // sm:grid-cols/sm:items-center): con una sola columna, Descargar/
    // Compartir caían en su propia fila abajo del título, flotando con
    // mucho espacio vacío a la derecha - mismo criterio que ResourceRow
    // (chips de EIB/Familias/Docentes/Marco General), que ya pone las
    // acciones al costado del texto desde mobile.
    <article
      className="group/material grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-[#494963]/[.025] sm:gap-5 sm:px-7 sm:py-5"
      style={estiloArea}
    >
      {texto}

      {/* Acciones al costado del texto ya desde mobile (ver grid del
         article). El botón de Descargar mantiene el ícono + fondo gris de
         mobile también en tablet; recién en desktop (xl) pasa a texto sin
         fondo. */}
      <div className="flex items-center justify-start gap-1 sm:shrink-0">
        <a
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          download={ver || abrir ? undefined : true}
          aria-label={`${accionLabel} ${titulo}`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#494963]/[.06] text-[var(--area-texto)] transition-colors hover:bg-[#494963]/[.12] hover:text-[#494963] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#494963] xl:w-auto xl:rounded-none xl:bg-transparent xl:px-2 xl:hover:bg-transparent"
        >
          <IconoAccion className="h-4 w-4 shrink-0" />
          <span className="hidden text-xs font-semibold xl:inline xl:text-sm">{accionLabel}</span>
        </a>
        <ShareResourceButton title={titulo} url={file.url} />
      </div>
    </article>
  );
}

/**
 * Los materiales con su tapa, como en el Campus (tarjetas compartidas con el
 * Plan y Modo Secundaria): tres por fila si el bloque tiene ancho, si no
 * filas con la tapa chica. Las páginas (formaciones) no tienen tapa: van
 * como filas.
 */
function MaterialesConTapa({ files, color, nivelTitulo }: { files: { label?: string; file: ItinerarioFile }[]; color: string; nivelTitulo?: "h3" | "h4" }) {
  return (
    <div className="px-4 py-5 sm:px-7">
      <TarjetasPortada
        color={color}
        nivelTitulo={nivelTitulo}
        items={files.map(({ label, file }, index) => ({
          id: `${file.url}-${index}`,
          rotulo: label,
          titulo: file.nombre,
          detalle: file.descripcion,
          meta: [file.formato ?? "PDF", file.paginas ? `${file.paginas} páginas` : null, file.size].filter(Boolean).join(" · "),
          portada: file.portada,
          descargar: file.accion ? undefined : file.url,
          ver: file.accion === "ver" ? file.url : undefined,
          contenidos: file.contenidos,
        }))}
      />
    </div>
  );
}

/**
 * Columna de materiales, opcionalmente encabezada por una etiqueta (p. ej. un
 * grado). Sin etiqueta, es solo una lista de filas separadas por línea.
 * `conPortadas`: los documentos van con su tapa (repositorios de las áreas y
 * del Plan, como en el Campus); las páginas siguen como filas.
 */
export function RepositoryFileGroup({
  label,
  files,
  color,
  conPortadas = false,
}: {
  label?: string;
  files: { label?: string; file: ItinerarioFile }[];
  color: string;
  conPortadas?: boolean;
}) {
  const tapas = conPortadas && files.length > 0 && files.every(({ file }) => file.accion !== "abrir");
  const filas = (
    <>
      {files.map(({ label: rowLabel, file }, index) => (
        <RepositoryMaterialRow key={`${file.url}-${index}`} label={rowLabel} file={file} color={color} />
      ))}
    </>
  );

  if (!label) {
    return tapas ? (
      <div className="border-b border-b-[#494963]/[.07] last:border-b-0">
        <MaterialesConTapa files={files} color={color} />
      </div>
    ) : (
      <div className="divide-y divide-[#494963]/[.07] border-b border-b-[#494963]/[.07] last:border-b-0">{filas}</div>
    );
  }

  return (
    // lg:grid-cols (no md:): a md (rail + aside ya ocupan buena parte del
    // ancho) la columna 9rem + 1fr dejaba apenas ~30px para el título del
    // archivo, partiéndolo en una palabra por línea. Apilado (label arriba,
    // contenido abajo, ancho completo) hasta que hay espacio real de sobra.
    // data-grado: la barra fija del ciclo lo usa para mostrar en qué grado
    // se está al bajar ("Docencia / Primer ciclo / 2do Grado").
    // El grado en su columna a la izquierda y los materiales en lista a la
    // derecha, como el mockup de Cami (2026-12-04). Se mide el repositorio
    // (@container) y no la pantalla: en tablet y escritorio chico es
    // angosto, y ahí el grado va arriba de sus materiales.
    <section data-grado={label} className="@container/grado border-b border-b-[#494963]/[.07] last:border-b-0">
      <div className="grid @min-[640px]/grado:grid-cols-[10rem_minmax(0,1fr)]">
        <header className="px-4 pt-4 sm:px-7 @min-[640px]/grado:py-5 @min-[640px]/grado:pr-3">
          {/* Más grande y en el color del área (antes text-base gris, igual
             que el título de cada material, y se perdía). */}
          <h3 className="whitespace-nowrap font-display text-xl font-semibold leading-tight" style={{ color: colorTextoArea(color) }}>{label}</h3>
        </header>
        {tapas ? (
          <div className="min-w-0 @min-[640px]/grado:border-l @min-[640px]/grado:border-[#494963]/[.07]">
            <MaterialesConTapa files={files} color={color} nivelTitulo="h4" />
          </div>
        ) : (
          <div className="divide-y divide-[#494963]/[.07] @min-[640px]/grado:border-l @min-[640px]/grado:border-[#494963]/[.07]">{filas}</div>
        )}
      </div>
    </section>
  );
}

const sizeClasses = {
  /** Nivel principal (áreas en Materiales por ciclo, categorías en Itinerarios). */
  lg: {
    button: "min-h-[78px] gap-2 px-4 py-4 sm:min-h-[88px] sm:gap-4 sm:px-7 sm:py-5",
    // Antes vacío: sin materiales, la categoría quedaba lisa/gris, sin
    // ninguna seña del color del área (como si fuera un bloque
    // deshabilitado cualquiera). Mismo tinte clarito que ya usan los
    // subgrupos anidados (sizeClasses.sm) en su estado de reposo.
    idleBg: "bg-[var(--area)]/[.07]",
    title: "font-display text-[1.4rem] font-medium leading-[1.05] tracking-[-.045em] sm:tracking-[-.035em] sm:text-[1.8rem]",
    description: "mt-1 text-xs font-medium leading-relaxed sm:text-sm",
    /** El título de primer nivel sí puede llevar el color del área. */
    titleTinted: true,
    /** Nivel principal con materiales: relleno sólido del color del área. */
    solidFill: true,
  },
  /** Nivel anidado (ciclos/subgrupos dentro de una categoría de Itinerarios).
   * Antes era un fondo gris casi blanco (#F7F7F9) con texto semibold -
   * quedaba tan sutil que se perdía justo debajo de la barra sólida de la
   * categoría. Ahora el fondo se tiñe con el color del área (mismo --area
   * que ya usa el estado "abierto" del nivel principal) y el texto toma ese
   * color, queda visualmente conectado a la categoría de arriba sin
   * gritar. Padding vertical simétrico (py, no pt/pb distintos) para que el
   * texto quede centrado dentro de la franja, no pegado abajo. Mismo
   * padding horizontal (px-4/sm:px-7) que el nivel principal, para que
   * "Primer Ciclo", "Segundo Ciclo", etc. queden alineados con el título de
   * arriba en vez de con un indent extra. */
  sm: {
    button: "min-h-[52px] gap-3 px-4 py-3 sm:px-7 sm:py-3.5",
    idleBg: "bg-[var(--area)]/[.07]",
    title: "font-display text-base font-semibold leading-tight sm:text-lg",
    description: "mt-0.5 text-[11px] font-medium leading-relaxed sm:text-xs",
    /** A diferencia de antes, el título sí lleva el color del área. */
    titleTinted: true,
    /** Nunca relleno sólido (aunque ahora sea colapsable como el nivel
     * principal): tiene que seguir leyéndose como un nivel anidado, no
     * confundirse con Docencia/Estudiantes de arriba. */
    solidFill: false,
  },
} as const;

export function RepositoryAccordionGroup({
  id,
  title,
  description,
  total,
  color,
  activeForeground,
  open,
  onToggle,
  size = "lg",
  /** false: sin botón ni toggle propio, el contenido siempre se muestra (lo
   * usan los niveles anidados de Itinerarios: al abrir el grupo grande ya se
   * ve todo adentro, sin un clic extra por ciclo/subgrupo). */
  collapsible = true,
  /** Sin materiales todavía: en vez de la flecha, "Próximamente", como en el
   * Campus (repositorios de las áreas). Apagado por defecto. */
  proximamente = false,
  /** Nivel anidado (ciclo/subgrupo de Itinerarios): abierto, su barra queda
   * fija arriba al scrollear, para no perderse entre muchos materiales
   * (pedido de Visuales Curricular, 2026-11-24). Es el nombre de la
   * categoría que lo contiene, que se antepone mientras la barra está fija
   * ("Docencia · Segundo ciclo"). */
  contextoFijo,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  total: number;
  color: string;
  /** Color de contraste para el nivel principal (lg) cuando tiene materiales:
   * ese nivel va con relleno sólido del color del área, así que hace falta un
   * texto garantizado legible sobre ese fondo. */
  activeForeground?: string;
  open?: boolean;
  onToggle?: () => void;
  size?: keyof typeof sizeClasses;
  collapsible?: boolean;
  proximamente?: boolean;
  contextoFijo?: string;
  children: ReactNode;
}) {
  const contentId = `repositorio-${id}`;
  const s = sizeClasses[size];
  const fg = activeForeground ?? "#fff";
  const isOpen = collapsible ? open ?? false : true;
  /** Nivel principal: relleno sólido del color del área solo mientras está
   * expandido (antes: apenas tenía materiales, estuviera abierto o no).
   * Cerrado, queda con el mismo tinte clarito que ya usan las categorías
   * sin contenido - el color pleno pasa a marcar "esto está abierto ahora",
   * no "esto tiene materiales". */
  const filled = s.solidFill && isOpen;

  // Barra fija: solo con el grupo abierto. «Pegada» = ya se separó del borde
  // de arriba de su grupo (está fija); ahí se pinta del color del área y
  // muestra dónde se está.
  const sectionRef = useRef<HTMLElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const fija = contextoFijo !== undefined && collapsible && isOpen;
  const [pegada, setPegada] = useState(false);
  // Grado que se está viendo debajo de la barra fija (el último cuyo bloque
  // ya pasó por debajo de ella).
  const [grado, setGrado] = useState<string | null>(null);
  useEffect(() => {
    if (!fija) {
      setPegada(false);
      setGrado(null);
      return;
    }
    const medir = () => {
      const grupo = sectionRef.current?.getBoundingClientRect();
      const barra = botonRef.current?.getBoundingClientRect();
      if (!grupo || !barra) return;
      setPegada(barra.top - grupo.top > 1);
      let actual: string | null = null;
      sectionRef.current?.querySelectorAll<HTMLElement>("[data-grado]").forEach((bloque) => {
        if (bloque.getBoundingClientRect().top <= barra.bottom + 1) actual = bloque.dataset.grado ?? null;
      });
      setGrado(actual);
    };
    medir();
    // El scroll es del contenido (escritorio) o de la página (celular): se
    // escucha en captura para enterarse de los dos.
    document.addEventListener("scroll", medir, { capture: true, passive: true });
    window.addEventListener("resize", medir);
    return () => {
      document.removeEventListener("scroll", medir, { capture: true });
      window.removeEventListener("resize", medir);
    };
  }, [fija]);

  // Cerrar desde la barra fija: al plegarse, el grupo quedaría arriba, fuera
  // de la vista; se lo vuelve a mostrar para no perder el lugar.
  // Al desplegar (categoría, ciclo o subgrupo), el grupo se lleva arriba de
  // la vista, para que su contenido no quede abajo, fuera de pantalla
  // (pedido de Agus, 2026-12-05). Doble rAF: primero se cierra el que estaba
  // abierto (uno a la vez) y recién después se mide dónde quedó este.
  const alternar = () => {
    const estabaPegada = pegada;
    const abriendo = !isOpen;
    onToggle?.();
    if (abriendo) {
      requestAnimationFrame(() => requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" })));
    } else if (estabaPegada) {
      requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "nearest" }));
    }
  };

  return (
    // Borde propio del color del área en el nivel principal (lg), como los
    // botones de área del rail - antes vivían todos juntos dentro de una
    // sola caja compartida con líneas grises entre uno y otro. El nivel
    // anidado (sm, "Primer ciclo"/"Segundo ciclo"/etc) no lleva ese borde
    // propio (ya vive adentro de esta misma caja), pero sí una línea
    // abajo del color del área (antes gris parejo, no distinguía de qué
    // área era) - sin ella, uno se pegaba directo con el siguiente sobre
    // el mismo fondo, sin ninguna separación visible entre los dos.
    // overflow-clip (no overflow-hidden) en el nivel principal: recorta igual
    // las esquinas, pero deja que la barra del nivel anidado quede fija al
    // scrollear (overflow-hidden la encerraba).
    <section
      ref={sectionRef}
      className={`[overflow-anchor:none] ${size === "lg" ? "overflow-clip rounded-[9px] border" : "border-b border-[var(--area)]/[.3] last:border-b-0"}`}
      style={{ ["--area" as string]: color, ...(size === "lg" ? { borderColor: color } : {}) }}
    >
      {collapsible ? (
        <button
          ref={botonRef}
          type="button"
          onClick={alternar}
          disabled={total === 0}
          aria-disabled={total === 0}
          aria-expanded={isOpen}
          aria-controls={contentId}
          // grid de 2 columnas, centrado contra TODA la tarjeta (título +
          // descripción), no solo contra el título - la flecha, chica y
          // sin caja (ver más abajo), queda centrada en el medio del
          // bloque completo, como un acordeón normal.
          className={`group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-left text-[#494963] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#494963] disabled:cursor-default disabled:hover:bg-transparent ${s.button} ${
            filled ? "hover:brightness-95" : isOpen ? (fija ? "sticky top-0 z-10 bg-[color-mix(in_srgb,var(--area)_6%,white)]" : "bg-[var(--area)]/[.06]") : `hover:bg-[var(--area)]/[.04] ${s.idleBg}`
          }`}
          // Fija («pegada»): franja en el color del área con letra blanca
          // (o la tinta en las áreas claras: el mismo activeForeground del
          // nivel principal), para que se lea como el encabezado del lugar
          // donde se está.
          style={{
            ["--area" as string]: color,
            backgroundColor: filled || pegada ? color : undefined,
            color: filled || pegada ? fg : undefined,
          }}
        >
          <span className="min-w-0">
            {/* Antes exigía total>0 para teñir el título: sin materiales
               quedaba en el gris neutro de siempre, igual que cualquier
               bloque deshabilitado. Con el fondo ya teñido (arriba), un
               título gris encima leía inconsistente, ahora el color se
               aplica siempre que no haya relleno sólido, con o sin
               contenido. */}
            <span className={`block text-balance ${s.title}`} style={!filled && !pegada && s.titleTinted ? { color: colorTextoArea(color) } : undefined}>
              {/* Fija: como la miga de pan de la franja de arriba
                 ("Docencia / Primer ciclo / 2do Grado"): los niveles
                 anteriores más suaves y el último pleno. En celular, sin la
                 categoría, para que entre en una línea. */}
              {pegada ? (
                <>
                  <span className="hidden font-medium opacity-75 sm:inline">{contextoFijo}</span>
                  <span className="mx-2 hidden font-normal opacity-45 sm:inline" aria-hidden="true">/</span>
                </>
              ) : null}
              {pegada && grado ? (
                <>
                  <span className="font-medium opacity-75">{title}</span>
                  <span className="mx-2 font-normal opacity-45" aria-hidden="true">/</span>
                  <span>{grado}</span>
                </>
              ) : (
                title
              )}
            </span>
            {description ? (
              <span className={`block ${s.description} ${filled ? "" : "text-[#494963]/65"}`} style={filled ? { color: fg, opacity: 0.75 } : undefined}>
                {description}
              </span>
            ) : null}
          </span>
          {/* Flecha sola, sin la caja de 40x40/32x32 que tenía antes (le
             robaba ancho al texto y no coincidía con el tamaño de la
             flecha de los botones de área) - mismo tamaño que ahí, rotada
             90° al abrir en vez de apuntar siempre a la derecha. */}
          {total ? (
            <span className={`inline-flex shrink-0 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} style={{ color: filled || pegada ? fg : color }} aria-hidden="true">
              <SolidAreaArrow />
            </span>
          ) : proximamente ? (
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[.14em] text-[#494963]/[.75] sm:text-xs">Próximamente</span>
          ) : null}
        </button>
      ) : (
        <div className={`grid w-full grid-cols-[minmax(0,1fr)_2.5rem] items-center text-left text-[#494963] ${s.button} ${s.idleBg}`} style={{ ["--area" as string]: color }}>
          <span className="min-w-0">
            <span className={`block text-balance ${s.title}`} style={s.titleTinted ? { color: colorTextoArea(color) } : undefined}>{title}</span>
            {description ? <span className={`block ${s.description} text-[#494963]/65`}>{description}</span> : null}
          </span>
        </div>
      )}

      {isOpen ? (
        <div id={contentId} className="border-t border-[#494963]/[.07] [overflow-anchor:none]">
          {children}
        </div>
      ) : null}
    </section>
  );
}
