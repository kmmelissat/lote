import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

type Variante = "mango" | "claro" | "teal";

/**
 * El botón de la landing: borde y sombra dura, que "salta" al pasar el mouse y se hunde al tocarlo.
 * `enOscuro` cambia el borde y la sombra a crema para fondos verde oscuro.
 */
export function BotonPublico<T extends string>({
  href,
  children,
  variante = "mango",
  chico = false,
  enOscuro = false,
  className = "",
}: {
  href: Route<T>;
  children: ReactNode;
  variante?: Variante;
  chico?: boolean;
  enOscuro?: boolean;
  className?: string;
}) {
  const color = enOscuro
    ? "bg-white text-teal-oscuro hover:bg-gris-50"
    : variante === "mango"
      ? "bg-teal-oscuro text-white hover:bg-teal"
      : variante === "teal"
        ? "bg-teal text-white hover:bg-teal-oscuro"
        : "border border-linea bg-superficie text-teal-oscuro hover:bg-gris-50";
  return (
    <Link
      href={href}
      data-cta=""
      className={`inline-flex ${chico ? "h-10 px-5 text-sm" : "h-12 px-7 text-base"} items-center justify-center gap-2 rounded-full font-semibold transition-colors ${color} ${className}`}
    >
      {children}
    </Link>
  );
}

