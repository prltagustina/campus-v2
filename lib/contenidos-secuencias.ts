/* ─────────────────────────────────────────────
 * Contenidos de cada secuencia, para «Ver más contenidos» en los
 * repositorios de las áreas (mockup de Cami, Visuales Curricular,
 * 2026-12-04): debajo del título, la bajada (ejes + una oración de 15
 * palabras como máximo) y, al desplegar, la portada con cada eje y sus
 * contenidos (70 palabras como máximo).
 * Solo Ciencias Sociales 4° es el texto real de la propuesta de Agu; el
 * resto es una simulación con esas mismas condiciones, a partir del
 * apartado «Contenidos» de cada PDF (relevado el 2026-11-25). A validar con
 * cada equipo.
 * ───────────────────────────────────────────── */

export interface EjeContenidos {
  eje: string;
  /** Sub-eje, cuando la secuencia lo tiene (Matemática). */
  subeje?: string;
  items?: string[];
}

export interface ContenidosSecuencia {
  /** Nombre de la secuencia, cuando la tarjeta lleva otro (Matemática). */
  secuencia?: string;
  /** Breve descripción: una oración, 15 palabras como máximo. */
  descripcion?: string;
  ejes: EjeContenidos[];
}

/** Bajada de la fila: los ejes y la breve descripción. */
export function bajadaSecuencia(contenidos: ContenidosSecuencia) {
  return [contenidos.ejes.map((e) => e.eje.replace(/\.$/, "")).join(" · "), contenidos.descripcion].filter(Boolean).join(" · ");
}

/* ── Matemática: un eje por cuadernillo (lib/matematica-secuencias.ts) ── */
export const descripcionesMatematica: Record<string, string> = {
  "1ro-n1": "Juegos para leer, escribir y comparar números y descubrir regularidades de la serie.",
  "1ro-n1-1": "Construir un repertorio de sumas y restas memorizadas para resolver cálculos más complejos.",
  "1ro-n1-2": "Explorar, comparar y agrupar figuras planas a partir de sus lados y vértices.",
  "1ro-n1-3": "Resolver problemas de sumar y restar y construir estrategias propias de cálculo.",
  "2do-n1": "Ampliar el repertorio de sumas y restas memorizadas con decenas y centenas enteras.",
  "2do-n1-1": "Reconocer y comparar características de figuras planas copiándolas y describiéndolas.",
  "2do-n1-2": "Descubrir regularidades de la serie numérica y el valor posicional de las cifras.",
  "2do-n1-3": "Primeros problemas de multiplicar y repartir, con juegos y cálculos mentales.",
  "3ro-n1": "Reconocer propiedades de figuras planas y copiarlas o construirlas con regla y escuadra.",
  "3ro-n1-1": "Resolver problemas de transformación y comparación ampliando el repertorio de sumas y restas.",
  "3ro-n1-2": "Multiplicar y dividir por 10, 100 y 1000 y validar estrategias con calculadora.",
  "3ro-n1-3": "Leer, escribir y descomponer números grandes con medallas, cajeros y encuestas.",
  "4to-n1": "Explorar la tabla pitagórica y usar sus relaciones para multiplicar y dividir.",
  "4to-n1-1": "Identificar rectángulos, cuadrados y rombos por sus lados, ángulos y diagonales.",
  "5to-n1": "Construir circunferencias y triángulos con regla y compás y clasificar triángulos por sus lados.",
  "5to-n1-1": "Multiplicar y dividir en situaciones cotidianas y construir algoritmos usando sus propiedades.",
  "6to-n1": "Calcular porcentajes para analizar descuentos, promociones y financiaciones.",
  "6to-n1-1": "Usar el cociente y el resto para resolver problemas de iteración.",
  "7mo-n1": "Analizar relaciones de proporcionalidad y sus representaciones a partir de los Juegos Suramericanos.",
  "7mo-n1-1": "Explorar regularidades en colecciones y polígonos para llegar a fórmulas.",
};

export const contenidosMatematica: Record<string, string[]> = {
  "1ro-n1": [
    "Uso de números de una, dos y más cifras al determinar y comparar cantidades y posiciones.",
    "Conteo de colecciones recitando la serie de 1 en 1 y de 10 en 10.",
    "Composición y descomposición aditiva de números mayores que 10.",
    "Regularidades de la serie numérica y valor posicional al leer, escribir y comparar números.",
    "Uso de la calculadora para analizar el valor de cada cifra.",
  ],
  "1ro-n1-1": [
    "Construcción y uso progresivo de un repertorio memorizado de sumas y restas: sumas que dan 10, sus restas asociadas, complementos a 10 y sumas de dígitos iguales.",
    "Procedimientos de cálculo de sumas y restas basados en descomposiciones aditivas y en las propiedades conmutativa y asociativa.",
  ],
  "1ro-n1-2": [
    "Exploración y comparación de figuras planas: cantidad de lados y vértices, lados rectos y curvos, lados iguales.",
    "Copiado de figuras con modelo presente y composición de figuras a partir de otras.",
    "Descripción oral y escrita: adivinanzas, mensajes y conjeturas argumentadas.",
    "Agrupamientos de figuras según características comunes.",
  ],
  "1ro-n1-3": [
    "Procedimientos de cálculo de sumas y restas basados en descomposiciones aditivas y en el cálculo horizontal.",
    "Propiedades conmutativa y asociativa de la adición.",
    "Sumas y restas con distintos significados: reunir, separar, agregar, avanzar, quitar y retroceder.",
  ],
  "2do-n1": [
    "Adición y sustracción con distintos significados.",
    "Repertorio memorizado de sumas y restas: decenas enteras que dan 100, complementos a 100 y sumas de centenas con números de una o dos cifras.",
    "Procedimientos de cálculo basados en las propiedades conmutativa y asociativa.",
  ],
  "2do-n1-1": [
    "Exploración y comparación de figuras planas: cantidad de lados y vértices, lados rectos y curvos, lados iguales.",
    "Copiado de figuras con modelo presente.",
    "Producción de mensajes, conjeturas y análisis de afirmaciones argumentando su validez.",
    "Agrupamientos de figuras según características comunes.",
  ],
  "2do-n1-2": [
    "Regularidades en la serie numérica oral y escrita.",
    "Valor posicional al leer, nombrar, escribir y comparar números de una, dos, tres y más cifras.",
    "Uso de esas regularidades al operar con números.",
  ],
  "2do-n1-3": [
    "Multiplicación y división: proporcionalidad simple, organizaciones rectangulares y repartos equitativos.",
    "Análisis del resto con gráficos, sumas o restas reiteradas y cálculo mental.",
    "Escritura de las operaciones con los signos x, : e =.",
    "Repertorio memorizado: dobles y mitades, triples y tercios, por 5 y por 10.",
  ],
  "3ro-n1": [
    "Reconocimiento y comparación de figuras planas: lados, vértices, lados rectos y curvos, lados iguales y diagonales.",
    "Uso de la regla y la escuadra para copiar o construir figuras.",
  ],
  "3ro-n1-1": [
    "Sumas y restas para transformar y comparar cantidades: estado inicial, transformaciones y diferencias.",
    "Repertorio memorizado: centenas enteras que dan 1.000, restas asociadas y complementos a 1.000.",
    "Sumas de centenas enteras y sus restas asociadas.",
  ],
  "3ro-n1-2": [
    "Multiplicación y división en problemas de proporcionalidad y organizaciones rectangulares.",
    "Repertorio memorizado de multiplicaciones y divisiones por 10, 100 y 1000.",
    "Uso de la calculadora para construir y validar estrategias de cálculo.",
  ],
  "3ro-n1-3": [
    "Lectura, escritura y comparación de números de cuatro y más cifras.",
    "Composiciones y descomposiciones aditivas y multiplicativas (2.345 = 2x1.000 + 3x100 + 4x10 + 5).",
    "Valor de cada cifra según su posición, con calculadora.",
    "Interpretación de encuestas simples en tablas, gráficos de barras y pictogramas.",
  ],
  "4to-n1": [
    "Multiplicación y división con el significado de proporcionalidad directa.",
    "Repertorio memorizado de multiplicaciones y divisiones y relaciones en la tabla pitagórica.",
    "Propiedades conmutativa, asociativa y distributiva respecto de la suma.",
  ],
  "4to-n1-1": [
    "Propiedades de rectángulos, cuadrados y rombos: lados, ángulos rectos y diagonales.",
    "Copiado y comunicación de figuras a partir de pistas.",
    "Construcción de figuras con instrumentos geométricos o software, analizando si la construcción es única.",
  ],
  "5to-n1": [
    "Circunferencia y círculo como lugar geométrico.",
    "Construcción de triángulos con regla, escuadra y compás: unicidad y propiedad triangular.",
    "Clasificación de triángulos según la longitud de sus lados.",
  ],
  "5to-n1-1": [
    "Multiplicación y división en la proporcionalidad directa, con fracciones y decimales.",
    "División como reparto y partición: análisis del resto y razonabilidad del resultado.",
    "Propiedades de la suma y la multiplicación para fundamentar cálculos.",
    "Algoritmos de multiplicación por números de una y más cifras.",
  ],
  "6to-n1": [
    "El porcentaje como constante de proporcionalidad directa.",
    "Equivalencias entre fracciones, decimales y porcentajes.",
    "Análisis de descuentos, promociones y financiaciones en tablas y folletos.",
    "Cálculo de porcentajes para evaluar la conveniencia según el precio final y los plazos.",
  ],
  "6to-n1-1": [
    "División con el significado de iteración, usando el cociente y el resto.",
    "Relación entre dividendo, divisor, cociente y resto: D = d × c + r, con r < d.",
  ],
  "7mo-n1": [
    "Proporcionalidad directa, inversa y situaciones que no lo son.",
    "Conjeturas sobre la variación de perímetros y áreas.",
    "Representación de relaciones entre variables en lenguaje coloquial, tablas y gráficos.",
  ],
  "7mo-n1-1": [
    "Producción y validación de fórmulas para problemas de conteo.",
    "Suma de los ángulos interiores de polígonos convexos.",
    "Conjeturas sobre la variación del perímetro en figuras regulares, rectángulos y triángulos isósceles.",
  ],
};

/* ── Secuencias de las otras áreas ── */
export const contenidosCienciasSociales4to: ContenidosSecuencia = {
  descripcion: "Recorrido por la conquista, la fundación y la vida en la Santa Fe colonial.",
  ejes: [
    {
      eje: "Las sociedades en el tiempo. Cambios y continuidades.",
      items: [
        "El territorio argentino a través de la cartografía histórica. Cambios y continuidades.",
        "Conquista y ocupación del actual territorio argentino: fundación de Santa Fe y su traslado al sitio actual.",
        "La ciudad colonial: instituciones, jerarquías sociales, mestizajes, sistemas de trabajo forzado.",
        "Distintas fuentes de información primarias y secundarias: escritas, gráficas, cartográficas, orales, audiovisuales.",
      ],
    },
  ],
};

export const contenidosCienciasNaturales5to: ContenidosSecuencia = {
  descripcion: "La alimentación como hecho cultural y de salud, con experiencias en el laboratorio escolar.",
  ejes: [
    {
      eje: "Los seres vivos: unidad, diversidad, interacciones y cambios",
      items: [
        "Alimentación y cultura: comida, alimento y nutriente.",
        "Guías alimentarias para la población argentina y seguridad alimentaria.",
        "La salud como construcción social: promoción y prevención.",
        "Uso de instrumental en el laboratorio escolar.",
      ],
    },
    { eje: "Materiales: composición, propiedades y cambios", items: ["Mezclas homogéneas y heterogéneas."] },
  ],
};

const EF_UNO_MISMO = "Prácticas corporales motrices y ludomotrices referidas al conocimiento y a la disponibilidad de uno mismo";
const EF_CON_OTROS = "Prácticas corporales motrices y ludomotrices en interacción con otras personas";

export const contenidosEducacionFisica1ro: ContenidosSecuencia = {
  descripcion: "Juegos para conocer el propio cuerpo, ubicarse en el espacio y jugar con otros.",
  ejes: [
    {
      eje: EF_UNO_MISMO,
      items: [
        "Conciencia del esquema corporal: sentir, pensar y hacer.",
        "Ubicación del cuerpo en el espacio.",
        "Orientación y organización del tiempo.",
        "Habilidades motoras básicas.",
      ],
    },
    { eje: EF_CON_OTROS, items: ["Juegos simbólicos con roles, situaciones y acuerdos."] },
  ],
};

export const contenidosEducacionFisica4to: ContenidosSecuencia = {
  descripcion: "Juegos reglados y de iniciación deportiva para coordinar, acordar y jugar con otros.",
  ejes: [
    {
      eje: EF_UNO_MISMO,
      items: ["Habilidades motoras de transición con predominio coordinativo.", "Capacidades coordinativas y condicionales para jugar."],
    },
    {
      eje: EF_CON_OTROS,
      items: ["Juegos reglados que requieren acuerdos y modificaciones.", "Juegos de iniciación deportiva con sentido inclusivo."],
    },
  ],
};

export const contenidosArtesVisuales1ro: ContenidosSecuencia = {
  descripcion: "Explorar formas y espacios del entorno con ojos de artista y crear pequeñas instalaciones.",
  ejes: [
    {
      eje: "Apreciación",
      items: ["Percepción del entorno cercano con todos los sentidos.", "Ideas y sensaciones sobre producciones propias y de pares."],
    },
    { eje: "Artes visuales en contexto", items: ["Obras de arte en la vía pública, en casa y en la escuela."] },
    {
      eje: "Producción visual",
      items: [
        "Formas grandes, pequeñas, abiertas y cerradas: manchas, recortes, trazos y estampados.",
        "Relaciones entre formas y espacio, y creación de pequeñas instalaciones.",
      ],
    },
  ],
};

export const contenidosMusica5to: ContenidosSecuencia = {
  descripcion: "El chamamé y las músicas del Litoral: escucha, canto y ejecución corporal.",
  ejes: [
    {
      eje: "Músicas en contexto",
      items: ["El chamamé: poéticas, instrumentos, ritmos y aportes del pueblo guaraní.", "Intérpretes y compositores del folclore argentino."],
    },
    {
      eje: "Apreciación",
      items: ["Escucha de la Leyenda de la Yerba Mate y del ritmo birrítmico 6/8 y 3/4.", "Otras especies musicales del Litoral."],
    },
    { eje: "Producción musical", items: ["Interpretación vocal de El mate y la luna.", "Ejecución corporal concertada del chamamé."] },
  ],
};

/** La misma secuencia (y los mismos contenidos) en los cinco idiomas. */
export const contenidosLenguasExtranjeras: ContenidosSecuencia = {
  descripcion: "Proyecto para crear una mascota mundialista inspirada en la fauna de Santa Fe.",
  ejes: [
    { eje: "Lectura", items: ["Imágenes, íconos y paratextos como apoyo para comprender.", "Lectura de fichas técnicas, adivinanzas y consignas."] },
    { eje: "Escritura", items: ["Producción de fichas técnicas y perfiles, en forma colaborativa e individual."] },
    { eje: "Oralidad", items: ["Frases rutinarias y vocabulario del entorno cercano.", "Preguntas y respuestas breves sobre uno mismo y el entorno."] },
    { eje: "Reflexión sobre la lengua", items: ["Géneros textuales, género y número, y palabras similares al español."] },
    { eje: "Reflexión intercultural", items: ["Diversidad de lenguas y variedades del español en la comunidad y el mundo."] },
  ],
};

/* ── Articulación Primaria-Secundaria («¡Aprender a estudiar!») ── */
export const contenidosArticulacionEstudiantes: ContenidosSecuencia = {
  descripcion: "Actividades para aprender a estudiar con autonomía en el pasaje a la secundaria.",
  ejes: [
    {
      eje: "Técnicas de estudio",
      items: ["Esquemas y mapas conceptuales.", "Subrayado.", "Claves para entender el texto.", "Línea de tiempo."],
    },
  ],
};

export const contenidosArticulacionDocentes: ContenidosSecuencia = {
  descripcion: "Guía para acompañar las actividades de comprensión lectora y técnicas de estudio.",
  ejes: [
    {
      eje: "Comprensión lectora",
      items: [
        "Comenzamos: anticipar sentidos y reflexionar sobre la propia lectura.",
        "Comprendemos: vocabulario, jerarquización, inferencias e intuición lectora.",
        "¡A escribir!: textos breves para consolidar lo comprendido.",
        "Técnicas de estudio: mapas conceptuales, esquemas y síntesis gráficas.",
      ],
    },
  ],
};
