import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ---------------------------------------------------------------------------
//  Guion: la misma estructura para todas las plantillas
// ---------------------------------------------------------------------------
export type Categoria = "app" | "tienda" | "visita";
export type Punto = { t: string; e?: string; de?: "cliente" | "tienda" };
export type Guion = {
  id: string;
  cat: Categoria;
  plantilla: string;
  musica: string;
  gancho: string; // "\n" separa renglones
  sub?: string;
  emoji?: string;
  puntos: Punto[];
  cierre: string;
  nieve?: boolean;
  variante?: number; // cambia la paleta dentro de la plantilla
  /** Tiempos propios (versión con voz): gancho, punto y cierre en cuadros. */
  t?: { g: number; p: number; c: number };
  /** Locución: carpeta en public/sonidos/voz-lote/ (solo versión con voz). */
  voz?: boolean;
};

// Tiempos (múltiplos de 18 cuadros = un tiempo a 100 bpm)
export const T_GANCHO = 72;
export const T_PUNTO = 54;
export const T_CIERRE = 126;
export const tG = (g: Guion) => g.t?.g ?? T_GANCHO;
export const tP = (g: Guion) => g.t?.p ?? T_PUNTO;
export const tC = (g: Guion) => g.t?.c ?? T_CIERRE;
export const duracion = (g: Guion) =>
  tG(g) + g.puntos.length * tP(g) + tC(g);
/** Cuadro donde empieza a hablar la voz dentro de cada segmento. */
export const VOZ_RETRASO = 4;

export const DATOS = {
  whatsapp: "999 228 1699",
  direccion: "C. 134 x 55 y 53, Col. El Porvenir",
  ciudad: "Mérida, Yuc.",
  horario1: "Lun a Vie 7:00 a.m. – 10:00 p.m.",
  horario2: "Sáb y Dom 9:00 a.m. – 7:00 p.m.",
};

/** Renglones de información del cierre según el objetivo del anuncio. */
export const infoCierre = (cat: Categoria): string[] => {
  if (cat === "app")
    return [
      "Tienda en línea · ¡muy pronto!",
      "Síguenos para enterarte del lanzamiento",
    ];
  if (cat === "tienda") return [DATOS.direccion, `WhatsApp ${DATOS.whatsapp}`];
  return [DATOS.direccion, DATOS.horario1, DATOS.horario2];
};

export const lineas = (s: string) =>
  s.split("\n").map((l, i, arr) => (
    <React.Fragment key={i}>
      {l}
      {i < arr.length - 1 && <br />}
    </React.Fragment>
  ));

// ---------------------------------------------------------------------------
//  Plantilla: cada estilo aporta sus piezas y sus sonidos
// ---------------------------------------------------------------------------
export type PiezaProps = { g: Guion; i?: number; dur: number };
export type Plantilla = {
  Fondo: React.FC<{ g: Guion }>;
  Gancho: React.FC<PiezaProps>;
  Punto: React.FC<PiezaProps & { p: Punto; i: number }>;
  Cierre: React.FC<PiezaProps>;
  /** Capa encima de todo (marcos, cintillos, etc.) */
  Encima?: React.FC<{ g: Guion }>;
  sonidos: {
    gancho: [number, string, number][];
    punto: [number, string, number][];
    cierre: [number, string, number][];
  };
  /** Si es true, los puntos se quedan en pantalla (lista que se acumula). */
  acumula?: boolean;
};

const Nieve: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 50 }).map((_, i) => {
        const x = ((i * 211) % 1080) + Math.sin((frame + i * 17) / 25) * 30;
        const y = ((i * 397 + frame * (2 + (i % 4))) % 2000) - 60;
        const s = 8 + (i % 5) * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: s,
              background: "#fff",
              opacity: 0.85,
              boxShadow: "0 0 6px rgba(255,255,255,.8)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Motor: React.FC<{ g: Guion; plantilla: Plantilla }> = ({
  g,
  plantilla: P,
}) => {
  const { fps } = useVideoConfig();
  const n = g.puntos.length;
  const TG = tG(g);
  const TP = tP(g);
  const TC = tC(g);
  const inicioCierre = TG + n * TP;
  const voces: [number, string][] = g.voz
    ? [
        [VOZ_RETRASO, "gancho"],
        ...g.puntos.map(
          (_, i) => [TG + i * TP + VOZ_RETRASO, `p${i}`] as [number, string],
        ),
        [inicioCierre + VOZ_RETRASO, "cierre"],
      ]
    : [];
  const conVoz = (f: number) =>
    voces.some(([d], i) => {
      const fin = i + 1 < voces.length ? voces[i + 1][0] : d + TC;
      return f >= d && f < fin - 8;
    });
  const efectos: [number, string, number][] = [
    ...P.sonidos.gancho,
    ...g.puntos.flatMap((_, i) =>
      P.sonidos.punto.map(
        ([f, s, v]) =>
          [TG + i * TP + f, s, v] as [number, string, number],
      ),
    ),
    ...P.sonidos.cierre.map(
      ([f, s, v]) => [inicioCierre + f, s, v] as [number, string, number],
    ),
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {efectos.map(([desde, nombre, vol], i) => (
        <Sequence
          key={i}
          from={Math.max(0, desde)}
          durationInFrames={3 * fps}
          layout="none"
        >
          <Audio
            src={staticFile(`sonidos/${nombre}.wav`)}
            volume={conVoz(desde) ? vol * 0.6 : vol}
          />
        </Sequence>
      ))}
      {voces.map(([desde, archivo]) => (
        <Sequence
          key={archivo}
          from={desde}
          durationInFrames={TC + 30}
          layout="none"
        >
          <Audio
            src={staticFile(`sonidos/voz-lote/${g.id}/${archivo}.mp3`)}
            volume={1}
          />
        </Sequence>
      ))}
      <P.Fondo g={g} />
      <Sequence durationInFrames={TG}>
        <P.Gancho g={g} dur={TG} />
      </Sequence>
      {P.acumula ? (
        <Sequence from={TG} durationInFrames={n * TP}>
          {g.puntos.map((p, i) => (
            <Sequence
              key={i}
              from={i * TP}
              durationInFrames={(n - i) * TP}
              layout="none"
            >
              <P.Punto g={g} p={p} i={i} dur={(n - i) * TP} />
            </Sequence>
          ))}
        </Sequence>
      ) : (
        g.puntos.map((p, i) => (
          <Sequence
            key={i}
            from={TG + i * TP}
            durationInFrames={TP}
          >
            <P.Punto g={g} p={p} i={i} dur={TP} />
          </Sequence>
        ))
      )}
      <Sequence from={inicioCierre}>
        <P.Cierre g={g} dur={TC} />
      </Sequence>
      {g.nieve && <Nieve />}
      {P.Encima && <P.Encima g={g} />}
    </AbsoluteFill>
  );
};
