import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import sharp from "sharp";
import { urlFoto } from "./fotos";
import { textos } from "./textos";

// Lo que comparten las imágenes de vista previa (las que se ven al pegar un enlace en WhatsApp o Instagram):
// tamaño, colores de la marca, fuentes, el isotipo y las fotos ya listas para dibujar.

export const TAMANO_OG = { width: 1200, height: 630 };

/**
 * Dibuja la imagen y la entrega en JPEG: con fotos, el PNG pasa de 600 KB y WhatsApp deja de mostrar la
 * vista previa pasados unos 300 KB.
 */
export async function imagenOg(contenido: ReactElement): Promise<Response> {
  const png = await new ImageResponse(contenido, { ...TAMANO_OG, fonts: await fuentesOg() }).arrayBuffer();
  const jpg = await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}

export const COLOR = {
  tealOscuro: "#292929",
  teal: "#4b4b4b",
  crema: "#f8f8f8",
  limon: "#dfdfdf",
  rosa: "#b3b3b3",
  rosaPalido: "#f0f0f0",
  celeste: "#c4c4c4",
  mango: "#acacac",
  blanco: "#ffffff",
  texto2: "#626262",
};

const fuente = (archivo: string) => readFile(join(process.cwd(), "assets/fuentes", archivo));

let fuentes: ReturnType<typeof cargarFuentes> | null = null;
async function cargarFuentes() {
  const [jakarta500, jakarta700, fredoka] = await Promise.all([fuente("jakarta-500.ttf"), fuente("jakarta-700.ttf"), fuente("fredoka-600.ttf")]);
  return [
    { name: "Jakarta", data: jakarta500, weight: 500 as const, style: "normal" as const },
    { name: "Jakarta", data: jakarta700, weight: 700 as const, style: "normal" as const },
    { name: "Fredoka", data: fredoka, weight: 600 as const, style: "normal" as const },
  ];
}

/** Las fuentes se leen una sola vez por proceso. */
export const fuentesOg = () => (fuentes ??= cargarFuentes());

let iso: Promise<string> | null = null;
/** El isotipo de Punch, listo para un <img>. */
export function isoOg(): Promise<string> {
  return (iso ??= readFile(join(process.cwd(), "public/punch.svg"), "utf8").then((svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`));
}

/**
 * Una foto del bucket como PNG cuadrado (el dibujante de imágenes no entiende WebP). null si no se pudo:
 * la imagen se arma igual, sin esa foto.
 */
export async function fotoOg(ruta: string | null | undefined, lado = 600): Promise<string | null> {
  if (!ruta) return null;
  try {
    const r = await fetch(urlFoto(ruta));
    if (!r.ok) return null;
    const png = await sharp(Buffer.from(await r.arrayBuffer())).resize(lado, lado, { fit: "cover" }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** El logo de Punch, igual que en la app: el isotipo y "punch." en minúscula. */
export function LogoOg({ iso, escala = 1 }: { iso: string; escala?: number }) {
  return (
    <div style={{ display: "flex", alignSelf: "flex-start", alignItems: "center", gap: 10 * escala }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iso} width={48 * escala} height={46 * escala} alt="" />
      <div style={{ display: "flex", fontFamily: "Fredoka", fontSize: 38 * escala, color: COLOR.tealOscuro, lineHeight: 1 }}>
        {textos.nombre.toLowerCase()}
        <span style={{ color: COLOR.celeste }}>.</span>
      </div>
    </div>
  );
}

/** Una foto pegada como sticker: borde blanco grueso, sombra dura y un giro. Sin foto, un cuadro limón con el isotipo. */
export function StickerOg({ foto, lado, giro, iso, sombra = COLOR.tealOscuro }: { foto: string | null; lado: number; giro: number; iso: string; sombra?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: lado,
        height: lado,
        background: COLOR.limon,
        border: `8px solid ${COLOR.blanco}`,
        borderRadius: 28,
        boxShadow: `10px 10px 0 0 ${sombra}`,
        transform: `rotate(${giro}deg)`,
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto ? <img src={foto} width={lado - 16} height={lado - 16} alt="" style={{ objectFit: "cover" }} /> : <img src={iso} width={lado / 2.5} height={lado / 2.5} alt="" />}
    </div>
  );
}

/** Si la tienda o el producto ya no existen: la marca sola, para que el enlace igual se vea bien. */
export function VaciaOg({ iso }: { iso: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: COLOR.crema }}>
      <LogoOg iso={iso} escala={3} />
    </div>
  );
}
