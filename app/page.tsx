import { VideoEmbed, DocumentoHero } from "@/components/v3/content-blocks";
import { CurricularWheel } from "@/components/v3/curricular-wheel";
import { TimelineSection } from "@/components/landing/timeline-section";
import { AjusteApiladoMovil } from "@/components/v3/ajuste-apilado-movil";

const INTRO_COPY =
  "Un marco común que orienta qué enseñar, cómo hacerlo y con qué propósito.\n\nUna política concreta para garantizar una enseñanza de calidad, centrada en los aprendizajes claves para las infancias del siglo XXI, en sus derechos, sus intereses y sus desafíos.\n\nUna hoja de ruta en la que cada docente tiene el rol insustituible de convertir este diseño en prácticas situadas y significativas.";

const INTRO_COPY_EDITORIAL = [
  ["Un marco común que orienta qué", "enseñar, cómo hacerlo y con qué", "propósito."],
  ["Una política concreta para garantizar", "una enseñanza de calidad, centrada en", "los aprendizajes claves para las", "infancias del siglo XXI, en sus", "derechos, sus intereses y sus desafíos."],
  ["Una hoja de ruta en la que cada", "docente tiene el rol insustituible de", "convertir este diseño en prácticas", "situadas y significativas."],
] as const;

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* sticky top-0 + z-index creciente (presentación < documento < rueda <
         historia): cada sección queda pegada arriba mientras la siguiente la
         tapa al scrollear, apilándose como tarjetas - sin bordes/sombras
         nuevas (el "apilado" lo da el propio scroll, no un estilo agregado).
         Sin padding-top propio en ninguna de las stickeadas (se quitó el
         pt-6/pt-5/etc que tenían): con padding, al quedar pegada arriba
         dejaba un hueco vacío entre el borde de la ventana y el contenido
         (se notaba como "mal encastrada", no a la línea superior). bg-white
         en las dos primeras: sin fondo propio, dejaban ver lo que quedaba
         pegado debajo por el padding lateral mientras están stuck.
         Ninguna de las stickeadas tiene overflow/max-h propio ni en un hijo
         (se probaron las dos formas): position:sticky + overflow:auto, ya
         sea en el MISMO elemento o en un hijo adentro, termina rompiendo el
         sticky en mobile real o tapando botones de forma inconsistente
         entre navegadores - nada de scroll de respaldo acá. En cambio, el
         contenido de "documento" se achicó lo necesario (ver
         .documento-hero--compact en globals.css) para entrar siempre sin
         scroll en una pantalla de celular real, y "rueda" apoya solo en el
         scroll propio de su acordeón (wheel-accordion--scroll en
         globals.css), que NO es sticky — un descendiente no-sticky con su
         propio scroll no tiene ese problema.
         "historia" usa relative (no sticky): no necesita quedar pegada (es
         la última, nada la tapa a ella) - pero sí necesita estar
         posicionada (con z-index propio) para pintarse ARRIBA de "rueda" al
         taparla; un hermano sin position siempre se pinta DEBAJO de uno con
         position, sin importar el orden en el DOM - además, al ser la
         última, con sticky se liberaba casi al instante en vez de quedar
         pegada un buen tramo (caso límite de cuando no hay nada después que
         la empuje).
         En mobile, documento / rueda / historia llevan las esquinas de arriba
         redondeadas (como las tarjetas de desktop): al apilarse, en las
         esquinas asoma la sección de atrás. Sin overflow en estos wrappers
         (rompería el sticky): el redondeo se repite en los fondos de adentro
         (documento-hero en globals.css, tarjeta de CurricularWheel). Sin
         la sombra interna que tenían en mobile (inset 0 14px 24px): quedaba
         tapada por los fondos de adentro salvo en los costados, y ahí
         ensuciaba las esquinas del documento (se veían como manchas blancas
         en vez de transparencia), la franja de abajo de la rueda y las
         esquinas de la historia (se veían oscuras).
         AjusteApiladoMovil: en celular, la sección que no entra entera arriba
         de la barra móvil sube lo que le sobra antes de fijarse, así no queda
         nada suyo (los botones del documento) escondido debajo de la barra. */}
      <AjusteApiladoMovil ids={["presentacion", "documento", "rueda"]} />
      <div id="presentacion" className="sticky top-0 z-10 bg-white">
        {/* Sin overrides de padding lateral/inferior ni de esquinas (antes iba
           pegado a los bordes en mobile, sin redondear): mismo tratamiento
           que el video de "Presentación audiovisual" en cada área. Sí se
           pisa el padding superior en desktop (md:!pt-0, no el !pt-[14px]
           por default): tiene que arrancar a la misma altura que el botón
           "Inicio" del rail, si no queda más abajo. */}
        <VideoEmbed
          videoId="eu8CYPbjehE"
          title="Presentación Diseño Curricular de la Provincia de Santa Fe"
          // Más aire en mobile (antes 16px arriba / costados / abajo, se veía
          // todo pegado): 20px a los costados como el resto de las secciones.
          className="!px-5 !pb-8 md:!px-[14px] md:!pb-[14px]"
          topClassName="!pt-6 md:!pt-0"
        />
      </div>
      <div id="documento" className="sticky top-0 z-20 bg-white max-md:rounded-t-2xl max-md:bg-[#494963] max-md:pb-12">
        <DocumentoHero
          eyebrow=""
          titulo="Diseño Curricular para la Educación Primaria de Santa Fe"
          tituloEditorial={["Diseño Curricular", "para la Educación", "Primaria de Santa Fe"]}
          descripcion={INTRO_COPY}
          descripcionEditorial={INTRO_COPY_EDITORIAL}
          portadaSrc="/images/portada-diseno-curricular.png"
          pdfUrl="https://campuseducativo.santafe.edu.ar/wp-content/uploads/sites/3/2026/04/diseno-curricular-para-la-educacion-primaria-de-la-provincia-de-santa-fe.pdf"
          accent="#EDEDF0"
          accentText="#494963"
          secondaryHref="/area/marco-general"
          tiltedCover
          compact
        />
      </div>
      <div id="rueda" className="sticky top-0 z-30 bg-[#E5E5EA] max-md:rounded-t-2xl md:bg-transparent"><CurricularWheel /></div>
      <div id="historia" className="v3-section relative z-40 !border-0 !px-0 !pb-0 !pt-0 max-md:!border-0 max-md:!pt-8 max-md:[box-shadow:none] max-md:rounded-t-2xl bg-white md:!px-[14px] md:!pb-[14px] md:bg-transparent">
        {/* Fondos alternados para que el apilado se distinga: rueda #E5E5EA,
           historia blanca y footer gris (antes rueda #F1F1F4 e historia
           #F3F3F5, casi iguales entre sí y al footer). */}
        <div className="w-full overflow-hidden rounded-none border-0 bg-white md:rounded-2xl"><TimelineSection /></div>
      </div>
    </div>
  );
}
