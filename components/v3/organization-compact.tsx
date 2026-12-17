"use client";

import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { CarouselArrows } from "@/components/v3/carousel-arrows";
import { CarouselDots } from "@/components/v3/carousel-dots";

function PresentacionIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" className={className} fill="currentColor">
      <path d="M13.4,2.2c0,0,.1,0,.2,0-.5-.2-1.1-.4-1.7-.6V.6h0c-.2-.4-.4-.6-.7-.6h-2.2c-.3,0-.5.2-.6.5h0v1.1c-.6.1-1.3.3-1.9.6-.9.4-1.7.9-2.4,1.5C1.9,5.4.5,8,.5,10.8c0,5.1,4.2,9.2,9.5,9.2s9.5-4.1,9.5-9.2-2.5-7.3-6.1-8.6ZM17.2,4.9c-.1-.1-.3-.3-.4-.4.1.1.3.3.4.4ZM13.5,17.9l-1.8-4.1c.7-.4,1.2-1,1.5-1.7l4,1.9c-.7,1.6-2,3-3.7,3.9ZM11.1,13.3c-1.4.6-3.1,0-3.7-1.5-.3-.7-.3-1.4,0-2.1.3-.7.8-1.2,1.5-1.5.4-.2.7-.2,1.1-.2s.7,0,1,.2c.7.3,1.2.8,1.5,1.5s.3,1.4,0,2.1-.8,1.2-1.5,1.5h0ZM8.3,14l-1.6,4.1c-1.6-.7-3-2-3.9-3.8l4.1-1.7c.3.6.8,1.1,1.4,1.4ZM6.6,11.7l-4.1,1.8c-.7-1.8-.6-3.7,0-5.4l4.1,1.6c-.2.7-.2,1.3,0,2ZM9,14.2c.3,0,.6,0,1,0s.7,0,1-.2l1.8,4.1c-1.8.7-3.7.6-5.4,0l1.6-4ZM13.6,11.3h0c0-.6,0-1.1,0-1.6l4.1-1.8c.7,1.8.6,3.7,0,5.3l-3.9-1.9ZM17.2,4.9c.1.1.2.2.3.3,0-.1-.2-.2-.3-.3ZM17.6,5.4c0,.1.2.2.2.3,0,0-.1-.2-.2-.3ZM17.8,5.8c0,.1.1.2.2.3,0,0-.1-.2-.2-.3ZM14.3,2.7c-.2,0-.3-.2-.5-.2.2,0,.3.1.5.2ZM16.7,4.4c-.1-.1-.2-.2-.4-.3.1.1.3.2.4.3ZM16.2,3.9c-.1,0-.2-.2-.3-.3.1,0,.2.2.3.3ZM15.6,3.5c-.1,0-.2-.2-.4-.3.1,0,.2.2.4.3ZM15,3c-.1,0-.3-.2-.4-.2.1,0,.3.2.4.2ZM17.2,7.2l-4.1,1.8c-.3-.6-.8-1.1-1.4-1.4l1.6-4.1c1.6.7,3,2,3.9,3.7ZM8.1,2.9v.3h0c0,0,.9.9.9.9l.9.9h.2l1.6-1.6h0v-.4c.3,0,.6,0,.8.2l-1.6,4.1c-.7-.2-1.3-.2-2,0l-1.8-4.1c.3-.1.7-.2,1-.3ZM6.5,3.6l1.8,4.1c-.6.3-1.1.8-1.4,1.4l-4.1-1.6c.7-1.6,2-3,3.7-3.9Z" />
    </svg>
  );
}

const items = [
  ["01", "Presentación del área", "Fundamentos, sentido formativo y ejes de contenido que orientan la propuesta curricular.", null],
  ["02", "Objetivos", "Metas de aprendizaje por ciclo (primero, segundo y tercero) y para séptimo grado.", "/images/organizacion/icono-02.png"],
  ["03", "Contenidos", "Organizados en cuadros por eje y grado, con progresión clara y articulación vertical.", "/images/organizacion/icono-03.png"],
  ["04", "Enfoques transversales", "Etiquetas que señalan qué contenidos pueden trabajarse desde la ciudadanía, la educación ambiental y otros enfoques.", "/images/organizacion/icono-04.png"],
  ["05", "Recomendaciones", "Orientaciones específicas para la enseñanza, la evaluación y la diversificación.", "/images/organizacion/icono-05.png"],
  ["06", "Lecturas sugeridas y glosario", "Bibliografía complementaria y definiciones clave para profundizar en cada área.", "/images/organizacion/icono-06.png"],
] as const;

export function OrganizationCompact() {
  return (
    // !pt-5/md:!pt-6 (antes !pt-8/md:!pt-10): menos aire entre secciones a
    // propósito, mismo criterio en toda la página.
    <section className="v3-section !px-0 !pb-0 !pt-5 bg-[#F5F5F7] md:!px-[14px] md:!pb-[14px] md:!pt-6 md:bg-transparent">
      {/* Celular (2026-12-17): mismo carrusel que Formaciones docentes
         (pedido de Visuales Curricular). Sin padding lateral acá: el título
         va a 20px (px-5) y la fila de tarjetas llega a los bordes de la
         pantalla. */}
      <div className="rounded-none bg-[#F5F5F7] pb-9 pt-5 md:rounded-2xl md:p-8 lg:p-10">
        {/* Sin loop: al llegar a la última tarjeta, "Siguiente" se deshabilita
           en vez de volver a la primera — mismo criterio en todos los
           carruseles del sitio. Celular: align "center" con trimSnaps, así la
           primera tarjeta arranca alineada con el título, las del medio
           quedan centradas entre Anterior y Siguiente y la última termina a
           20px del borde. */}
        <Carousel opts={{ align: "start", containScroll: false, loop: false, breakpoints: { "(max-width: 767px)": { align: "center", containScroll: "trimSnaps" } } }}>
          <div className="px-5 md:px-0">
            <h2 className="font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.02em] text-[#494963] sm:text-3xl lg:text-4xl">Cómo está<br />organizada cada área</h2>
            {/* text-sm sm:text-base lg:text-lg (antes text-base fijo):
               mismo tamaño que el resto de los subtítulos de esta vista
               (Marco General) - "Seleccioná un eje...", "Materiales
               institucionales...", etc. */}
            <p className="mt-2 max-w-md font-sans text-sm leading-normal text-[#494963]/50 sm:text-base sm:leading-[1.5] lg:text-lg">Todas comparten una misma estructura de seis secciones.</p>
          </div>
          {/* Anterior/Siguiente sobre las propias tarjetas (no arriba, junto
             al título): "relative" acá adentro, no en el <Carousel>, para
             que se centren contra la fila de tarjetas y no contra todo el
             bloque (que de otro modo incluye los Dots de abajo). md:px-10:
             margen propio para las flechas, afuera de las tarjetas (antes
             se superponían al borde de la primera/última). */}
          <div className="relative md:px-10">
            {/* Celular: el visor va de borde a borde con 20px de padding
               (max-md:px-5): al deslizar, las tarjetas pasan por ahí hasta
               el borde. Tarjetas de 100vw menos 120px: centradas quedan a
               14px de cada flecha (flotan a 10px del borde y miden 36px). */}
            <CarouselContent className="mt-5 sm:mt-7" viewportClassName="max-md:px-5">
              {/* xl:basis-1/3 (no lg, ni solo sm:basis-1/2): en desktop se ven
                 tres tarjetas, no dos - en tablet (sm/md/lg, hasta iPad en
                 horizontal ~1024-1180px incluido) se mantienen dos para que
                 no queden angostas; recién de 1280px para arriba pasan a
                 tres. */}
              {items.map(([number, title, description, iconSrc]) => (
                <CarouselItem key={number} className="basis-[calc(100vw-104px)] sm:basis-1/2 xl:basis-1/3">
                  <article className="flex h-full flex-col rounded-lg bg-white p-[18px] sm:p-5">
                    {/* Numeral e ícono un poco más grandes (antes h-4 w-4 /
                       text-xl sm:text-2xl): pedido explícito, sin romper el
                       layout de la tarjeta. */}
                    <div className="flex items-center gap-2.5">
                      {iconSrc ? <Image src={iconSrc} alt="" width={20} height={20} className="h-5 w-5 object-contain" /> : <PresentacionIcon className="h-5 w-5 text-[#494963]" />}
                      <span className="font-sans text-2xl font-bold text-[#494963]/20 sm:text-3xl">{number}</span>
                    </div>
                    <h3 className="mt-3.5 font-sans text-base font-semibold text-[#494963]">{title}</h3>
                    <p className="mt-2 font-sans text-[15px] leading-relaxed text-[#494963]/50 sm:text-sm">{description}</p>
                  </article>
                </CarouselItem>
              ))}
            </CarouselContent>
            {/* left-2.5/right-2.5: en mobile la fila de tarjetas llega a los
               bordes de la pantalla, no hay padding donde correrlas. */}
            <CarouselArrows mobileLeftClassName="left-2.5" mobileRightClassName="right-2.5" />
          </div>
          <CarouselDots className="mt-6" />
        </Carousel>
      </div>
    </section>
  );
}
