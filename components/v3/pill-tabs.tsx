"use client";

import { useEffect, useRef } from "react";

export interface PillTabOption {
  id: string;
  name: string;
}

/**
 * Barra de tabs tipo píldora con borde del color del área (lenguajes de
 * Educación Artística, idiomas de Lenguas Extranjeras — antes cada una
 * reimplementaba el mismo botón). Compacta en mobile: antes tenía el mismo
 * tamaño grande (px-5 py-3.5, texto 17px) en todos los anchos, y con varias
 * opciones envolviendo en mobile ocupaba varias filas enormes.
 */
export function PillTabs({
  options,
  selectedId,
  onSelect,
  color,
  activeForeground = "#fff",
  ariaLabel,
  panelId,
  idPrefix,
  className = "",
  /** Ocupar todo el ancho, alineadas con los bordes de lo que hay arriba y
   * abajo (grados del Plan): desde 1024 px, todas en una fila del mismo
   * ancho; antes, de a cuatro por fila, cada fila de borde a borde. Apagado
   * por defecto (idiomas, lenguajes artísticos). */
  fill = false,
}: {
  options: PillTabOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  color: string;
  /** Color de texto sobre el fondo activo (bordado del color del área). */
  activeForeground?: string;
  ariaLabel: string;
  panelId: string;
  idPrefix: string;
  className?: string;
  fill?: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  // Fila deslizable en celular: si la opción elegida quedó cortada en un
  // borde, se corre la fila (solo de costado, sin mover la página) hasta
  // que se vea entera.
  useEffect(() => {
    const list = listRef.current;
    if (fill || !list || list.scrollWidth <= list.clientWidth) return;
    const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!active) return;
    const pad = parseFloat(getComputedStyle(list).paddingLeft) || 0;
    const left = active.offsetLeft - pad;
    const right = active.offsetLeft + active.offsetWidth + pad - list.clientWidth;
    if (list.scrollLeft > left) list.scrollTo({ left, behavior: "smooth" });
    else if (list.scrollLeft < right) list.scrollTo({ left: right, behavior: "smooth" });
  }, [selectedId, fill]);

  // gap-2.5 desde sm (no md:gap-3): misma separación que la botonera de
  // áreas (AreaSubnav/rail principal), en vez de un valor propio más
  // grande a partir de tablet.
  // Sin fill (lenguajes de Artística, idiomas), en celular: una sola fila
  // que se desliza de costado, con los botones del mismo tamaño (pedido de
  // 2026-12-16; antes envolvía en 2-3 filas y la botonera fija ocupaba
  // mucho alto). Quien la usa puede estirarla hasta los bordes de la
  // pantalla con className (-mx/px), así la opción que asoma avisa que hay
  // más. max-md:py-1/-my-1: la fila deslizable recorta lo que toca su borde,
  // y el borde de abajo de los botones quedaba cortado por fracciones de
  // píxel; con 4px de margen adentro (compensados afuera) no se corta y el
  // aire alrededor queda igual.
  return (
    <div
      ref={listRef}
      className={`relative flex flex-wrap gap-2 sm:gap-2.5 ${fill ? "lg:flex-nowrap" : "scrollbar-hide max-md:-my-1 max-md:flex-nowrap max-md:overflow-x-auto max-md:overscroll-x-contain max-md:py-1"} ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const active = option.id === selectedId;
        return (
          <button
            key={option.id}
            id={`${idPrefix}-${option.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={panelId}
            onClick={() => onSelect(option.id)}
            // px-3.5/py-2.5/text-[15px] y sm:py-4/sm:text-lg (antes px-3/py-2/
            // text-sm y sm:py-3.5/sm:text-[17px]): un toquecito más grandes
            // - pedido explícito (idiomas de Lenguas Extranjeras, lenguajes
            // de Educación Artística).
            className={`rounded-[9px] border font-normal leading-[1.08] tracking-[-0.035em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#494963] hover:bg-[var(--tab)] hover:text-[var(--tab-fg)] ${active ? "bg-[var(--tab)] text-[var(--tab-fg)]" : "bg-white text-[var(--tab)]"} ${
              // fill: mismo alto, el ancho repartido en la fila; en celular,
              // texto un punto más chico para que "1er grado" entre en una línea.
              // Sin fill (lenguajes de Artística, idiomas): mismo tamaño de
              // texto que los botones de áreas (pedido de Agus, 2026-12-02):
              // 17px en celular, como el panel de áreas (2026-12-16; antes
              // 15px, quedaban chicos), y desde tablet el clamp 15px-1.35vw
              // con tope en 18px del menú de áreas.
              fill ? "min-w-0 grow basis-[calc(25%-0.5rem)] whitespace-nowrap px-1 py-2.5 text-center text-sm max-[359px]:text-[13px] sm:px-3 sm:py-4 sm:text-lg lg:basis-0" : "shrink-0 whitespace-nowrap px-4 py-3 text-[17px] md:px-5 md:py-4 md:text-[clamp(15px,1.35vw,18px)]"
            }`}
            style={{ borderColor: color, ["--tab" as string]: color, ["--tab-fg" as string]: activeForeground }}
          >
            {option.name}
          </button>
        );
      })}
    </div>
  );
}
