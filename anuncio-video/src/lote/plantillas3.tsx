import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadPixel } from "@remotion/google-fonts/PressStart2P";
import {
  AMARILLO,
  BODY,
  clamp,
  FUCSIA,
  FUCSIA_2,
  LogoCard,
  TITLE,
  TURQUESA,
  useResorte,
  VINO,
} from "../comun";
import {
  duracion,
  infoCierre,
  lineas,
  Plantilla,
  tC,
  tG,
  tP,
} from "./motor";

const { fontFamily: ANTON } = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: PIXEL } = loadPixel("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});

const NEGRO = "#151018";
const Emoji: React.FC<{
  e?: string;
  size: number;
  style?: React.CSSProperties;
}> = ({ e, size, style }) =>
  e ? <div style={{ fontSize: size, lineHeight: 1, ...style }}>{e}</div> : null;

// ===========================================================================
//  9) TOP — lista numerada
// ===========================================================================
const TOP_PALETAS = [
  { bg: NEGRO, acento: FUCSIA_2, texto: "#fff", tarjeta: "#241A22" },
  { bg: AMARILLO, acento: FUCSIA, texto: NEGRO, tarjeta: "#fff" },
  { bg: TURQUESA, acento: VINO, texto: NEGRO, tarjeta: "#fff" },
];
const topPal = (v?: number) => TOP_PALETAS[(v ?? 0) % 3];

export const Top: Plantilla = {
  acumula: true,
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    const p = topPal(g.variante);
    return (
      <AbsoluteFill style={{ background: p.bg }}>
        <AbsoluteFill
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${p.acento}22 0 4px, transparent 4px 90px)`,
            transform: `translateX(${-(frame % 90)}px)`,
          }}
        />
      </AbsoluteFill>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const p = topPal(g.variante);
    const a = useResorte(0, 8, 180);
    const b = useResorte(12, 11);
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 80,
          opacity: fuera,
        }}
      >
        <div
          style={{
            fontFamily: ANTON,
            fontSize: 380,
            lineHeight: 0.9,
            color: p.acento,
            transform: `scale(${a}) rotate(-4deg)`,
            textShadow: "0 14px 0 rgba(0,0,0,.2)",
          }}
        >
          TOP {g.puntos.length}
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: ANTON,
            fontSize: 104,
            lineHeight: 1.02,
            color: p.texto,
            textAlign: "center",
            textTransform: "uppercase",
            transform: `translateY(${(1 - b) * 80}px)`,
            opacity: b,
          }}
        >
          {lineas(g.gancho)}
        </div>
        {g.emoji && (
          <Emoji
            e={g.emoji}
            size={160}
            style={{ marginTop: 40, transform: `scale(${b})` }}
          />
        )}
      </AbsoluteFill>
    );
  },
  Encima: ({ g }) => {
    const frame = useCurrentFrame();
    const p = topPal(g.variante);
    const fin = tG(g) + g.puntos.length * tP(g);
    const o = interpolate(
      frame,
      [tG(g), tG(g) + 8, fin - 6, fin],
      [0, 1, 1, 0],
      clamp,
    );
    return (
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: o,
          fontFamily: ANTON,
          fontSize: 70,
          color: p.acento,
          textTransform: "uppercase",
        }}
      >
        {g.sub ?? g.gancho.replace(/\n/g, " ")}
      </div>
    );
  },
  Punto: ({ g, p, i }) => {
    const frame = useCurrentFrame();
    const pal = topPal(g.variante);
    const n = g.puntos.length;
    const alto = 1500 / n;
    const x = interpolate(frame, [0, 10], [1200, 0], {
      ...clamp,
      easing: Easing.out(Easing.back(1.3)),
    });
    const num = n - i;
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 260 + i * alto,
          height: alto - 30,
          display: "flex",
          alignItems: "center",
          gap: 30,
          transform: `translateX(${x}px)`,
        }}
      >
        <div
          style={{
            fontFamily: ANTON,
            fontSize: Math.min(260, alto * 0.75),
            color: pal.acento,
            width: 190,
            textAlign: "center",
            textShadow: "0 10px 0 rgba(0,0,0,.2)",
          }}
        >
          {num}
        </div>
        <div
          style={{
            flex: 1,
            height: "100%",
            background: pal.tarjeta,
            borderRadius: 40,
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "0 36px",
            boxShadow: "0 14px 30px rgba(0,0,0,.25)",
            border: `5px solid ${pal.acento}`,
          }}
        >
          <Emoji e={p.e} size={Math.min(170, alto * 0.5)} />
          <div
            style={{
              fontFamily: ANTON,
              fontSize: Math.min(78, alto * 0.24),
              lineHeight: 1.05,
              color: pal.tarjeta === "#fff" ? NEGRO : "#fff",
              textTransform: "uppercase",
            }}
          >
            {lineas(p.t)}
          </div>
        </div>
      </div>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const p = topPal(g.variante);
    const barre = interpolate(frame, [0, 12], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const a = useResorte(10, 10, 150);
    const c = useResorte(30, 12);
    return (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            background: p.acento,
            clipPath: `inset(${(1 - barre) * 100}% 0 0 0)`,
          }}
        />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            padding: 80,
          }}
        >
          <div style={{ transform: `scale(${a})` }}>
            <LogoCard width={460} />
          </div>
          <div
            style={{
              marginTop: 50,
              fontFamily: ANTON,
              fontSize: 130,
              lineHeight: 1,
              color: "#fff",
              textAlign: "center",
              textTransform: "uppercase",
              transform: `scale(${a})`,
              textShadow: "0 10px 0 rgba(0,0,0,.2)",
            }}
          >
            {lineas(g.cierre)}
          </div>
          <div
            style={{
              marginTop: 40,
              opacity: c,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            {infoCierre(g.cat).map((l, i) => (
              <div
                key={i}
                style={{
                  fontFamily: BODY,
                  fontWeight: 900,
                  fontSize: i === 0 ? 44 : 38,
                  color: "#fff",
                  textAlign: "center",
                }}
              >
                {l}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "golpe", 0.8],
      [12, "swoosh", 0.5],
    ],
    punto: [
      [0, "swoosh", 0.5],
      [8, "golpe", 0.5],
    ],
    cierre: [
      [0, "whoosh", 0.6],
      [10, "pop", 0.7],
      [12, "final", 0.5],
    ],
  },
};

// ===========================================================================
//  10) MAPA — cómo llegar
// ===========================================================================
const PIN = (color: string) => (
  <svg width={150} height={200} viewBox="0 0 60 80">
    <path
      d="M30 78 C30 78 4 46 4 28 A26 26 0 0 1 56 28 C56 46 30 78 30 78Z"
      fill={color}
      stroke="#fff"
      strokeWidth={4}
    />
    <circle cx={30} cy={28} r={11} fill="#fff" />
  </svg>
);

export const Mapa: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    const total = duracion(g);
    const zoom = interpolate(frame, [0, total], [1, 1.18], clamp);
    const ruta = interpolate(
      frame,
      [tG(g) - 20, tG(g) + g.puntos.length * tP(g)],
      [1, 0],
      clamp,
    );
    const calle = (st: React.CSSProperties, nombre: string, rot = 0) => (
      <div
        style={{
          position: "absolute",
          background: "#FFFFFF",
          boxShadow: "0 0 0 6px #E8DCC4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...st,
        }}
      >
        <span
          style={{
            fontFamily: BODY,
            fontWeight: 900,
            fontSize: 30,
            color: "#8A7A6A",
            transform: `rotate(${rot}deg)`,
            whiteSpace: "nowrap",
          }}
        >
          {nombre}
        </span>
      </div>
    );
    return (
      <AbsoluteFill style={{ background: "#F3EBDD", overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "540px 860px",
          }}
        >
          {[
            [60, 120, 300, 300],
            [720, 1240, 320, 260],
            [80, 1380, 280, 380],
          ].map(([x, y, w, h], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: w,
                height: h,
                borderRadius: 40,
                background: "#CDE8B8",
              }}
            />
          ))}
          {calle({ left: 0, right: 0, top: 820, height: 90 }, "CALLE 134")}
          {calle({ left: 0, right: 0, top: 1500, height: 60 }, "Calle 136")}
          {calle({ left: 0, right: 0, top: 260, height: 60 }, "Calle 132")}
          {calle({ top: 0, bottom: 0, left: 300, width: 90 }, "CALLE 55", -90)}
          {calle({ top: 0, bottom: 0, left: 760, width: 90 }, "CALLE 53", -90)}
          <svg
            width={1080}
            height={1920}
            style={{ position: "absolute", inset: 0 }}
          >
            <path
              d="M 345 1920 L 345 865 L 540 865"
              stroke={FUCSIA}
              strokeWidth={16}
              fill="none"
              strokeDasharray="30 22"
              strokeLinecap="round"
              pathLength={1000}
              strokeDashoffset={0}
              style={{ clipPath: `inset(${ruta * 100}% 0 0 0)` }}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 600,
              top: 940,
              padding: "6px 18px",
              background: "#fff",
              borderRadius: 14,
              fontFamily: BODY,
              fontWeight: 900,
              fontSize: 26,
              color: VINO,
            }}
          >
            Col. El Porvenir
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },
  Encima: ({ g }) => {
    const frame = useCurrentFrame();
    const total = duracion(g);
    const cae = interpolate(frame, [4, 20], [-900, 0], {
      ...clamp,
      easing: Easing.bounce,
    });
    const zoom = interpolate(frame, [0, total], [1, 1.18], clamp);
    return (
      <div
        style={{
          position: "absolute",
          left: 540 - 75,
          top: 865 - 200,
          transform: `translateY(${cae}px) scale(${zoom})`,
          transformOrigin: "75px 200px",
        }}
      >
        {PIN(FUCSIA)}
        <div
          style={{
            position: "absolute",
            left: 35,
            top: 24,
            width: 80,
            height: 80,
            borderRadius: 40,
            overflow: "hidden",
            border: "4px solid #fff",
          }}
        >
          <Img
            src={staticFile("logo.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const a = useResorte(14, 11, 150);
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 120,
          opacity: fuera,
          transform: `translateY(${(1 - a) * -500}px)`,
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 50,
            padding: "36px 40px",
            boxShadow: "0 20px 40px rgba(90,60,30,.25)",
            textAlign: "center",
          }}
        >
          {g.emoji && <div style={{ fontSize: 110 }}>{g.emoji}</div>}
          <div
            style={{
              fontFamily: TITLE,
              fontWeight: 700,
              fontSize: 92,
              lineHeight: 1.05,
              color: FUCSIA,
            }}
          >
            {lineas(g.gancho)}
          </div>
          {g.sub && (
            <div
              style={{
                marginTop: 16,
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: 44,
                color: VINO,
              }}
            >
              {g.sub}
            </div>
          )}
        </div>
      </div>
    );
  },
  Punto: ({ p, i, dur }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 12, 160);
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: 130,
          opacity: fuera,
          transform: `translateY(${(1 - a) * 600}px)`,
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 50,
            padding: "34px 40px",
            boxShadow: "0 20px 40px rgba(90,60,30,.25)",
            display: "flex",
            alignItems: "center",
            gap: 34,
            borderLeft: `18px solid ${[FUCSIA, TURQUESA, AMARILLO, VINO][i % 4]}`,
          }}
        >
          <Emoji e={p.e} size={140} />
          <div
            style={{
              fontFamily: TITLE,
              fontWeight: 600,
              fontSize: 66,
              lineHeight: 1.08,
              color: VINO,
            }}
          >
            {lineas(p.t)}
          </div>
        </div>
      </div>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 12, 140);
    return (
      <div
        style={{
          position: "absolute",
          left: 50,
          right: 50,
          bottom: 90,
          transform: `translateY(${(1 - a) * 900}px)`,
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 50,
            padding: "40px 40px",
            boxShadow: "0 20px 50px rgba(90,60,30,.3)",
            textAlign: "center",
            border: `8px solid ${FUCSIA}`,
          }}
        >
          <div
            style={{
              fontFamily: TITLE,
              fontWeight: 700,
              fontSize: 96,
              lineHeight: 1.02,
              color: FUCSIA,
              transform: `scale(${1 + Math.sin(frame / 6) * 0.02})`,
            }}
          >
            {lineas(g.cierre)}
          </div>
          <div
            style={{
              marginTop: 20,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {infoCierre(g.cat).map((l, i) => (
              <div
                key={i}
                style={{
                  fontFamily: BODY,
                  fontWeight: 900,
                  fontSize: i === 0 ? 44 : 38,
                  color: VINO,
                }}
              >
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
  sonidos: {
    gancho: [
      [4, "whoosh", 0.5],
      [18, "boing", 0.55],
      [20, "pop", 0.6],
    ],
    punto: [
      [0, "swoosh", 0.45],
      [6, "pop", 0.55],
    ],
    cierre: [
      [0, "whoosh", 0.5],
      [10, "ding", 0.5],
      [14, "brillo", 0.4],
    ],
  },
};

// ===========================================================================
//  11) PIXEL — videojuego de 8 bits
// ===========================================================================
const CIELOS = ["#1B1446", "#3B0A45", "#0B3B5B"];
const TextoPixel: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size, color = "#fff", style }) => (
  <div
    style={{
      fontFamily: PIXEL,
      fontSize: size,
      lineHeight: 1.45,
      color,
      textAlign: "center",
      textShadow: `${size / 8}px ${size / 8}px 0 #000`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pixel: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    return (
      <AbsoluteFill
        style={{
          background: CIELOS[(g.variante ?? 0) % 3],
          imageRendering: "pixelated",
        }}
      >
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i * 277) % 1080,
              top: (i * 131) % 1400,
              width: 10,
              height: 10,
              background: "#fff",
              opacity: (Math.floor(frame / 8) + i) % 3 === 0 ? 0.2 : 0.9,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 260,
            backgroundColor: "#8B4A1C",
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,.25) 6px, transparent 6px), linear-gradient(rgba(0,0,0,.25) 6px, transparent 6px)",
            backgroundSize: "80px 80px",
            backgroundPosition: `${-frame * 4}px 0`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 260,
            height: 40,
            background: "#3EC70B",
            boxShadow: "0 -8px 0 #2A8F07 inset",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,.18) 3px 6px)",
          }}
        />
      </AbsoluteFill>
    );
  },
  Encima: ({ g }) => {
    const frame = useCurrentFrame();
    const hechos = Math.max(
      0,
      Math.min(
        g.puntos.length,
        Math.floor((frame - tG(g) + tP(g) - 12) / tP(g)),
      ),
    );
    return (
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <TextoPixel
          size={30}
          color={AMARILLO}
        >{`PUNTOS ${String(hechos * 1000).padStart(5, "0")}`}</TextoPixel>
        <TextoPixel size={30} color={FUCSIA_2}>
          ♥♥♥
        </TextoPixel>
      </div>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    const parpadea = Math.floor(frame / 8) % 2 === 0;
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 70,
          opacity: fuera,
        }}
      >
        <TextoPixel
          size={34}
          color={TURQUESA}
          style={{ opacity: parpadea ? 1 : 0.2, marginBottom: 50 }}
        >
          {g.sub ?? "JUGADOR 1"}
        </TextoPixel>
        <Emoji
          e={g.emoji}
          size={200}
          style={{
            transform: `translateY(${Math.abs(Math.sin(frame / 5)) * -30}px)`,
            marginBottom: 40,
          }}
        />
        <TextoPixel
          size={60}
          color="#fff"
          style={{ transform: `scale(${Math.min(1, frame / 6)})` }}
        >
          {lineas(g.gancho.toUpperCase())}
        </TextoPixel>
      </AbsoluteFill>
    );
  },
  Punto: ({ p, dur }) => {
    const frame = useCurrentFrame();
    const golpe = interpolate(frame, [4, 8, 12], [0, -40, 0], clamp);
    const sale = interpolate(frame, [8, 20], [0, -330], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill style={{ alignItems: "center", opacity: fuera }}>
        <div style={{ position: "absolute", top: 260, left: 70, right: 70 }}>
          <TextoPixel
            size={50}
            color={AMARILLO}
            style={{ opacity: frame > 14 ? 1 : 0 }}
          >
            {lineas(p.t.toUpperCase())}
          </TextoPixel>
        </div>
        <div
          style={{
            position: "absolute",
            top: 1060 + sale,
            opacity: frame > 8 ? 1 : 0,
          }}
        >
          <Emoji e={p.e} size={200} />
        </div>
        <div
          style={{
            position: "absolute",
            top: 1100,
            transform: `translateY(${golpe}px)`,
            width: 220,
            height: 220,
            background: frame > 8 ? "#B5651D" : "#F8B800",
            border: "10px solid #000",
            boxShadow:
              "inset -14px -14px 0 rgba(0,0,0,.25), inset 14px 14px 0 rgba(255,255,255,.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {frame <= 8 && (
            <TextoPixel size={100} color="#fff">
              ?
            </TextoPixel>
          )}
        </div>
        <div
          style={{
            position: "absolute",
            top: 1420,
            width: 120,
            height: 200,
            background: "#FF5C8A",
            border: "8px solid #000",
            transform: `translateY(${Math.abs(Math.sin(frame / 3)) * -16}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 30,
              left: 20,
              width: 24,
              height: 24,
              background: "#000",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 30,
              left: 64,
              width: 24,
              height: 24,
              background: "#000",
            }}
          />
        </div>
      </AbsoluteFill>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(4, 10, 150);
    const parpadea = Math.floor(frame / 6) % 2 === 0;
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", padding: 60 }}
      >
        <TextoPixel
          size={42}
          color={AMARILLO}
          style={{ opacity: parpadea ? 1 : 0.3, marginBottom: 50 }}
        >
          ¡NIVEL
          <br />
          DESBLOQUEADO!
        </TextoPixel>
        <div
          style={{
            transform: `scale(${a})`,
            border: "12px solid #000",
            boxShadow: "14px 14px 0 #000",
          }}
        >
          <Img
            src={staticFile("logo.jpg")}
            style={{ width: 420, display: "block" }}
          />
        </div>
        <TextoPixel size={50} color="#fff" style={{ marginTop: 50 }}>
          {lineas(g.cierre.toUpperCase())}
        </TextoPixel>
        <div
          style={{
            marginTop: 40,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: a,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: i === 0 ? 42 : 36,
                color: i === 0 ? TURQUESA : "#fff",
                textAlign: "center",
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "moneda", 0.5],
      [10, "moneda", 0.4],
    ],
    punto: [
      [4, "clic", 0.5],
      [8, "moneda", 0.6],
    ],
    cierre: [
      [0, "nivel", 0.6],
      [6, "brillo", 0.4],
    ],
  },
};

// ===========================================================================
//  12) NOTICIERO — última hora
// ===========================================================================
const ROJO_N = "#E3123B";
const AZUL_N = ["#0A1F44", "#2A0A2E", "#0A2E2A"];

export const Noticiero: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 30%, #2B4C8C 0%, ${AZUL_N[(g.variante ?? 0) % 3]} 70%)`,
          overflow: "hidden",
        }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540,
              top: -200,
              width: 160,
              height: 2400,
              background: "linear-gradient(rgba(255,255,255,.08), transparent)",
              transformOrigin: "top center",
              transform: `rotate(${-50 + i * 14 + Math.sin(frame / 30) * 4}deg)`,
            }}
          />
        ))}
      </AbsoluteFill>
    );
  },
  Encima: ({ g }) => {
    const frame = useCurrentFrame();
    const texto =
      "LA CHISPITA • PAPELERÍA • BISUTERÍA • NOVEDADES • C. 134 x 55 y 53, COL. EL PORVENIR • ";
    const total = duracion(g);
    const o = interpolate(frame, [total - tC(g), total - tC(g) + 10], [1, 0], clamp);
    return (
      <>
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 60,
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: ROJO_N,
            padding: "10px 24px",
            borderRadius: 8,
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              background: "#fff",
              opacity: Math.floor(frame / 12) % 2 ? 0.3 : 1,
            }}
          />
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 44,
              color: "#fff",
              letterSpacing: 2,
            }}
          >
            EN VIVO
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 86,
            right: 60,
            fontFamily: ANTON,
            fontSize: 40,
            color: "#fff",
            opacity: 0.85,
          }}
        >
          CHISPITA NOTICIAS
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 90,
            background: "#fff",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            opacity: o,
          }}
        >
          <div
            style={{
              background: ROJO_N,
              height: "100%",
              padding: "0 26px",
              display: "flex",
              alignItems: "center",
              fontFamily: ANTON,
              fontSize: 40,
              color: "#fff",
              zIndex: 2,
            }}
          >
            AVISO
          </div>
          <div
            style={{
              whiteSpace: "nowrap",
              fontFamily: ANTON,
              fontSize: 44,
              color: "#0A1F44",
              transform: `translateX(${-((frame * 6) % 2200)}px)`,
              paddingLeft: 30,
            }}
          >
            {texto}
            {texto}
            {texto}
          </div>
        </div>
      </>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const barra = interpolate(frame, [0, 10], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const b = interpolate(frame, [10, 20], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill style={{ opacity: fuera }}>
        {g.emoji && (
          <div
            style={{
              position: "absolute",
              top: 330,
              left: 140,
              right: 140,
              height: 640,
              background: "rgba(0,0,0,.35)",
              border: "6px solid rgba(255,255,255,.6)",
              borderRadius: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: b,
            }}
          >
            <Emoji
              e={g.emoji}
              size={340}
              style={{ transform: `scale(${1 + Math.sin(frame / 8) * 0.04})` }}
            />
          </div>
        )}
        <div
          style={{
            position: "absolute",
            top: 1090,
            left: 0,
            width: `${barra * 100}%`,
            background: ROJO_N,
            padding: "16px 60px",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 90,
              color: "#fff",
              letterSpacing: 4,
            }}
          >
            {g.sub ?? "ÚLTIMA HORA"}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 1240,
            left: 0,
            right: 0,
            background: "#fff",
            padding: "30px 60px",
            transform: `translateX(${(1 - b) * -1100}px)`,
          }}
        >
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 88,
              lineHeight: 1.08,
              color: "#0A1F44",
              textTransform: "uppercase",
            }}
          >
            {lineas(g.gancho)}
          </div>
        </div>
      </AbsoluteFill>
    );
  },
  Punto: ({ p, i, dur }) => {
    const frame = useCurrentFrame();
    const b = interpolate(frame, [0, 10], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill style={{ opacity: fuera }}>
        <div
          style={{
            position: "absolute",
            top: 300,
            left: 110,
            right: 110,
            height: 700,
            background: "rgba(0,0,0,.35)",
            border: "6px solid rgba(255,255,255,.6)",
            borderRadius: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${0.9 + 0.1 * b})`,
            opacity: b,
          }}
        >
          <Emoji e={p.e} size={360} />
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 24,
              fontFamily: ANTON,
              fontSize: 40,
              color: "#fff",
              opacity: 0.8,
            }}
          >{`NOTA ${i + 1}`}</div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 1100,
            left: 60,
            right: 60,
            background: "#fff",
            borderLeft: `20px solid ${ROJO_N}`,
            padding: "30px 40px",
            transform: `translateX(${(1 - b) * 1200}px)`,
          }}
        >
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 84,
              lineHeight: 1.08,
              color: "#0A1F44",
              textTransform: "uppercase",
            }}
          >
            {lineas(p.t)}
          </div>
        </div>
      </AbsoluteFill>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 11, 140);
    const c = useResorte(24, 12);
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", padding: 80 }}
      >
        <div style={{ transform: `scale(${a})` }}>
          <LogoCard width={460} />
        </div>
        <div
          style={{
            marginTop: 50,
            background: ROJO_N,
            padding: "16px 40px",
            transform: `scale(${a}) rotate(-2deg)`,
          }}
        >
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 104,
              lineHeight: 1.04,
              color: "#fff",
              textAlign: "center",
              textTransform: "uppercase",
            }}
          >
            {lineas(g.cierre)}
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            opacity: c,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: i === 0 ? 44 : 38,
                color: "#fff",
                textAlign: "center",
              }}
            >
              {l}
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 40,
            fontFamily: ANTON,
            fontSize: 34,
            color: "rgba(255,255,255,.6)",
          }}
        >
          {frame > 0 ? "CHISPITA NOTICIAS" : ""}
        </div>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "alerta", 0.6],
      [10, "swoosh", 0.4],
    ],
    punto: [
      [0, "swoosh", 0.45],
      [4, "tic", 0.4],
    ],
    cierre: [
      [0, "alerta", 0.5],
      [10, "pop", 0.5],
    ],
  },
};
