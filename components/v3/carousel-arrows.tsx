"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCarousel } from "@/components/ui/carousel";

/**
 * Anterior/Siguiente de un carrusel. Dos variantes:
 * - "sides" (default): a los costados del contenido que desplazan, AFUERA de
 *   la fila de tarjetas (no superpuestas) — "Siguiente" a la derecha,
 *   "Anterior" a la izquierda, en un margen propio reservado para ellas (ver
 *   `md:px-10` en cada uso). En mobile flotan sobre el borde del contenido,
 *   un poco más grandes (toque) y por debajo de las pestañas fijas de área
 *   anterior/siguiente (z-40): al cruzarse, la pestaña queda arriba. Antes estaban
 *   ocultas en mobile (solo swipe) y no se notaba que había más. En mobile
 *   la que no tiene a dónde ir se oculta (al inicio solo "Siguiente", al
 *   final solo "Anterior"), en vez de quedar desvaída.
 * - "inline": agrupadas una al lado de la otra, en flujo normal (pensada
 *   para ir en el header, junto al título) — la usa Formaciones docentes,
 *   donde las tarjetas necesitan arrancar al ras del borde y no hay margen
 *   para reservarles un costado propio.
 */
export function CarouselArrows({
  prevLabel = "Anterior",
  nextLabel = "Siguiente",
  variant = "sides",
  /** Altura a la que centrar las flechas dentro del contenedor `relative`
   * que las envuelve (solo variant "sides"). Por defecto el medio exacto
   * (para tarjetas donde el contenido llena toda la columna); si abajo de
   * la tarjeta hay un pie de foto/texto que no debería tapar
   * (ProcesoFotosCarousel), se puede pasar un valor menor para centrar
   * contra la imagen, no contra imagen+pie. */
  topClassName = "top-1/2",
  /** Solo variant "sides", en mobile: posición respecto del contenedor
   * `relative`. Por defecto 10px hacia afuera (sobre el padding lateral de
   * 20px de la sección, así quedan a 10px del borde de la pantalla);
   * "left-2.5"/"right-2.5" si ese lado llega al borde de la pantalla. */
  mobileLeftClassName = "-left-2.5",
  mobileRightClassName = "-right-2.5",
  /** Solo variant "sides": flechas únicamente en mobile (Formaciones, que
   * en desktop las lleva en el header con variant "inline"). */
  soloMobile = false,
  /** Solo variant "inline": display del grupo (p. ej. "hidden md:flex"). */
  displayClassName = "flex",
}: {
  prevLabel?: string;
  nextLabel?: string;
  variant?: "sides" | "inline";
  topClassName?: string;
  mobileLeftClassName?: string;
  mobileRightClassName?: string;
  soloMobile?: boolean;
  displayClassName?: string;
}) {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel();
  const baseButtonClass =
    "z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#494963] shadow-md transition-colors hover:bg-[#F1F1F4] disabled:opacity-25 disabled:hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#494963]";

  if (variant === "inline") {
    return (
      <div className={`${displayClassName} shrink-0 items-center gap-2`}>
        <button type="button" onClick={scrollPrev} disabled={!canScrollPrev} aria-label={prevLabel} className={baseButtonClass}>
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <button type="button" onClick={scrollNext} disabled={!canScrollNext} aria-label={nextLabel} className={baseButtonClass}>
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  const sideButtonClass = `absolute ${topClassName} -translate-y-1/2 max-md:h-9 max-md:w-9 max-md:disabled:hidden ${soloMobile ? "md:hidden" : ""} ${baseButtonClass}`;

  return (
    <>
      <button type="button" onClick={scrollPrev} disabled={!canScrollPrev} aria-label={prevLabel} className={`${sideButtonClass} ${mobileLeftClassName} md:left-0`}>
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <button type="button" onClick={scrollNext} disabled={!canScrollNext} aria-label={nextLabel} className={`${sideButtonClass} ${mobileRightClassName} md:right-0`}>
        <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </>
  );
}
