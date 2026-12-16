"use client";

import { useEffect } from "react";

/**
 * Inicio en celular apila sus secciones (sticky top-0, ver app/page.tsx). Si
 * una sección es más alta que lo que se ve arriba de la barra móvil, su parte
 * de abajo quedaba siempre debajo de la barra: la sección se fijaba arriba y
 * la siguiente la tapaba antes de mostrarla (pasaba con los botones de la
 * portada del documento - Descargar PDF, Saber más, Compartir - en celulares
 * bajos o con la barra de direcciones del navegador a la vista).
 *
 * Acá cada sección que no entra sube lo que le sobra antes de fijarse (top
 * negativo): se fija recién cuando su borde de abajo llega justo arriba de la
 * barra, y ahí la tapa la siguiente. Si entra, top 0 como siempre. Se
 * recalcula si cambia el alto de la pantalla o el de la sección (por ejemplo
 * al abrir un ítem de la rueda). En tablet y escritorio no toca nada.
 */
export function AjusteApiladoMovil({ ids }: { ids: string[] }) {
  const clave = ids.join(",");

  useEffect(() => {
    const movil = window.matchMedia("(max-width: 767px)");
    const secciones = clave
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const ajustar = () => {
      const barra = document.querySelector<HTMLElement>("[data-barra-movil]");
      const visible = (window.visualViewport?.height ?? window.innerHeight) - (barra?.offsetHeight ?? 0);
      for (const seccion of secciones) {
        seccion.style.top = movil.matches ? `${Math.min(0, Math.round(visible - seccion.offsetHeight))}px` : "";
      }
    };

    ajustar();
    const observador = new ResizeObserver(ajustar);
    secciones.forEach((seccion) => observador.observe(seccion));
    window.addEventListener("resize", ajustar);
    window.visualViewport?.addEventListener("resize", ajustar);
    movil.addEventListener("change", ajustar);
    return () => {
      observador.disconnect();
      window.removeEventListener("resize", ajustar);
      window.visualViewport?.removeEventListener("resize", ajustar);
      movil.removeEventListener("change", ajustar);
      secciones.forEach((seccion) => { seccion.style.top = ""; });
    };
  }, [clave]);

  return null;
}
