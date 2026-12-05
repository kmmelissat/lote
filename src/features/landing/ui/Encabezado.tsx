import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { textos } from "@/lib/textos";

const t = textos.landing;
const BOTON = "inline-flex h-11 items-center rounded-[14px] px-4 text-sm font-medium";

export function Encabezado({ conSesion }: { conSesion: boolean }) {
  return (
    <header className="border-b border-linea bg-superficie">
      <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label={textos.nombre}>
          <Logo />
        </Link>
        <nav aria-label={t.menu} className="flex items-center gap-1">
          <Link href="/marketplace" className={`${BOTON} text-texto hover:underline max-sm:hidden`}>
            {t.enlaces[0].etiqueta}
          </Link>
          <Link href={conSesion ? "/inicio" : "/login"} className={`${BOTON} bg-teal-oscuro text-white`}>
            {conSesion ? t.irAlPanel : t.entrar}
          </Link>
        </nav>
      </div>
    </header>
  );
}
