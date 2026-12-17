"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { CarouselArrows } from "@/components/v3/carousel-arrows";
import { CarouselDots } from "@/components/v3/carousel-dots";

export interface ProcesoFoto {
  src: string;
  date: string;
  title: string;
  /** Alt real de la foto, si existe. Si no, se arma uno genérico a partir del título. */
  alt?: string;
}

/** Detecta prefers-reduced-motion para acortar la transición del carrusel. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Carrusel horizontal de fotos para "Proceso de Construcción Colectiva".
 * Construido sobre el Carousel de shadcn/ui (embla-carousel-react, ya
 * dependencia del proyecto) en vez de escribir uno nuevo desde cero.
 */
export function ProcesoFotosCarousel({ photos }: { photos: ProcesoFoto[] }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    // mt/mb: antes solo tenía mt-4 y nada abajo — quedaba pegado al párrafo
    // de arriba y, abajo, solo separado por el padding del propio <article>
    // (compartido con las filas sin foto), así que se sentía todo junto.
    // Celular (2026-12-17): mismo carrusel que Formaciones docentes (pedido
    // de Visuales Curricular). max-md:-mx-5 saca el carrusel del padding de
    // 20px de la sección, así la fila de fotos llega a los bordes de la
    // pantalla.
    <div className="mt-8 mb-4 max-md:-mx-5 sm:mt-10 sm:mb-6">
      {/* Sin loop: al llegar a la última foto, "Siguiente" se deshabilita en
         vez de volver a la primera — mismo criterio en todos los carruseles
         del sitio. Celular: align "center" con trimSnaps (el de Embla por
         defecto), así la primera foto arranca alineada con el texto, las del
         medio quedan centradas entre Anterior y Siguiente y la última
         termina a 20px del borde. */}
      <Carousel
        opts={{ align: "start", duration: prefersReducedMotion ? 0 : 22, loop: false, breakpoints: { "(max-width: 767px)": { align: "center" } } }}
        aria-label="Fotos del Proceso de Construcción Colectiva"
      >
        {/* Anterior/Siguiente sobre la propia foto (no arriba): centradas
           contra la imagen, no contra imagen+pie de foto (topClassName más
           arriba que el 50% real del bloque). md:px-10: margen propio para
           las flechas, afuera de la foto (antes se superponían al borde de
           la imagen). */}
        {/* Celular: el visor va de borde a borde con 20px de padding
           (max-md:px-5): al deslizar, las fotos pasan por ahí hasta el
           borde. Fotos de 100vw menos 120px (antes 70% de la fila, 240px en
           un celular de 390; ahora 270px): centradas quedan a 14px de cada
           flecha (flotan a 10px del borde y miden 36px), sin que las tapen. */}
        <div className="relative md:px-10">
          <CarouselContent viewportClassName="max-md:px-5">
            {photos.map((photo, index) => (
              <CarouselItem key={photo.src} className="basis-[calc(100vw-104px)] sm:basis-1/2 lg:basis-1/3">
                <figure>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#DDDDE3]">
                    <Image
                      src={photo.src}
                      alt={photo.alt ?? `Registro de ${photo.title}`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, calc(100vw - 120px)"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </div>
                  {/* Pie de foto un poco más grande (2026-12-17, pedido de
                     Visuales Curricular), con los tamaños del resto de la
                     sección: la fecha en 12px como el rótulo de cada año
                     («Consolidación») y el título en 14px / 16px desde md,
                     como el párrafo del año (antes 10px y 12px / 14px desde
                     sm). */}
                  <figcaption className="mt-3">
                    <span className="block text-xs font-bold uppercase tracking-[.14em] text-[#494963]/35">
                      {photo.date}
                    </span>
                    <span className="mt-1 block text-sm font-bold leading-snug text-[#494963] md:text-base">{photo.title}</span>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselArrows prevLabel="Foto anterior" nextLabel="Foto siguiente" topClassName="top-[40%]" mobileLeftClassName="left-2.5" mobileRightClassName="right-2.5" />
        </div>
        {/* Puntitos, no "N / M": mismo indicador que el resto de los
           carruseles del sitio (DocumentoStepper, "Cómo está organizada
           cada área"), alineado a la izquierda donde arranca la fila de
           fotos. */}
        <CarouselDots className="mt-6 max-md:px-5" />
      </Carousel>
    </div>
  );
}
