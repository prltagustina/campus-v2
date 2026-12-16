import Image from "next/image";
import { AppWindow, Facebook, Instagram, Twitter, Youtube } from "lucide-react";

/**
 * Footer institucional del Campus (pedido del Ministerio, 2026-12-15): el
 * mismo pie de campuseducativo.santafe.edu.ar/diseno-curricular, en todas
 * las vistas. Fondo gris claro, logo de Santa Fe + Ministerio de Educación y
 * las redes del Ministerio. En celular va centrado, con el logo apilado.
 * Imágenes del WordPress del Ministerio con `unoptimized`: el optimizador de
 * Vercel no llega a ese servidor.
 */
const WP = "https://campuseducativo.santafe.edu.ar/wp-content/uploads/sites/3/2024/08";

const redes = [
  { href: "https://www.facebook.com/MinEducacionSFe", label: "Facebook del Ministerio de Educación", icon: Facebook },
  { href: "https://twitter.com/GobSantaFe", label: "Twitter del Gobierno de Santa Fe", icon: Twitter },
  { href: "https://www.instagram.com/ministerioeducacionsf/", label: "Instagram del Ministerio de Educación", icon: Instagram },
  { href: "https://www.youtube.com/user/GobSantaFe", label: "YouTube del Gobierno de Santa Fe", icon: Youtube },
  { href: "https://www.santafe.gov.ar/gestioneducativa/#/portal", label: "Portal de Gestión Educativa", icon: AppWindow },
];

export function InstitutionalFooter({ conBarraMovil = false, className = "" }: { conBarraMovil?: boolean; className?: string }) {
  return (
    // conBarraMovil: en celular el footer lleva debajo el lugar de la barra
    // fija, así el gris llega hasta abajo (antes quedaba una franja blanca).
    // Espaciado amplio (pt-12, gap-9, redes gap-8): con menos, logo, texto y
    // redes quedaban amontonados, sobre todo en las páginas cortas.
    <footer className={`bg-[#EBEDEC] px-6 pt-12 text-[#7E7E8F] md:px-10 md:py-14 ${conBarraMovil ? "pb-[calc(3rem+5rem+env(safe-area-inset-bottom))]" : "pb-12"} ${className}`}>
      <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-9 md:flex-row md:justify-between">
        <a href="https://www.santafe.gov.ar/" target="_blank" rel="noopener noreferrer" aria-label="Gobierno de Santa Fe - Ministerio de Educación" className="flex flex-col items-center gap-4 md:block">
          {/* Celular: logo apilado y el ministerio debajo, como el original. */}
          <Image src={`${WP}/logo-footer.png`} alt="" width={124} height={82} unoptimized className="h-auto w-[82px] md:hidden" />
          <span className="text-sm md:hidden">Ministerio de Educación</span>
          <Image src={`${WP}/sf_footer.png`} alt="" width={399} height={51} unoptimized className="hidden h-auto w-[270px] md:block" />
        </a>
        <ul className="flex items-center gap-8 md:gap-7">
          {redes.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="block rounded-sm transition-colors duration-150 hover:text-[#494963] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#494963]">
                <Icon className="h-5 w-5 md:h-[18px] md:w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
