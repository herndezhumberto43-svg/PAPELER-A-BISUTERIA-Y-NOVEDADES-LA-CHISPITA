import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadSchoolbell } from "@remotion/google-fonts/Schoolbell";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import {
  AMARILLO,
  BODY,
  clamp,
  FUCSIA,
  FUCSIA_2,
  LogoCard,
  Sticker,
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

const { fontFamily: MANO } = loadCaveat("normal", {
  weights: ["700"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: GIS } = loadSchoolbell("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: SERIF } = loadPlayfair("italic", {
  weights: ["600"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: SERIF_N } = loadPlayfair("normal", {
  weights: ["700"],
  subsets: ["latin", "latin-ext"],
});

const Emoji: React.FC<{
  e?: string;
  size: number;
  style?: React.CSSProperties;
}> = ({ e, size, style }) =>
  e ? <div style={{ fontSize: size, lineHeight: 1, ...style }}>{e}</div> : null;

// ===========================================================================
//  5) CHAT — conversación con la tienda
// ===========================================================================
const APARECE = 16; // cuadros dentro de cada punto en que aparece la burbuja

const Burbuja: React.FC<{ texto: string; yo: boolean; desde: number }> = ({
  texto,
  yo,
  desde,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - desde,
    fps,
    config: { damping: 13, stiffness: 180 },
  });
  return (
    <div
      style={{
        alignSelf: yo ? "flex-end" : "flex-start",
        maxWidth: 740,
        background: yo
          ? `linear-gradient(135deg, ${FUCSIA}, ${FUCSIA_2})`
          : "#fff",
        color: yo ? "#fff" : "#2A1020",
        fontFamily: BODY,
        fontWeight: 700,
        fontSize: 46,
        lineHeight: 1.25,
        padding: "22px 30px",
        borderRadius: 38,
        borderBottomRightRadius: yo ? 8 : 38,
        borderBottomLeftRadius: yo ? 38 : 8,
        boxShadow: "0 8px 22px rgba(90,15,46,.16)",
        transform: `scale(${0.5 + 0.5 * s})`,
        transformOrigin: yo ? "bottom right" : "bottom left",
        opacity: s,
      }}
    >
      {texto.replace(/\n/g, " ")}
    </div>
  );
};

export const Chat: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    const entra = spring({
      frame: frame - 26,
      fps: 30,
      config: { damping: 14, stiffness: 120 },
    });
    const fondos = [
      "linear-gradient(170deg, #FF9CC9 0%, #FFD3E6 55%, #FFE9B5 100%)",
      "linear-gradient(170deg, #9CD8FF 0%, #D3EEFF 55%, #FFE9F3 100%)",
      "linear-gradient(170deg, #B9F5D8 0%, #E3FFF1 55%, #FFE3F0 100%)",
    ];
    const visibles = g.puntos
      .map((p, i) => ({ p, f: tG(g) + i * tP(g) + APARECE }))
      .filter((m) => frame >= m.f);
    const escribiendo = g.puntos.some((p, i) => {
      const a = tG(g) + i * tP(g);
      return p.de !== "cliente" && frame >= a && frame < a + APARECE;
    });
    return (
      <AbsoluteFill style={{ background: fondos[(g.variante ?? 0) % 3] }}>
        <div
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            top: 420,
            bottom: 90,
            borderRadius: 60,
            overflow: "hidden",
            background: "#FFF0F6",
            backgroundImage:
              "radial-gradient(rgba(227,22,111,.09) 3px, transparent 3px)",
            backgroundSize: "48px 48px",
            boxShadow: "0 30px 70px rgba(90,15,46,.30)",
            border: "8px solid #fff",
            transform: `translateY(${(1 - entra) * 1600}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "26px 34px",
              background: "#fff",
              borderBottom: "2px solid #FFD0E3",
            }}
          >
            <Img
              src={staticFile("logo.jpg")}
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                objectFit: "cover",
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: TITLE,
                  fontWeight: 600,
                  fontSize: 44,
                  color: VINO,
                }}
              >
                La Chispita
              </div>
              <div
                style={{
                  fontFamily: BODY,
                  fontWeight: 800,
                  fontSize: 30,
                  color: escribiendo ? FUCSIA : "#8A7A84",
                }}
              >
                {escribiendo ? "escribiendo…" : "en línea"}
              </div>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: 150,
              bottom: 40,
              left: 0,
              right: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              gap: 22,
              padding: "0 30px",
              overflow: "hidden",
            }}
          >
            {visibles.map((m, i) => (
              <Burbuja
                key={i}
                texto={m.p.t}
                yo={m.p.de === "cliente"}
                desde={m.f}
              />
            ))}
            {escribiendo && (
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "#fff",
                  borderRadius: 38,
                  padding: "26px 34px",
                  display: "flex",
                  gap: 12,
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      background: FUCSIA_2,
                      transform: `translateY(${Math.sin((frame - i * 5) / 3.5) * -8}px)`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    );
  },
  Gancho: () => null,
  Punto: () => null,
  Encima: ({ g }) => {
    const frame = useCurrentFrame();
    const total = duracion(g);
    const a = spring({
      frame,
      fps: 30,
      config: { damping: 10, stiffness: 160 },
    });
    const sube = interpolate(frame, [26, 42], [0, 1], clamp);
    const top = interpolate(sube, [0, 1], [620, 80]);
    const esc = interpolate(sube, [0, 1], [1.02, 0.84]);
    const fuera = interpolate(frame, [total - tC(g), total - tC(g) + 8], [1, 0], clamp);
    return (
      <div
        style={{
          position: "absolute",
          top,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${a * esc})`,
          opacity: fuera,
        }}
      >
        <div
          style={{
            background: VINO,
            color: "#fff",
            borderRadius: 40,
            border: "8px solid #fff",
            padding: "26px 40px",
            width: 960,
            textAlign: "center",
            fontFamily: TITLE,
            fontWeight: 600,
            fontSize: 60,
            lineHeight: 1.15,
          }}
        >
          {g.sub && <span style={{ color: AMARILLO }}>{g.sub} </span>}
          {g.gancho.replace(/\n/g, " ")} {g.emoji}
        </div>
      </div>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 13, 120);
    const b = useResorte(14, 10);
    const c = useResorte(30, 12);
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <AbsoluteFill
          style={{ background: "rgba(255,225,238,.97)", opacity: a }}
        />
        <div
          style={{
            transform: `translateY(${(1 - a) * 1500}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: 70,
          }}
        >
          <LogoCard width={500} />
          <div
            style={{
              marginTop: 50,
              transform: `scale(${b * (1 + Math.sin(frame / 6) * 0.03)})`,
            }}
          >
            <Sticker size={104}>{lineas(g.cierre)}</Sticker>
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
                  color: VINO,
                  textAlign: "center",
                }}
              >
                {l}
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "pop", 0.8],
      [26, "swoosh", 0.5],
    ],
    punto: [
      [0, "tecleo", 0.25],
      [APARECE, "msj_recibido", 0.6],
    ],
    cierre: [
      [0, "whoosh", 0.6],
      [14, "pop", 0.7],
      [16, "brillo", 0.45],
      [30, "pop", 0.5],
    ],
  },
};

// ===========================================================================
//  6) PIZARRÓN — gis de colores
// ===========================================================================
const GISES = ["#FFF7D6", "#FFE45C", "#FF9ECF", "#8FE3FF", "#B8FF9E"];
const Escrito: React.FC<{
  children: React.ReactNode;
  dur: number;
  desde?: number;
  style?: React.CSSProperties;
}> = ({ children, dur, desde = 0, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - desde, [0, dur], [0, 100], clamp);
  return (
    <div style={{ clipPath: `inset(-20% ${100 - p}% -20% -5%)`, ...style }}>
      {children}
    </div>
  );
};

export const Pizarron: Plantilla = {
  acumula: true,
  Fondo: ({ g }) => {
    const verde = (g.variante ?? 0) % 2 === 0;
    return (
      <AbsoluteFill style={{ background: "#7A4A26", padding: 34 }}>
        <div
          style={{
            position: "absolute",
            inset: 34,
            borderRadius: 18,
            background: verde
              ? "radial-gradient(ellipse at 40% 30%, #2F6B4F 0%, #1F4D38 70%, #173B2B 100%)"
              : "radial-gradient(ellipse at 40% 30%, #3A3F45 0%, #24282C 70%, #1A1D20 100%)",
            boxShadow: "inset 0 0 80px rgba(0,0,0,.5)",
            overflow: "hidden",
          }}
        >
          {/* manchas de gis borrado */}
          {[
            [120, 300, 380],
            [700, 900, 300],
            [300, 1500, 420],
          ].map(([x, y, r], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: r,
                height: r * 0.5,
                borderRadius: "50%",
                background: "rgba(255,255,255,.05)",
                filter: "blur(30px)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: 100,
            right: 100,
            bottom: 34,
            height: 30,
            background: "#8B5A33",
            borderRadius: 6,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 220,
            bottom: 52,
            width: 90,
            height: 20,
            background: "#fff",
            borderRadius: 6,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 340,
            bottom: 52,
            width: 70,
            height: 20,
            background: "#FF9ECF",
            borderRadius: 6,
          }}
        />
      </AbsoluteFill>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const fuera = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 110,
          opacity: fuera,
        }}
      >
        <Emoji
          e={g.emoji}
          size={220}
          style={{
            filter: "grayscale(.3) contrast(1.1)",
            opacity: interpolate(frame, [0, 10], [0, 0.95], clamp),
            marginBottom: 40,
          }}
        />
        <Escrito dur={30}>
          <div
            style={{
              fontFamily: GIS,
              fontSize: 112,
              lineHeight: 1.1,
              color: GISES[1],
              textAlign: "center",
              textShadow: "0 0 3px rgba(255,255,255,.4)",
            }}
          >
            {lineas(g.gancho)}
          </div>
        </Escrito>
        {g.sub && (
          <Escrito dur={18} desde={32}>
            <div
              style={{
                marginTop: 40,
                fontFamily: GIS,
                fontSize: 58,
                color: GISES[2],
                textAlign: "center",
              }}
            >
              {g.sub}
            </div>
          </Escrito>
        )}
        <svg width={700} height={40} style={{ marginTop: 20 }}>
          <path
            d="M10 25 Q 180 5 350 22 T 690 18"
            stroke={GISES[0]}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={760}
            strokeDashoffset={interpolate(frame, [30, 46], [760, 0], clamp)}
            opacity={0.8}
          />
        </svg>
      </AbsoluteFill>
    );
  },
  Punto: ({ g, p, i }) => {
    const n = g.puntos.length;
    const alto = n > 3 ? 300 : 380;
    const top = (1920 - n * alto) / 2 - 40 + i * alto;
    return (
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 110,
          top,
          height: alto,
          display: "flex",
          alignItems: "center",
          gap: 36,
        }}
      >
        <Escrito dur={8}>
          <div
            style={{
              fontFamily: GIS,
              fontSize: 120,
              color: GISES[(i + 2) % 5],
            }}
          >
            ✓
          </div>
        </Escrito>
        <Emoji e={p.e} size={130} />
        <Escrito dur={22} desde={6}>
          <div
            style={{
              fontFamily: GIS,
              fontSize: 90,
              lineHeight: 1.05,
              color: GISES[0],
            }}
          >
            {lineas(p.t)}
          </div>
        </Escrito>
      </div>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const borra = interpolate(frame, [0, 14], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    const a = useResorte(14, 11, 140);
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: 34,
            right: 34,
            top: 34,
            bottom: 34,
            borderRadius: 18,
            background: (g.variante ?? 0) % 2 === 0 ? "#1F4D38" : "#24282C",
            clipPath: `inset(0 ${100 - borra * 100}% 0 0)`,
          }}
        />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            padding: 110,
          }}
        >
          <div style={{ transform: `scale(${a}) rotate(-3deg)` }}>
            <LogoCard width={440} />
          </div>
          <Escrito dur={24} desde={22} style={{ marginTop: 50 }}>
            <div
              style={{
                fontFamily: GIS,
                fontSize: 104,
                lineHeight: 1.05,
                color: GISES[1],
                textAlign: "center",
              }}
            >
              {lineas(g.cierre)}
            </div>
          </Escrito>
          <div
            style={{
              marginTop: 40,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            {infoCierre(g.cat).map((l, i) => (
              <Escrito key={i} dur={14} desde={48 + i * 10}>
                <div
                  style={{
                    fontFamily: GIS,
                    fontSize: i === 0 ? 50 : 44,
                    color: GISES[i === 0 ? 2 : 0],
                    textAlign: "center",
                  }}
                >
                  {l}
                </div>
              </Escrito>
            ))}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "gis", 0.5],
      [14, "gis", 0.45],
      [32, "gis", 0.35],
    ],
    punto: [
      [0, "gis", 0.4],
      [8, "gis", 0.4],
    ],
    cierre: [
      [0, "whoosh", 0.4],
      [14, "pop", 0.6],
      [22, "gis", 0.45],
      [36, "gis", 0.35],
      [50, "brillo", 0.4],
    ],
  },
};

// ===========================================================================
//  7) CUADERNO — hoja de rayas, marcatextos y notitas
// ===========================================================================
const NOTAS = ["#FFF176", "#FF9ECF", "#9FE7FF", "#B9F6A6"];
const POS_NOTAS = [
  [70, 470, -4],
  [550, 560, 5],
  [90, 1060, 3],
  [560, 1150, -5],
];

export const Cuaderno: Plantilla = {
  acumula: true,
  Fondo: ({ g }) => (
    <AbsoluteFill
      style={{
        background: (g.variante ?? 0) % 2 ? "#FFF8EE" : "#FDFDF8",
        backgroundImage:
          "repeating-linear-gradient(transparent 0 66px, #A9CBEA 66px 69px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 0,
          bottom: 0,
          width: 4,
          background: "#F08AA0",
        }}
      />
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 40,
            top: 80 + i * 155,
            width: 52,
            height: 52,
            borderRadius: 26,
            background: "#E7E2D8",
            boxShadow: "inset 0 4px 6px rgba(0,0,0,.25)",
          }}
        />
      ))}
    </AbsoluteFill>
  ),
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const marca = interpolate(frame, [18, 34], [0, 100], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    const a = useResorte(0, 12, 130);
    const fuera = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 200,
          paddingRight: 80,
          opacity: fuera,
        }}
      >
        <Emoji
          e={g.emoji}
          size={220}
          style={{ transform: `scale(${a}) rotate(-8deg)`, marginBottom: 30 }}
        />
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: -10,
              right: -10,
              top: "38%",
              height: "45%",
              background: "rgba(255,235,59,.7)",
              transform: `scaleX(${marca / 100}) skewX(-8deg)`,
              transformOrigin: "left",
              borderRadius: 10,
            }}
          />
          <div
            style={{
              position: "relative",
              fontFamily: MANO,
              fontWeight: 700,
              fontSize: 132,
              lineHeight: 1,
              color: "#1D3B8B",
              textAlign: "center",
              transform: `scale(${a})`,
            }}
          >
            {lineas(g.gancho)}
          </div>
        </div>
        {g.sub && (
          <div
            style={{
              marginTop: 40,
              fontFamily: MANO,
              fontWeight: 700,
              fontSize: 70,
              color: FUCSIA,
              opacity: useResorte(26, 12),
            }}
          >
            {g.sub}
          </div>
        )}
      </AbsoluteFill>
    );
  },
  Punto: ({ p, i }) => {
    const s = useResorte(0, 10, 200);
    const [x, y, r] = POS_NOTAS[i % 4];
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 450,
          height: 450,
          background: NOTAS[i % 4],
          boxShadow: "0 18px 30px rgba(0,0,0,.18)",
          transform: `rotate(${r}deg) scale(${interpolate(s, [0, 1], [1.6, 1])})`,
          opacity: Math.min(1, s * 2),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 30,
          gap: 16,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -26,
            left: 150,
            width: 150,
            height: 52,
            background: "rgba(255,255,255,.55)",
            transform: "rotate(-3deg)",
          }}
        />
        <Emoji e={p.e} size={150} />
        <div
          style={{
            fontFamily: MANO,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 0.98,
            color: "#22223A",
            textAlign: "center",
          }}
        >
          {lineas(p.t)}
        </div>
      </div>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const tapa = interpolate(frame, [0, 12], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    const a = useResorte(10, 11, 140);
    const c = useResorte(34, 12);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 190,
          paddingRight: 70,
        }}
      >
        <AbsoluteFill
          style={{
            background: "#FDFDF8",
            backgroundImage:
              "repeating-linear-gradient(transparent 0 66px, #A9CBEA 66px 69px)",
            transform: `translateX(${(1 - tapa) * 1100}px)`,
            boxShadow: "-20px 0 40px rgba(0,0,0,.15)",
          }}
        />
        <div
          style={{
            position: "relative",
            transform: `scale(${a}) rotate(2deg)`,
          }}
        >
          <LogoCard width={440} />
          <div
            style={{
              position: "absolute",
              top: -24,
              left: 140,
              width: 160,
              height: 50,
              background: "rgba(255,158,207,.75)",
              transform: "rotate(-4deg)",
            }}
          />
        </div>
        <div
          style={{
            position: "relative",
            marginTop: 40,
            fontFamily: MANO,
            fontWeight: 700,
            fontSize: 110,
            lineHeight: 1,
            color: FUCSIA,
            textAlign: "center",
            transform: `scale(${a})`,
          }}
        >
          {lineas(g.cierre)}
        </div>
        <div
          style={{
            position: "relative",
            marginTop: 30,
            opacity: c,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: MANO,
                fontWeight: 700,
                fontSize: i === 0 ? 62 : 54,
                color: "#1D3B8B",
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
      [0, "pop", 0.6],
      [18, "lapiz", 0.6],
    ],
    punto: [
      [0, "swoosh", 0.4],
      [4, "clic", 0.6],
    ],
    cierre: [
      [0, "whoosh", 0.5],
      [10, "pop", 0.6],
      [20, "lapiz", 0.5],
      [34, "brillo", 0.4],
    ],
  },
};

// ===========================================================================
//  8) JOYERÍA — elegante, dorado
// ===========================================================================
const ORO =
  "linear-gradient(100deg, #B8862B 0%, #F7E08A 30%, #C9992F 55%, #FFF1B8 75%, #B8862B 100%)";
const FONDOS_JOYA = [
  "radial-gradient(ellipse at 50% 40%, #4A0E2A 0%, #22060F 75%)",
  "radial-gradient(ellipse at 50% 40%, #1E1B2E 0%, #0B0A12 75%)",
  "radial-gradient(ellipse at 50% 40%, #F7E1E6 0%, #E9C3CC 80%)",
];
const TextoOro: React.FC<{
  children: React.ReactNode;
  size: number;
  fam?: string;
}> = ({ children, size, fam = SERIF }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: fam,
        fontSize: size,
        lineHeight: 1.12,
        textAlign: "center",
        backgroundImage: ORO,
        backgroundSize: "200% 100%",
        backgroundPosition: `${(frame * 2) % 200}% 0`,
        WebkitBackgroundClip: "text",
        color: "transparent",
        filter: "drop-shadow(0 4px 10px rgba(0,0,0,.35))",
      }}
    >
      {children}
    </div>
  );
};
const Destellos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 22 }).map((_, i) => {
        const x = ((i * 263) % 1000) + 40;
        const y = ((i * 419) % 1800) + 60;
        const o = Math.max(0, Math.sin((frame + i * 23) / 14));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: "#FFF1B8",
              opacity: o * 0.8,
              boxShadow: "0 0 18px #F7E08A",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
const Marco: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        inset: 46,
        border: "3px solid #D4AF37",
        opacity: 0.7,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 62,
        border: "1px solid #D4AF37",
        opacity: 0.5,
      }}
    />
  </AbsoluteFill>
);
const sube = (frame: number, desde: number) => ({
  opacity: interpolate(frame - desde, [0, 16], [0, 1], clamp),
  transform: `translateY(${interpolate(frame - desde, [0, 16], [40, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)`,
});

export const Joyeria: Plantilla = {
  Fondo: ({ g }) => (
    <AbsoluteFill style={{ background: FONDOS_JOYA[(g.variante ?? 0) % 3] }}>
      <Destellos />
    </AbsoluteFill>
  ),
  Encima: () => <Marco />,
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const fuera = interpolate(frame, [dur - 12, dur], [1, 0], clamp);
    const claro = (g.variante ?? 0) % 3 === 2;
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 110,
          opacity: fuera,
        }}
      >
        <Emoji
          e={g.emoji}
          size={210}
          style={{
            ...sube(frame, 0),
            filter: "drop-shadow(0 0 30px rgba(247,224,138,.6))",
            marginBottom: 50,
          }}
        />
        <div style={sube(frame, 8)}>
          <TextoOro size={104}>{lineas(g.gancho)}</TextoOro>
        </div>
        {g.sub && (
          <div
            style={{
              ...sube(frame, 24),
              marginTop: 40,
              fontFamily: BODY,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: 8,
              textTransform: "uppercase",
              color: claro ? "#6B2A3B" : "#F3E3C3",
              textAlign: "center",
            }}
          >
            {g.sub}
          </div>
        )}
      </AbsoluteFill>
    );
  },
  Punto: ({ g, p, dur }) => {
    const frame = useCurrentFrame();
    const fuera = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
    const claro = (g.variante ?? 0) % 3 === 2;
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 110,
          opacity: fuera,
        }}
      >
        <div
          style={{
            ...sube(frame, 0),
            position: "relative",
            width: 420,
            height: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 210,
              border: "6px solid #D4AF37",
              boxShadow:
                "0 0 40px rgba(212,175,55,.45), inset 0 0 40px rgba(212,175,55,.25)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: -20,
              borderRadius: 230,
              border: "2px dashed rgba(212,175,55,.6)",
              transform: `rotate(${frame * 1.2}deg)`,
            }}
          />
          <Emoji e={p.e} size={220} />
        </div>
        <div style={{ ...sube(frame, 8), marginTop: 70 }}>
          <div
            style={{
              fontFamily: SERIF_N,
              fontSize: 82,
              lineHeight: 1.1,
              color: claro ? "#5A1A2C" : "#FFF6E5",
              textAlign: "center",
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
    const claro = (g.variante ?? 0) % 3 === 2;
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", padding: 110 }}
      >
        <div
          style={{
            ...sube(frame, 0),
            borderRadius: 70,
            padding: 14,
            background: ORO,
            boxShadow: "0 0 60px rgba(212,175,55,.5)",
          }}
        >
          <div
            style={{
              width: 470,
              height: 398,
              borderRadius: 58,
              overflow: "hidden",
            }}
          >
            <Img
              src={staticFile("logo.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>
        <div style={{ ...sube(frame, 14), marginTop: 60 }}>
          <TextoOro size={96}>{lineas(g.cierre)}</TextoOro>
        </div>
        <div
          style={{
            ...sube(frame, 30),
            marginTop: 40,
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
                fontWeight: 700,
                fontSize: i === 0 ? 40 : 34,
                letterSpacing: 2,
                color: claro ? "#5A1A2C" : "#F3E3C3",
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
      [0, "brillo", 0.45],
      [8, "whoosh", 0.25],
    ],
    punto: [
      [0, "whoosh", 0.25],
      [6, "brillo", 0.35],
    ],
    cierre: [
      [0, "whoosh", 0.3],
      [6, "final", 0.5],
      [30, "brillo", 0.35],
    ],
  },
};

// para silenciar avisos de importaciones no usadas
export const _x = [AMARILLO, TURQUESA];
