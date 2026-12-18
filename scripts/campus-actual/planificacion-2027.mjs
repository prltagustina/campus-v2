/**
 * Contenido de la página «Planificación 2027» (Modo Secundaria), según la
 * jerarquía que mandó Cami por Slack el 2026-12-18. Los títulos son los de
 * esa lista; los enlaces (`url: "#"`), las tapas y los nombres de las
 * descargas son provisorios hasta que lleguen los documentos.
 */

const pendiente = (titulo) => ({ titulo, formato: "Formato a confirmar", url: "#" });

export const PLANIFICACION_2027 = {
  ruta: "/campus-actual/modo-secundaria/planificacion-2027",
  titulo: "Planificación 2027",
  /** Título con degradé, como «Plan Provincial de Matemática». */
  tituloInicio: "Planificación",
  tituloDegrade: "2027",
  bajada: "Documentos generales / Articulación Primaria - Secundaria",
  pestanas: [
    {
      titulo: "Documentos generales",
      documentos: [
        {
          acordeon: "Módulo 12",
          titulo: "Módulo 12: Revisión y construcción del diagnóstico institucional",
          formato: "PDF",
          url: "#",
          tapa: { archivo: "tapa_modulo_12.png", antetitulo: "Módulo 12", titulo: "Revisión y construcción del diagnóstico institucional", fondo: "linear-gradient(160deg, #FFA102 0%, #E32153 100%)" },
          descargasTitulo: "Plantillas para descargar",
          descargas: Array.from({ length: 13 }, (_, i) => pendiente(`Plantilla ${i + 1}`)),
        },
        {
          acordeon: "Módulo 13",
          titulo: "Módulo 13: Proyecto de Mejora Institucional (P.M.I). Aportes para la construcción, puesta en marcha y evaluación.",
          formato: "PDF",
          url: "#",
          tapa: { archivo: "tapa_modulo_13.png", antetitulo: "Módulo 13", titulo: "Proyecto de Mejora Institucional (P.M.I.)", fondo: "linear-gradient(160deg, #E32153 0%, #6A1B9A 100%)" },
          descargasTitulo: "Material para descargar",
          descargas: [pendiente("Archivo 1"), pendiente("Archivo 2")],
        },
      ],
    },
    {
      titulo: "Articulación Primaria - Secundaria",
      documentos: [
        {
          acordeon: "Acompañar el ingreso a la escuela secundaria",
          titulo: "Acompañar el ingreso a la escuela secundaria",
          formato: "PDF",
          url: "#",
          tapa: { archivo: "tapa_acompanar_ingreso.png", antetitulo: "Articulación", titulo: "Acompañar el ingreso a la escuela secundaria", fondo: "linear-gradient(160deg, #8E24AA 0%, #48139C 100%)" },
          descargasTitulo: "Material para descargar",
          descargas: [pendiente("Archivo 1"), pendiente("Archivo 2")],
        },
        {
          acordeon: "Matemáticas en articulación",
          titulo: "Matemáticas en articulación: El pasaje de Séptimo Grado a Primer Año",
          formato: "PDF",
          url: "#",
          tapa: { archivo: "tapa_matematicas_articulacion.png", antetitulo: "Matemáticas en articulación", titulo: "El pasaje de Séptimo Grado a Primer Año", fondo: "linear-gradient(160deg, #F2662A 0%, #E42153 100%)" },
          descargasTitulo: "Material para descargar",
          descargas: [pendiente("Archivo 1"), pendiente("Archivo 2")],
          enlaces: [
            {
              titulo: "Plan Provincial de Matemática",
              detalle: "Material educativo / Formaciones",
              url: "https://campuseducativo.santafe.edu.ar/plan-provincial-de-matematica/",
            },
          ],
        },
      ],
    },
  ],
};
