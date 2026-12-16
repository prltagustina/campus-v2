"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, ChevronDown, BookOpen, Download, ArrowUpRight } from "lucide-react";
import type { Area } from "@/lib/areas-data";
import { contenidosLenguasExtranjeras, type ContenidosSecuencia } from "@/lib/contenidos-secuencias";
import {
  getItinerario,
  type ItinerarioGrado,
  type ItinerarioFile,
  type ItinerarioCategoria,
  type ItinerarioSubgrupo,
} from "@/lib/itinerarios-data";
import { areaNavForeground } from "@/components/v3/area-nav-link";
import { RepositoryAccordionGroup, RepositoryFileGroup } from "@/components/v3/repository-accordion";
import { PillTabs } from "@/components/v3/pill-tabs";
import { colorTextoArea } from "@/lib/color-texto";

interface MaterialesSectionProps {
  area: Area;
  artisticLanguage?: string;
}

type CategoriaRecurso = "secuencias" | "guias";

/* Idiomas disponibles para Lenguas Extranjeras - orden alfabético, pero Inglés se abre por defecto */
const idiomas = [
  { id: "aleman", name: "Alemán" },
  { id: "frances", name: "Francés" },
  { id: "ingles", name: "Inglés" },
  { id: "italiano", name: "Italiano" },
  { id: "portugues", name: "Portugués" },
];

/* Documento de pautas común a todas las lenguas extranjeras */
const pautaLenguasExtranjeras = {
  nombre: "Res. 43/2026 - Pautas del área de Lenguas Extranjeras",
  descripcion: "Implementación del área de Lenguas Extranjeras",
  formato: "PDF",
  paginas: 9,
  size: "0.2 MB",
  url: "/documentos/resolucion-43-26-lenguas-extranjeras.pdf",
};

/* Normativa para Inglés: pauta general + resolución del programa de ruralidad */
const normativaIngles = [
  pautaLenguasExtranjeras,
  {
    nombre: "Res. 1410/2026 - Programa Inglés para la Ruralidad",
    descripcion: "Programa Inglés para la Ruralidad",
    formato: "PDF",
    size: "16 KB",
    url: "/documentos/resolucion-1410-26-ingles.pdf",
  },
];

/* Normativa para las demás lenguas: solo el documento de pautas */
const normativaOtrasLenguas = [pautaLenguasExtranjeras];

/* Secuencias didácticas reales por idioma (tomadas del Campus Educativo) */
const secuenciasPorIdioma: Record<
  string,
  { nombre: string; descripcion: string; paginas: number; size: string; url: string; contenidos: ContenidosSecuencia }[]
> = {
  ingles: [
    {
      nombre: "Del mundo a lo local: diseñamos nuestra mascota mundialista",
      descripcion: "Secuencia 1",
      paginas: 41,
      size: "1.9 MB",
      url: "/documentos/secuencias/secuencia1_ingles.pdf",
      contenidos: contenidosLenguasExtranjeras,
    },
  ],
  aleman: [
    {
      nombre: "Del mundo a lo local: diseñamos nuestra mascota mundialista",
      descripcion: "Secuencia 1",
      paginas: 41,
      size: "1.8 MB",
      url: "/documentos/secuencias/secuencia1_aleman.pdf",
      contenidos: contenidosLenguasExtranjeras,
    },
  ],
  frances: [
    {
      nombre: "Del mundo a lo local: diseñamos nuestra mascota mundialista",
      descripcion: "Secuencia 1",
      paginas: 41,
      size: "1.9 MB",
      url: "/documentos/secuencias/secuencia1_frances.pdf",
      contenidos: contenidosLenguasExtranjeras,
    },
  ],
  italiano: [
    {
      nombre: "Del mundo a lo local: diseñamos nuestra mascota mundialista",
      descripcion: "Secuencia 1",
      paginas: 41,
      size: "1.9 MB",
      url: "/documentos/secuencias/secuencia1_italiano.pdf",
      contenidos: contenidosLenguasExtranjeras,
    },
  ],
  portugues: [
    {
      nombre: "Del mundo a lo local: diseñamos nuestra mascota mundialista",
      descripcion: "Secuencia 1",
      paginas: 41,
      size: "1.8 MB",
      url: "/documentos/secuencias/secuencia1_portugues.pdf",
      contenidos: contenidosLenguasExtranjeras,
    },
  ],
};

/** Cuenta materiales de una lista de grados. */
function totalFilesInGrados(grados: ItinerarioGrado[]) {
  return grados.reduce((sum, grado) => sum + grado.files.length, 0);
}

interface ItinerarioCicloEntry {
  id: string;
  name: string;
  grados: ItinerarioGrado[];
}

/** Ciclos de una categoría, con el 7mo grado (gradosSueltos) como un "ciclo" más. */
function ciclosDeCategoria(categoria: ItinerarioCategoria): ItinerarioCicloEntry[] {
  const ciclos: ItinerarioCicloEntry[] = (categoria.ciclos ?? []).map((ciclo) => ({
    id: ciclo.id,
    name: ciclo.name,
    grados: ciclo.grados,
  }));

  if (categoria.gradosSueltos && categoria.gradosSueltos.length > 0) {
    ciclos.push({ id: "septimo-grado", name: "Séptimo grado", grados: categoria.gradosSueltos });
  }

  return ciclos;
}

/* Ciclo desplegable (Primer ciclo, Segundo ciclo, Séptimo grado) dentro de una
   categoría de Docencia/Estudiantes. Reutiliza el mismo acordeón de color por
   grupo que ya resolvía Materiales por ciclo, en un tamaño anidado — ahora
   colapsable también, igual que la categoría que lo contiene (antes siempre
   quedaba abierto en cuanto se abría Docencia/Estudiantes). */
function CicloAccordion({
  groupId,
  ciclo,
  categoria,
  color,
  activeForeground,
  open,
  onToggle,
}: {
  groupId: string;
  ciclo: ItinerarioCicloEntry;
  /** Categoría que lo contiene: se antepone en la barra fija. */
  categoria: string;
  color: string;
  activeForeground: string;
  open: boolean;
  onToggle: () => void;
}) {
  const total = totalFilesInGrados(ciclo.grados);
  const publishedGrados = ciclo.grados.filter((grado) => grado.files.length > 0);
  const singleGrado = ciclo.grados.length === 1;

  return (
    <RepositoryAccordionGroup
      id={groupId}
      title={ciclo.name}
      total={total}
      proximamente
      color={color}
      activeForeground={activeForeground}
      size="sm"
      open={open}
      onToggle={onToggle}
      contextoFijo={categoria}
    >
      {singleGrado ? (
        <RepositoryFileGroup
          files={publishedGrados.flatMap((grado) => grado.files.map((file) => ({ file })))}
          color={color}
        />
      ) : (
        publishedGrados.map((grado) => (
          <RepositoryFileGroup key={grado.id} label={grado.name} files={grado.files.map((file) => ({ file }))} color={color} />
        ))
      )}
    </RepositoryAccordionGroup>
  );
}

/* Subgrupo desplegable (Docencia / Estudiantes) dentro de la categoría
   Articulación Primaria-Secundaria. Mismo patrón que CicloAccordion, sin
   subdivisión por grado porque los archivos de articulación son una lista
   plana — también colapsable. */
function SubgrupoAccordion({
  groupId,
  subgrupo,
  categoria,
  color,
  activeForeground,
  open,
  onToggle,
}: {
  groupId: string;
  subgrupo: ItinerarioSubgrupo;
  /** Categoría que lo contiene: se antepone en la barra fija. */
  categoria: string;
  color: string;
  activeForeground: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <RepositoryAccordionGroup
      id={groupId}
      title={subgrupo.nombre}
      total={subgrupo.files.length}
      proximamente
      color={color}
      activeForeground={activeForeground}
      size="sm"
      open={open}
      onToggle={onToggle}
      contextoFijo={categoria}
    >
      <RepositoryFileGroup files={subgrupo.files.map((file) => ({ file }))} color={color} />
    </RepositoryAccordionGroup>
  );
}

/* Denominación de categoría para Itinerarios Didácticos (Docencia / Estudiantes /
   Articulación Primaria-Secundaria). Es solo el título mostrado acá: no toca
   `categoria.nombre` en lib/itinerarios-data.ts, que sigue siendo la etiqueta
   ("Recursos para docentes"/"Recursos para estudiantes") que usa la vista
   oculta de Materiales por ciclo. */
function categoriaDisplayTitle(categoria: ItinerarioCategoria) {
  if (categoria.id === "docencia") return "Docencia";
  if (categoria.id === "estudiantes") return "Estudiantes";
  return categoria.nombre;
}

/* Categoría de nivel principal: Docencia, Estudiantes o Articulación
   Primaria-Secundaria. La estructura interna (ciclos o subgrupos) se adapta
   a los datos reales de cada categoría, sin volver a mezclar Articulación
   dentro del 7mo grado de Docencia/Estudiantes. */
function CategoriaAccordion({
  categoria,
  color,
  activeForeground,
  open,
  onToggle,
}: {
  categoria: ItinerarioCategoria;
  color: string;
  activeForeground: string;
  open: boolean;
  onToggle: () => void;
}) {
  const ciclos = categoria.ciclos || categoria.gradosSueltos ? ciclosDeCategoria(categoria) : null;
  const total = ciclos
    ? ciclos.reduce((sum, ciclo) => sum + totalFilesInGrados(ciclo.grados), 0)
    : categoria.subgrupos
      ? categoria.subgrupos.reduce((sum, subgrupo) => sum + subgrupo.files.length, 0)
      : categoria.files?.length ?? 0;

  // Ciclos/subgrupos anidados (Primer ciclo, Segundo ciclo, Séptimo grado,
  // Docencia/Estudiantes de Articulación): uno solo abierto a la vez -
  // expandir otro colapsa el que estaba abierto (antes un Set permitía
  // varios abiertos juntos).
  const [openNested, setOpenNested] = useState<string | null>(null);
  const toggleNested = (id: string) => {
    setOpenNested((current) => (current === id ? null : id));
  };

  return (
    <RepositoryAccordionGroup
      id={`categoria-${categoria.id}`}
      title={categoriaDisplayTitle(categoria)}
      description={categoria.descripcion}
      total={total}
      proximamente
      color={color}
      activeForeground={activeForeground}
      open={open}
      onToggle={onToggle}
    >
      {categoria.recursoGeneral ? (
        <a
          href={categoria.recursoGeneral.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 border-b border-[#494963]/[.07] px-5 py-4 text-sm font-semibold transition-opacity hover:opacity-70 sm:px-7"
          style={{ color: colorTextoArea(color) }}
        >
          <span>{categoria.recursoGeneral.nombre}</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      ) : null}

      {/* Ciclos y subgrupos sin materiales todavía se muestran como en el
         Campus: sin abrirse y con "Próximamente". */}
      {ciclos ? (
        ciclos
          .map((ciclo) => (
            <CicloAccordion
              key={ciclo.id}
              groupId={`categoria-${categoria.id}-ciclo-${ciclo.id}`}
              ciclo={ciclo}
              categoria={categoriaDisplayTitle(categoria)}
              color={color}
              activeForeground={activeForeground}
              open={openNested === ciclo.id}
              onToggle={() => toggleNested(ciclo.id)}
            />
          ))
      ) : categoria.subgrupos ? (
        categoria.subgrupos
          .map((subgrupo) => (
            <SubgrupoAccordion
              key={subgrupo.id}
              groupId={`categoria-${categoria.id}-subgrupo-${subgrupo.id}`}
              subgrupo={subgrupo}
              categoria={categoriaDisplayTitle(categoria)}
              color={color}
              activeForeground={activeForeground}
              open={openNested === subgrupo.id}
              onToggle={() => toggleNested(subgrupo.id)}
            />
          ))
      ) : categoria.files && categoria.files.length > 0 ? (
        <RepositoryFileGroup files={categoria.files.map((file) => ({ file }))} color={color} />
      ) : null}
    </RepositoryAccordionGroup>
  );
}

function LenguasExtranjerasRepository({ area }: { area: Area }) {
  const [idiomaSeleccionado, setIdiomaSeleccionado] = useState("ingles");
  const [categoriaAbierta, setCategoriaAbierta] = useState<CategoriaRecurso | null>(null);
  const idiomaInfo = idiomas.find((idioma) => idioma.id === idiomaSeleccionado) ?? idiomas[2];
  const secuencias = secuenciasPorIdioma[idiomaSeleccionado] ?? [];
  const normativa = idiomaSeleccionado === "ingles" ? normativaIngles : normativaOtrasLenguas;

  const selectLanguage = (id: string) => {
    setIdiomaSeleccionado(id);
    setCategoriaAbierta(null);
  };

  const toggleCategory = (category: CategoriaRecurso) => {
    setCategoriaAbierta((current) => (current === category ? null : category));
  };

  return (
    <section id="materiales">
      {/* px-4 md:px-0 (antes sm:px-7): mismo inset que "Itinerarios
         didácticos" del resto de las áreas (ItinerarioRepository, más abajo
         en el archivo) - así queda alineado con el borde del banner de
         arriba (DocumentoExplainer) y con Funzine, no con un inset propio. */}
      <div className="mb-6 max-w-2xl px-4 md:px-0 md:mb-8">
        <h3 className="font-display text-2xl font-semibold tracking-[-.03em] text-[#494963] sm:text-3xl lg:text-4xl">
          Itinerarios didácticos
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#494963]/50 sm:text-base">
          Recursos organizados por idioma.
        </p>
      </div>

      {/* Barra de idiomas fija al scrollear, mismo criterio que la barra de
         lenguajes de Educación Artística. pb-2.5 (no md:pb-8): mismo
         espacio de abajo que la separación de la botonera de áreas
         (gap-2.5), en todos los anchos. pt-2.5 en mobile (antes pt-6):
         mismo valor que el pb. En celular queda el mismo aire arriba (mb-6
         del encabezado + pt-2.5) que abajo (pb-2.5 + mt-6 del panel). */}
      <div className="sticky top-0 z-30 bg-white px-4 pt-2.5 pb-2.5 md:px-0 md:pt-0">
        <PillTabs
          options={idiomas}
          selectedId={idiomaSeleccionado}
          onSelect={selectLanguage}
          color={area.color}
          activeForeground={areaNavForeground(area)}
          ariaLabel="Idiomas de Lenguas Extranjeras"
          panelId="idioma-recursos-panel"
          idPrefix="idioma-tab"
          className="max-md:-mx-10 max-md:px-10"
        />
      </div>

      <div
        id="idioma-recursos-panel"
        role="tabpanel"
        aria-labelledby={"idioma-tab-" + idiomaSeleccionado}
        className="mt-6 md:mt-8"
      >
        <div className="px-4 pb-5 md:px-0 sm:pb-6">
          <h4 className="font-display text-2xl font-semibold tracking-[-.02em] text-[#494963] sm:text-3xl">
            {idiomaInfo.name}
          </h4>
        </div>

        {/* px-4 md:px-0 (antes sm:px-7): mismo inset que el header de acá
           arriba y que el resto de las áreas - en mobile cada categoría ya
           tiene su propio borde redondeado (ver RepositoryAccordionGroup),
           por eso el px-4 se mantiene ahí (a sangrado quedaba pegado a los
           bordes de la pantalla, sin margen). */}
        <div className="flex flex-col gap-2.5 px-4 md:px-0">
          <RepositoryAccordionGroup
            id={`${idiomaSeleccionado}-secuencias`}
            title="Secuencias didácticas"
            total={secuencias.length}
            proximamente
            color={area.color}
            activeForeground={area.textOnColor}
            open={categoriaAbierta === "secuencias"}
            onToggle={() => toggleCategory("secuencias")}
          >
            <RepositoryFileGroup files={secuencias.map((item) => ({ file: item }))} color={area.color} />
          </RepositoryAccordionGroup>
          <RepositoryAccordionGroup
            id={`${idiomaSeleccionado}-normativa`}
            title="Normativa"
            total={normativa.length}
            proximamente
            color={area.color}
            activeForeground={area.textOnColor}
            open={categoriaAbierta === "guias"}
            onToggle={() => toggleCategory("guias")}
          >
            <RepositoryFileGroup files={normativa.map((item) => ({ file: item }))} color={area.color} />
          </RepositoryAccordionGroup>
        </div>
      </div>

      {idiomaSeleccionado === "ingles" ? (
        // mx-4 md:mx-0 (margen en mobile/tablet, vuelve a tener márgenes a
        // los costados ahí; sin margen desde md): en desktop tiene que
        // quedar del mismo ancho que el repo de arriba (Secuencias/
        // Normativa, que también va a 0 desde md) - pedido explícito.
        // lg:min-h-[144px] (un poco más alto que antes) para que ese ancho
        // completo no quede tan achatado.
        <Link
          href="/area/lenguas-extranjeras/materiales/ingles"
          className="group mx-4 mt-8 grid min-h-[112px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 overflow-hidden rounded-2xl px-5 py-5 text-[#494963] shadow-[0_14px_35px_-28px_rgba(73,73,99,.7)] transition-[box-shadow] hover:shadow-[0_18px_38px_-24px_rgba(73,73,99,.7)] sm:mt-9 sm:min-h-[124px] sm:px-7 sm:py-6 md:mx-0 lg:min-h-[144px]"
          style={{ backgroundColor: area.color }}
          aria-label="Abrir English Funzine, recurso de Inglés"
        >
          <span className="min-w-0">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-english-funzine-JxN2InFZ5FUNsqS0lqWZVRrvPgnxBj.png"
              alt="English Funzine"
              className="h-14 w-auto max-w-[240px] object-contain object-left sm:h-16 sm:max-w-[270px] md:h-20 md:max-w-[340px] lg:h-24 lg:max-w-[400px]"
            />
          </span>
          <span className="flex items-center text-[#494963]">
            <span className="grid aspect-square size-11 shrink-0 place-items-center rounded-full bg-[#494963] text-white transition-colors group-hover:bg-[#393950]" aria-hidden="true">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </Link>
      ) : null}
    </section>
  );
}

function filterItinerarioByLanguage(
  itinerario: ReturnType<typeof getItinerario>,
  artisticLanguage?: string,
) {
  if (!artisticLanguage) return itinerario;

  const language = artisticLanguage.toLocaleLowerCase("es");
  const matches = (file: ItinerarioFile) =>
    file.descripcion?.toLocaleLowerCase("es").includes(language) ?? false;

  return {
    categorias: itinerario.categorias.map((categoria) => ({
      ...categoria,
      ciclos: categoria.ciclos?.map((ciclo) => ({
        ...ciclo,
        grados: ciclo.grados.map((grado) => ({
          ...grado,
          files: grado.files.filter(matches),
        })),
      })),
      gradosSueltos: categoria.gradosSueltos?.map((grado) => ({
        ...grado,
        files: grado.files.filter(matches),
      })),
      subgrupos: categoria.subgrupos?.map((subgrupo) => ({
        ...subgrupo,
        files: subgrupo.files.filter(matches),
      })),
      files: categoria.files?.filter(matches),
    })),
  };
}

/* Contenedor con estado de apertura de categorías (Docencia/Estudiantes, de
   Itinerarios o de Articulación) y de sus grupos anidados (ciclos). Vive en su
   propio componente para no llamar hooks condicionalmente detrás del
   `return` temprano de Lenguas Extranjeras en MaterialesSection. */
function ItinerarioRepository({
  itinerario,
  color,
  activeForeground,
}: {
  itinerario: ReturnType<typeof getItinerario>;
  color: string;
  activeForeground: string;
}) {
  // Una sola categoría abierta a la vez, igual que los ciclos/subgrupos
  // anidados: abrir Docencia cierra Estudiantes/Articulación y viceversa
  // (antes un Set permitía varias abiertas juntas).
  const [openCategoria, setOpenCategoria] = useState<string | null>(null);

  const toggleCategoria = (id: string) => {
    setOpenCategoria((current) => (current === id ? null : id));
  };

  return (
    // px-4 md:px-0: mismo inset que el header de "Itinerarios didácticos" de
    // arriba - en mobile cada categoría ya tiene su propio borde redondeado
    // y quedaba a sangrado, pegada a los bordes de la pantalla.
    <div className="w-full min-w-0 flex flex-col gap-2.5 px-4 md:px-0">
      {itinerario.categorias.map((categoria) => (
        <CategoriaAccordion
          key={categoria.id}
          categoria={categoria}
          color={color}
          activeForeground={activeForeground}
          open={openCategoria === categoria.id}
          onToggle={() => toggleCategoria(categoria.id)}
        />
      ))}
    </div>
  );
}

export function MaterialesSection({ area, artisticLanguage }: MaterialesSectionProps) {
  if (area.slug === "lenguas-extranjeras") {
    return <LenguasExtranjerasRepository area={area} />;
  }

  const itinerario = filterItinerarioByLanguage(getItinerario(area.slug), artisticLanguage);

  // Articulación Primaria-Secundaria como bloque propio, igual que
  // Itinerarios didácticos y dividido como él en Docencia y Estudiantes
  // (pedido de Visuales Curricular, 2026-11-24: antes era una tercera
  // categoría de Itinerarios, con sus recursos para la docencia y para los
  // estudiantes adentro). Solo cambia cómo se muestra: los datos siguen
  // igual (los usa también Materiales por ciclo).
  const itinerarios = { categorias: itinerario.categorias.filter((categoria) => categoria.id !== "articulacion") };
  const articulacion = itinerario.categorias.find((categoria) => categoria.id === "articulacion");
  const articulacionPorDestinatario = articulacion?.subgrupos
    ? {
        categorias: articulacion.subgrupos.map((subgrupo) => ({
          id: subgrupo.id === "docencia" ? ("articulacion-docencia" as const) : ("articulacion-estudiantes" as const),
          nombre: subgrupo.id === "docencia" ? "Docencia" : "Estudiantes",
          descripcion: `${subgrupo.nombre}.`,
          files: subgrupo.files,
        })),
      }
    : null;

  return (
    <section id="materiales" className="min-w-0 max-w-full">
      {/* px-4 md:px-0: el botón de categoría de más abajo (RepositoryAccordionGroup)
         no tiene ningún padding propio, solo el inset de 14px que ya da la
         section exterior — así que el título tiene que quedar igual (0 a
         partir de md) para alinearse con el BORDE del botón, no con su
         texto interno ("Docencia"), que va más adentro por su propio padding. */}
      <div className="mb-6 max-w-2xl px-4 md:px-0 md:mb-8">
        <h3 className="text-2xl font-semibold tracking-[-.03em] text-[#494963] font-display text-balance sm:text-3xl lg:text-4xl">
          Itinerarios didácticos
        </h3>
        <p className="text-sm sm:text-base lg:text-lg text-[#494963]/50 mt-2 max-w-xl text-pretty">
          Materiales y recursos para docentes y estudiantes.
        </p>
      </div>

      <ItinerarioRepository itinerario={itinerarios} color={area.color} activeForeground={areaNavForeground(area)} />

      {articulacionPorDestinatario ? (
        <>
          <div className="mb-6 mt-8 max-w-2xl px-4 md:mb-8 md:mt-10 md:px-0">
            <h3 className="text-2xl font-semibold tracking-[-.03em] text-[#494963] font-display text-balance sm:text-3xl lg:text-4xl">
              {articulacion?.nombre}
            </h3>
            <p className="text-sm sm:text-base lg:text-lg text-[#494963]/50 mt-2 max-w-xl text-pretty">
              {articulacion?.descripcion}
            </p>
          </div>
          <ItinerarioRepository itinerario={articulacionPorDestinatario} color={area.color} activeForeground={areaNavForeground(area)} />
        </>
      ) : null}
    </section>
  );
}
