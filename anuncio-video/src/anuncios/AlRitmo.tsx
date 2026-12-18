import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import {
  AMARILLO,
  BLOQUE,
  BODY,
  clamp,
  Efecto,
  FUCSIA,
  IconoProducto,
  LogoCard,
  Pastilla,
  Pista,
  Locucion,
  hablando,
  Props,
  Sticker,
  TURQUESA,
  useResorte,
  VINO,
  WA,
} from "../comun";

export const DURACION_RITMO = 600; // 20 s, 100 bpm
const GOLPE = 18; // cuadros por tiempo (100 bpm a 30 fps)

type Palabra = {
  b: number; // tiempo en que entra
  d: number; // cuántos tiempos dura
  t: React.ReactNode;
  bg: string;
  c?: string;
  size?: number;
  icono?: number;
  logo?: boolean;
};

const NEGRO = "#120A10";
const PALABRAS: Palabra[] = [
  { b: 0, d: 1, t: "OYE", bg: FUCSIA, size: 260 },
  { b: 1, d: 1, t: "TÚ", bg: NEGRO, c: FUCSIA, size: 340 },
  { b: 2, d: 2, t: "SÍ, TÚ 👀", bg: AMARILLO, c: NEGRO, size: 190 },
  {
    b: 4,
    d: 2,
    t: (
      <>
        ¿TE GUSTA LA
        <br />
        PAPELERÍA?
      </>
    ),
    bg: TURQUESA,
    c: NEGRO,
    size: 118,
    icono: 0,
  },
  {
    b: 6,
    d: 2,
    t: (
      <>
        ¿LA
        <br />
        BISUTERÍA?
      </>
    ),
    bg: FUCSIA,
    size: 112,
    icono: 2,
  },
  {
    b: 8,
    d: 2,
    t: (
      <>
        ¿LAS
        <br />
        NOVEDADES?
      </>
    ),
    bg: VINO,
    c: AMARILLO,
    size: 112,
    icono: 4,
  },
  { b: 10, d: 1, t: "PUES…", bg: NEGRO, size: 220 },
  { b: 11, d: 3, t: "", bg: AMARILLO, logo: true },
  { b: 14, d: 1, t: "SE VA", bg: FUCSIA, size: 240 },
  { b: 15, d: 1, t: "A TU", bg: TURQUESA, c: NEGRO, size: 260 },
  { b: 16, d: 2, t: "CELULAR 📱", bg: NEGRO, c: AMARILLO, size: 150 },
  {
    b: 18,
    d: 2,
    t: (
      <>
        TIENDA
        <br />
        EN LÍNEA
      </>
    ),
    bg: FUCSIA,
    size: 180,
  },
  { b: 20, d: 1, t: "BUSCA", bg: AMARILLO, c: NEGRO, size: 220 },
  {
    b: 21,
    d: 1,
    t: (
      <>
        ARMA TU
        <br />
        CARRITO
      </>
    ),
    bg: TURQUESA,
    c: NEGRO,
    size: 160,
  },
  {
    b: 22,
    d: 2,
    t: (
      <>
        PIDE POR
        <br />
        WHATSAPP
      </>
    ),
    bg: WA,
    c: NEGRO,
    size: 150,
  },
  { b: 24, d: 1, t: "¡MUY", bg: FUCSIA, size: 300 },
  { b: 25, d: 1, t: "PRONTO!", bg: NEGRO, c: FUCSIA, size: 210 },
];
const CIERRE = 26 * GOLPE; // 468

const Golpe: React.FC<{ p: Palabra }> = ({ p }) => {
  const frame = useCurrentFrame();
  const esc = interpolate(frame, [0, 4, 8], [2.6, 0.94, 1], clamp);
  const sac = frame < 5 ? ((frame * 13) % 7) - 3 : 0;
  // "respira" en cada tiempo
  const latido = 1 + 0.04 * Math.max(0, 1 - (frame % GOLPE) / 6);
  const color = p.c ?? "#fff";
  return (
    <AbsoluteFill
      style={{
        background: p.bg,
        alignItems: "center",
        justifyContent: "center",
        transform: `translate(${sac * 6}px, ${sac * -4}px)`,
      }}
    >
      {/* franjas diagonales */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(-30deg, rgba(255,255,255,.07) 0 60px, transparent 60px 120px)",
          transform: `translateX(${(frame * 6) % 120}px)`,
        }}
      />
      {p.logo ? (
        <div
          style={{
            transform: `scale(${esc * latido}) rotate(${Math.sin(frame / 4) * 3}deg)`,
          }}
        >
          <LogoCard width={860} />
        </div>
      ) : (
        <div
          style={{
            transform: `scale(${esc * latido})`,
            padding: 70,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {p.icono !== undefined && (
            <div
              style={{
                width: 300,
                height: 300,
                borderRadius: 80,
                background: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 60,
                transform: `rotate(${Math.sin(frame / 3) * 8}deg)`,
              }}
            >
              <div style={{ transform: "scale(2)" }}>
                <IconoProducto tipo={p.icono} />
              </div>
            </div>
          )}
          <div
            style={{
              fontFamily: BLOQUE,
              fontSize: p.size ?? 200,
              lineHeight: 1.02,
              color,
              textAlign: "center",
              textShadow: `0 ${(p.size ?? 200) / 18}px 0 rgba(0,0,0,.25)`,
            }}
          >
            {p.t}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 9, 170);
  const b = useResorte(10, 10, 170);
  const c = useResorte(28, 12);
  const d = useResorte(44, 12);
  const latido = 1 + 0.03 * Math.max(0, 1 - (frame % GOLPE) / 8);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", padding: 80 }}
    >
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(165deg, #FF8FC4 0%, #FFC2DD 50%, #FFE7A8 100%)",
        }}
      />
      <div style={{ transform: `scale(${a * latido})` }}>
        <LogoCard width={520} />
      </div>
      <div style={{ marginTop: 50, transform: `scale(${b})` }}>
        <Sticker size={110}>
          Tienda en línea
          <br />
          <span style={{ color: VINO }}>¡muy pronto!</span>
        </Sticker>
      </div>
      <div
        style={{
          marginTop: 40,
          opacity: c,
          transform: `translateY(${(1 - c) * 50}px)`,
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: 46,
          color: VINO,
          textAlign: "center",
          lineHeight: 1.3,
        }}
      >
        La app ya está lista.
        <br />
        Estamos subiendo los productos.
      </div>
      <div style={{ marginTop: 50, transform: `scale(${d})` }}>
        <Pastilla bg={WA} size={54}>
          ¡Síguenos!
        </Pastilla>
      </div>
    </AbsoluteFill>
  );
};

const EFECTOS: Efecto[] = [
  ...PALABRAS.map(
    (p) =>
      [p.b * GOLPE, p.logo ? "boom" : "golpe", p.logo ? 0.6 : 0.55] as Efecto,
  ),
  [11 * GOLPE + 2, "brillo", 0.5],
  [24 * GOLPE - 12, "riser", 0.3],
  [CIERRE, "boom", 0.5],
  [CIERRE + 4, "final", 0.6],
  [CIERRE + 10, "pop", 0.6],
  [CIERRE + 28, "pop", 0.5],
  [CIERRE + 44, "pop", 0.6],
];

export const AlRitmo: React.FC<Props> = ({ musica = true, voz = false }) => (
  <AbsoluteFill>
    {voz && <Locucion ad="AlRitmo" />}
    <Pista
      musica={musica}
      atenuar={(f) => (voz && hablando("AlRitmo", f) ? 0.4 : 1)}
      bajarEfectos
      archivo="musica_dembow"
      total={DURACION_RITMO}
      efectos={EFECTOS}
      volumen={0.55}
    />
    {PALABRAS.map((p, i) => (
      <Sequence key={i} from={p.b * GOLPE} durationInFrames={p.d * GOLPE}>
        <Golpe p={p} />
      </Sequence>
    ))}
    <Sequence from={CIERRE}>
      <Cierre />
    </Sequence>
  </AbsoluteFill>
);
