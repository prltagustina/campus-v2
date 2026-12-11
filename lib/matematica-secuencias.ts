import { contenidosMatematica, descripcionesMatematica, type ContenidosSecuencia } from "@/lib/contenidos-secuencias";

/* ─────────────────────────────────────────────
 * Cuadernillos de Matemática (Primaria): la secuencia didáctica de cada uno y
 * su portada nueva.
 * - Secuencia, eje y sub-eje: planilla «Carátulas Matemática» del equipo
 *   (2026-12-11). Sin punto final; las portadas sí lo llevan.
 * - Portada: simulación del sistema de portadas nuevo (diapositiva 10 de
 *   "Sistema de portadas - Secuencias Didácticas"), un tono de la paleta por
 *   grado, con el título, el eje y el sub-eje de la planilla. Generadas aparte
 *   y copiadas a /public/portadas/nuevas.
 * La bajada es la descripción que acompaña al nombre del archivo en los
 * repositorios (Diseño Curricular y Plan Provincial de Matemática).
 * ───────────────────────────────────────────── */

const NO = "Números y operaciones";
const GM = "Geometría y medida";
const AF = "Iniciación al álgebra y funciones";
const NAT = "Números naturales y sistema de numeración";
const OP = "Operaciones";
const FIG = "Figuras geométricas";

const secuencias: Record<string, { secuencia: string; eje: string; subeje?: string }> = {
  "1ro-n1": { secuencia: "Conociendo los números y el sistema de numeración", eje: NO, subeje: NAT },
  "1ro-n1-1": { secuencia: "Entre sumas y restas: construyendo un repertorio de cálculos memorizados en 1er grado", eje: NO, subeje: OP },
  "1ro-n1-2": { secuencia: "¡Figuras en juego!", eje: GM, subeje: FIG },
  "1ro-n1-3": { secuencia: "Operaciones de suma y resta: construyendo estrategias de cálculos", eje: NO, subeje: OP },
  "2do-n1": { secuencia: "Entre sumas y restas: construyendo un repertorio de cálculos memorizados", eje: NO, subeje: OP },
  "2do-n1-1": { secuencia: "Figuras bajo la lupa", eje: GM, subeje: FIG },
  "2do-n1-2": { secuencia: "Los números tienen secretos", eje: NO, subeje: NAT },
  "2do-n1-3": { secuencia: "Entre sapos, fichas y cálculos", eje: NO, subeje: OP },
  "3ro-n1": { secuencia: "Exploradores de figuras", eje: GM, subeje: FIG },
  "3ro-n1-1": { secuencia: "Cálculos de suma y resta: ampliando el repertorio de cálculos memorizados", eje: NO, subeje: OP },
  "3ro-n1-2": { secuencia: "Cálculos de multiplicar y dividir: ampliando el repertorio de cálculos memorizados", eje: NO, subeje: OP },
  "3ro-n1-3": { secuencia: "Del medallero al cajero: números en juego", eje: NO, subeje: NAT },
  "4to-n1": { secuencia: "Entre productos, cocientes y secretos de las tablas", eje: NO, subeje: OP },
  "4to-n1-1": { secuencia: "Figuras bajo la lupa: entre pistas, propiedades y diagonales", eje: GM, subeje: FIG },
  "5to-n1": { secuencia: "Circunferencias y triángulos: construcciones con regla y compás", eje: GM, subeje: FIG },
  "5to-n1-1": { secuencia: "Entre figuritas, camisetas y recetas", eje: NO, subeje: OP },
  "6to-n1": { secuencia: "Entre descuentos y promociones: aprendiendo sobre porcentajes", eje: NO, subeje: OP },
  "6to-n1-1": { secuencia: "Una vuelta por el mundo de las divisiones", eje: NO, subeje: OP },
  "7mo-n1": { secuencia: "Juegos suramericanos 2026", eje: AF },
  "7mo-n1-1": { secuencia: "Patios, bordes y polígonos: el camino hacia las fórmulas", eje: AF },
};

export type ClaveCuadernillo = keyof typeof secuencias;

/** Portada nueva, bajada y contenidos del cuadernillo (clave: "1ro-n1",
 * "4to-n1-1"...). */
export function cuadernilloMatematica(clave: ClaveCuadernillo) {
  const { secuencia, eje, subeje } = secuencias[clave];
  const contenidos: ContenidosSecuencia = { secuencia, descripcion: descripcionesMatematica[clave], ejes: [{ eje, subeje, items: contenidosMatematica[clave] }] };
  return {
    portada: `/portadas/nuevas/matematica-${clave}.jpg`,
    bajada: `Secuencia didáctica: ${secuencia}\u00a0· ${eje}`,
    contenidos,
  };
}
