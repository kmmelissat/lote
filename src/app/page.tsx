import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/features/landing/ui/Encabezado";
import { JsonLd } from "@/lib/jsonld";
import { urlSitio } from "@/lib/sitio";
import { createClient } from "@/lib/supabase/server";
import { textos } from "@/lib/textos";

export const metadata: Metadata = {
  title: { absolute: textos.landing.titulo },
  description: textos.landing.descripcion,
  keywords: [...textos.landing.palabrasClave],
  alternates: { canonical: "/" },
  openGraph: { title: textos.landing.titulo, description: textos.landing.descripcion, url: "/", locale: "es_SV", type: "website" },
  twitter: { card: "summary_large_image", title: textos.landing.titulo, description: textos.landing.descripcion },
  robots: { index: true, follow: true },
};

// Datos estructurados: qué es Punch (una aplicación gratis para empezar), para los buscadores.
const datosEstructurados = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: textos.nombre,
  description: textos.landing.descripcion,
  url: urlSitio,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "es",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const t = textos.landing.construccion;

// La portada se ve sin sesión: avisa que Punch está en construcción y lista lo que ya funciona.
export default async function Portada() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <div className="min-h-dvh bg-superficie">
      <JsonLd datos={datosEstructurados} />
      <Encabezado conSesion={Boolean(data?.claims)} />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12">
        <section className="flex flex-col items-start gap-3 rounded-[24px] border border-dashed border-borde-control bg-gris-50 p-6 md:p-8">
          <span className="rounded-lg border border-linea bg-superficie px-2 py-1 text-xs font-medium uppercase tracking-wide">{t.etiqueta}</span>
          <h1 className="text-2xl font-semibold md:text-3xl">{t.titulo}</h1>
          <p className="max-w-2xl text-texto-2">
            {t.texto}{" "}
            <a href={`mailto:${t.correo}`} className="font-medium text-texto underline">
              {t.correo}
            </a>
            .
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">{t.funciones}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {t.grupos.map((g) => (
              <div key={g.titulo} className="rounded-[24px] border border-linea p-5">
                <h3 className="font-semibold">{g.titulo}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-texto-2">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Google pide que la portada enlace la política de privacidad (verificación de OAuth) */}
        <footer className="flex gap-4 border-t border-linea pt-6 text-sm text-texto-2">
          <Link href="/privacidad" className="underline">
            {textos.pie.privacidad}
          </Link>
          <Link href="/terminos" className="underline">
            {textos.pie.terminos}
          </Link>
        </footer>
      </main>
    </div>
  );
}
