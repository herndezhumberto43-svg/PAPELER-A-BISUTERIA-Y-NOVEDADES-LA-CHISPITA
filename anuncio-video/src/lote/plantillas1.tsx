import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  AMARILLO,
  BLOQUE,
  BODY,
  clamp,
  COMIC,
  Flower,
  FUCSIA,
  FUCSIA_2,
  Heart,
  LogoCard,
  Pastilla,
  Sparkle,
  Sticker,
  TURQUESA,
  useResorte,
  VINO,
  WA,
} from "../comun";
import { infoCierre, lineas, Plantilla } from "./motor";

const NEGRO = "#151018";

const Emoji: React.FC<{
  e?: string;
  size: number;
  style?: React.CSSProperties;
}> = ({ e, size, style }) =>
  e ? <div style={{ fontSize: size, lineHeight: 1, ...style }}>{e}</div> : null;

// ===========================================================================
//  1) STICKERS — pastel, divertido
// ===========================================================================
const FONDOS_STICKER = [
  "linear-gradient(160deg, #FF8FC4 0%, #FFC2DD 45%, #FFE7A8 100%)",
  "linear-gradient(160deg, #C9B6FF 0%, #F3D1FF 50%, #B8F2E6 100%)",
  "linear-gradient(160deg, #FFB199 0%, #FFD6C9 50%, #FFF3B0 100%)",
];
const DECO = [
  { x: 60, y: 170, s: 90, t: 0, c: AMARILLO },
  { x: 910, y: 130, s: 100, t: 2, c: TURQUESA },
  { x: 950, y: 860, s: 80, t: 1, c: FUCSIA_2 },
  { x: 30, y: 1040, s: 90, t: 2, c: FUCSIA_2 },
  { x: 890, y: 1560, s: 90, t: 0, c: "#fff" },
  { x: 80, y: 1720, s: 80, t: 1, c: TURQUESA },
];

export const Stickers: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    return (
      <AbsoluteFill
        style={{ background: FONDOS_STICKER[(g.variante ?? 0) % 3] }}
      >
        {DECO.map((d, i) => {
          const st: React.CSSProperties = {
            position: "absolute",
            left: d.x,
            top: d.y + Math.sin((frame + i * 37) / 28) * 18,
            transform: `rotate(${Math.sin((frame + i * 20) / 45) * 14}deg)`,
            opacity: 0.85,
          };
          if (d.t === 0)
            return <Sparkle key={i} size={d.s} color={d.c} style={st} />;
          if (d.t === 1)
            return <Heart key={i} size={d.s} color={d.c} style={st} />;
          return <Flower key={i} size={d.s} color={d.c} style={st} />;
        })}
      </AbsoluteFill>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 9, 150);
    const b = useResorte(16, 11);
    const fuera = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 80,
          opacity: fuera,
        }}
      >
        <Emoji
          e={g.emoji}
          size={260}
          style={{
            transform: `scale(${a}) rotate(${Math.sin(frame / 6) * 8}deg)`,
            marginBottom: 40,
          }}
        />
        <div style={{ transform: `scale(${a}) rotate(-2deg)` }}>
          <Sticker size={104}>{lineas(g.gancho)}</Sticker>
        </div>
        {g.sub && (
          <div style={{ marginTop: 50, transform: `scale(${b})` }}>
            <Pastilla size={46} bg={VINO}>
              {g.sub}
            </Pastilla>
          </div>
        )}
      </AbsoluteFill>
    );
  },
  Punto: ({ p, i, dur }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 10, 160);
    const lado = i % 2 ? 1 : -1;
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
            width: 360,
            height: 360,
            borderRadius: 180,
            background: "#fff",
            border: `12px solid ${[FUCSIA, TURQUESA, AMARILLO, FUCSIA_2][i % 4]}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateX(${(1 - a) * lado * 900}px) rotate(${(1 - a) * lado * 90}deg)`,
            boxShadow: "0 20px 40px rgba(90,15,46,.25)",
          }}
        >
          <Emoji e={p.e} size={210} />
        </div>
        <div style={{ marginTop: 60, transform: `scale(${a})` }}>
          <Sticker size={88} color={i % 2 ? VINO : FUCSIA}>
            {lineas(p.t)}
          </Sticker>
        </div>
      </AbsoluteFill>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 10, 150);
    const b = useResorte(12, 10);
    const c = useResorte(28, 12);
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", padding: 80 }}
      >
        <div style={{ transform: `scale(${a})` }}>
          <LogoCard width={480} />
        </div>
        <div
          style={{
            marginTop: 50,
            transform: `scale(${b * (1 + Math.sin(frame / 6) * 0.03)}) rotate(-2deg)`,
          }}
        >
          <Sticker size={100}>{lineas(g.cierre)}</Sticker>
        </div>
        <div
          style={{
            marginTop: 44,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: c,
            transform: `translateY(${(1 - c) * 40}px)`,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: i === 0 ? 42 : 36,
                color: VINO,
                background: "rgba(255,255,255,.85)",
                padding: "10px 30px",
                borderRadius: 999,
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
      [0, "pop", 0.8],
      [4, "brillo", 0.4],
      [16, "pop", 0.5],
    ],
    punto: [
      [0, "swoosh", 0.45],
      [3, "pop", 0.6],
    ],
    cierre: [
      [0, "whoosh", 0.5],
      [2, "pop", 0.8],
      [12, "final", 0.55],
      [28, "pop", 0.5],
    ],
  },
};

// ===========================================================================
//  2) NEÓN — noche, brillo, glitch
// ===========================================================================
const NEONES = ["#FF2D95", "#2DE2E6", "#FFD23F"];
const glow = (c: string, k = 1) =>
  `0 0 ${8 * k}px #fff, 0 0 ${18 * k}px ${c}, 0 0 ${40 * k}px ${c}, 0 0 ${80 * k}px ${c}`;
const neonDe = (v?: number) => NEONES[(v ?? 0) % 3];
const parpadeo = (f: number) => {
  const pat = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
  return f < 0 ? 0 : f < pat.length ? pat[f] : 1;
};

const TextoNeon: React.FC<{
  children: React.ReactNode;
  size: number;
  color: string;
  on?: number;
}> = ({ children, size, color, on = 1 }) => (
  <div
    style={{
      fontFamily: BLOQUE,
      fontSize: size,
      lineHeight: 1.06,
      color: "#fff",
      textAlign: "center",
      textShadow: on ? glow(color) : "none",
      opacity: on ? 1 : 0.2,
    }}
  >
    {children}
  </div>
);

export const Neon: Plantilla = {
  Fondo: ({ g }) => {
    const frame = useCurrentFrame();
    const c = neonDe(g.variante);
    return (
      <AbsoluteFill style={{ background: "#07030A", overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(900px 700px at 50% 40%, ${c}44, transparent 70%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -600,
            right: -600,
            top: 1300,
            height: 1400,
            transform: "perspective(500px) rotateX(62deg)",
            transformOrigin: "top center",
            backgroundImage: `linear-gradient(${c} 3px, transparent 3px), linear-gradient(90deg, ${c} 3px, transparent 3px)`,
            backgroundSize: "120px 120px",
            backgroundPosition: `0 ${(frame * 4) % 120}px`,
            opacity: 0.5,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 1296,
            left: 0,
            right: 0,
            height: 6,
            background: c,
            boxShadow: glow(c),
          }}
        />
      </AbsoluteFill>
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const c = neonDe(g.variante);
    const z = interpolate(frame, [0, 70], [1.12, 1], clamp);
    const glitch = frame % 19 < 2 ? 12 : 0;
    const b = useResorte(22, 12);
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
        <Emoji
          e={g.emoji}
          size={220}
          style={{
            filter: `drop-shadow(0 0 30px ${c})`,
            marginBottom: 50,
            opacity: parpadeo(frame - 4),
          }}
        />
        <div style={{ transform: `scale(${z}) translateX(${glitch}px)` }}>
          <TextoNeon size={110} color={c} on={parpadeo(frame)}>
            {lineas(g.gancho)}
          </TextoNeon>
        </div>
        {g.sub && (
          <div
            style={{
              marginTop: 50,
              opacity: b,
              fontFamily: BODY,
              fontWeight: 900,
              fontSize: 48,
              color: "#fff",
              textAlign: "center",
            }}
          >
            {g.sub}
          </div>
        )}
      </AbsoluteFill>
    );
  },
  Punto: ({ g, p, i, dur }) => {
    const frame = useCurrentFrame();
    const c = i % 2 ? NEONES[((g.variante ?? 0) + 1) % 3] : neonDe(g.variante);
    const x = interpolate(frame, [0, 8], [i % 2 ? 1100 : -1100, 0], {
      ...clamp,
      easing: Easing.out(Easing.back(1.4)),
    });
    const glitch = frame % 23 < 2 ? -10 : 0;
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 70,
          opacity: fuera,
        }}
      >
        <div
          style={{
            transform: `translateX(${x + glitch}px) skewX(-6deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Emoji
            e={p.e}
            size={200}
            style={{ filter: `drop-shadow(0 0 26px ${c})`, marginBottom: 40 }}
          />
          <TextoNeon size={92} color={c} on={parpadeo(frame - 3)}>
            {lineas(p.t)}
          </TextoNeon>
        </div>
      </AbsoluteFill>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const c = neonDe(g.variante);
    const a = useResorte(0, 9, 160);
    const b = useResorte(26, 12);
    const flash = interpolate(frame, [0, 8], [0.9, 0], clamp);
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center",
          padding: 80, paddingBottom: 420 }}
      >
        <div
          style={{
            transform: `scale(${a})`,
            borderRadius: 70,
            boxShadow: glow(c, 1.3),
          }}
        >
          <LogoCard width={460} />
        </div>
        <div style={{ marginTop: 70 }}>
          <TextoNeon size={100} color={c} on={parpadeo(frame - 8)}>
            {lineas(g.cierre)}
          </TextoNeon>
        </div>
        <div
          style={{
            marginTop: 50,
            opacity: b,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: i === 0 ? 44 : 38,
                color: i === 0 ? c : "#fff",
                textAlign: "center",
              }}
            >
              {l}
            </div>
          ))}
        </div>
        <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "glitch", 0.5],
      [2, "boom", 0.4],
      [22, "swoosh", 0.4],
    ],
    punto: [
      [0, "swoosh", 0.5],
      [3, "glitch", 0.25],
      [6, "golpe", 0.45],
    ],
    cierre: [
      [0, "boom", 0.7],
      [4, "brillo", 0.5],
      [8, "glitch", 0.3],
      [26, "ding", 0.35],
    ],
  },
};

// ===========================================================================
//  3) CÓMIC — puntitos, viñetas, estallidos
// ===========================================================================
const COMIC_FONDOS = [
  ["#FFCC33", "#FFB300"],
  ["#4FD1C5", "rgba(255,255,255,.35)"],
  ["#FF6FAE", "rgba(255,255,255,.3)"],
];
const TextoComic: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  plano?: boolean;
}> = ({ children, size, color = "#fff", plano }) => (
  <div
    style={{
      fontFamily: COMIC,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: 2,
      color,
      textAlign: "center",
      WebkitTextStroke: plano
        ? undefined
        : `${Math.round(size / 11)}px ${NEGRO}`,
      paintOrder: "stroke fill",
      textShadow: plano ? "none" : `${size / 14}px ${size / 14}px 0 ${NEGRO}`,
    }}
  >
    {children}
  </div>
);
const Estallido: React.FC<{
  size: number;
  color: string;
  children: React.ReactNode;
}> = ({ size, color, children }) => {
  const pts = Array.from({ length: 28 })
    .map((_, i) => {
      const r = i % 2 ? 0.68 : 1;
      const a = (i / 28) * Math.PI * 2;
      return `${50 + Math.cos(a) * 49 * r},${50 + Math.sin(a) * 49 * r}`;
    })
    .join(" ");
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ position: "absolute", overflow: "visible" }}
      >
        <polygon
          points={pts}
          fill={color}
          stroke={NEGRO}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </svg>
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

export const Comic: Plantilla = {
  Fondo: ({ g }) => {
    const [bg, dot] = COMIC_FONDOS[(g.variante ?? 0) % 3];
    return (
      <AbsoluteFill
        style={{
          background: bg,
          backgroundImage: `radial-gradient(${dot} 22%, transparent 24%)`,
          backgroundSize: "34px 34px",
        }}
      />
    );
  },
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 8, 190);
    const b = useResorte(10, 9, 170);
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 70,
          opacity: fuera,
        }}
      >
        <div style={{ transform: `scale(${a}) rotate(-6deg)` }}>
          <Estallido size={480} color="#fff">
            <Emoji e={g.emoji} size={220} />
          </Estallido>
        </div>
        <div style={{ marginTop: 30, transform: `scale(${b}) rotate(-2deg)` }}>
          <TextoComic size={124}>{lineas(g.gancho)}</TextoComic>
        </div>
        {g.sub && (
          <div
            style={{
              marginTop: 40,
              background: NEGRO,
              padding: "10px 30px",
              transform: `rotate(2deg) scale(${b})`,
            }}
          >
            <TextoComic size={56} color={AMARILLO} plano>
              {g.sub}
            </TextoComic>
          </div>
        )}
      </AbsoluteFill>
    );
  },
  Punto: ({ p, i, dur }) => {
    const frame = useCurrentFrame();
    const a = interpolate(frame, [0, 9], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.back(1.8)),
    });
    const fuera = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
    const colores = ["#FFE082", "#B3E5FC", "#FFCCBC", "#E1BEE7"];
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: fuera,
        }}
      >
        <div
          style={{
            width: 900,
            height: 1100,
            background: colores[i % 4],
            border: `12px solid ${NEGRO}`,
            boxShadow: `18px 18px 0 ${NEGRO}`,
            transform: `scale(${a}) rotate(${i % 2 ? 2.5 : -2.5}deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 50,
            padding: 50,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -10,
              left: -10,
              background: NEGRO,
              padding: "4px 24px",
            }}
          >
            <TextoComic size={60} color={AMARILLO} plano>
              {`#${i + 1}`}
            </TextoComic>
          </div>
          <Emoji
            e={p.e}
            size={300}
            style={{ transform: `rotate(${Math.sin(frame / 5) * 7}deg)` }}
          />
          <div
            style={{
              background: "#fff",
              border: `8px solid ${NEGRO}`,
              padding: "24px 30px",
              borderRadius: 30,
              transform: "rotate(-1.5deg)",
            }}
          >
            <TextoComic size={80} color={NEGRO} plano>
              {lineas(p.t)}
            </TextoComic>
          </div>
        </div>
      </AbsoluteFill>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 9, 160);
    const b = useResorte(14, 8, 200);
    const c = useResorte(32, 12);
    return (
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", padding: 70 }}
      >
        <div
          style={{
            transform: `scale(${a}) rotate(-3deg)`,
            border: `10px solid ${NEGRO}`,
            borderRadius: 80,
            boxShadow: `16px 16px 0 ${NEGRO}`,
          }}
        >
          <LogoCard width={460} />
        </div>
        <div
          style={{
            marginTop: 50,
            transform: `scale(${b * (1 + Math.sin(frame / 5) * 0.03)})`,
          }}
        >
          <TextoComic size={130} color={FUCSIA}>
            {lineas(g.cierre)}
          </TextoComic>
        </div>
        <div
          style={{
            marginTop: 44,
            transform: `scale(${c})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          {infoCierre(g.cat).map((l, i) => (
            <div
              key={i}
              style={{
                background: i === 0 ? NEGRO : "#fff",
                border: `5px solid ${NEGRO}`,
                padding: "8px 26px",
                transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
              }}
            >
              <div
                style={{
                  fontFamily: BODY,
                  fontWeight: 900,
                  fontSize: 38,
                  color: i === 0 ? AMARILLO : NEGRO,
                }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "golpe", 0.8],
      [2, "boing", 0.45],
      [10, "pop", 0.6],
    ],
    punto: [
      [0, "swoosh", 0.55],
      [2, "golpe", 0.55],
    ],
    cierre: [
      [0, "golpe", 0.8],
      [14, "pop", 0.7],
      [16, "brillo", 0.4],
      [32, "cajita", 0.45],
    ],
  },
};

// ===========================================================================
//  4) RITMO — palabras en cada golpe (usar con música dembow, 100 bpm)
// ===========================================================================
const COLORES_RITMO = [
  [FUCSIA, "#fff"],
  [NEGRO, FUCSIA_2],
  [AMARILLO, NEGRO],
  [TURQUESA, NEGRO],
  [VINO, AMARILLO],
  [WA, NEGRO],
];
const GOLPE = 18;

const Golpe: React.FC<{
  bg: string;
  c: string;
  children: React.ReactNode;
  frame: number;
  size: number;
  emoji?: string;
}> = ({ bg, c, children, frame, size, emoji }) => {
  const esc = interpolate(frame, [0, 4, 8], [2.4, 0.94, 1], clamp);
  const sac = frame < 5 ? ((frame * 13) % 7) - 3 : 0;
  const latido = 1 + 0.04 * Math.max(0, 1 - (frame % GOLPE) / 6);
  return (
    <AbsoluteFill
      style={{
        background: bg,
        alignItems: "center",
        justifyContent: "center",
        transform: `translate(${sac * 6}px, ${sac * -4}px)`,
        padding: 70,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(-30deg, rgba(255,255,255,.07) 0 60px, transparent 60px 120px)",
          transform: `translateX(${(frame * 6) % 120}px)`,
        }}
      />
      <div
        style={{
          transform: `scale(${esc * latido})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {emoji && <Emoji e={emoji} size={240} style={{ marginBottom: 40 }} />}
        <div
          style={{
            fontFamily: BLOQUE,
            fontSize: size,
            lineHeight: 1.04,
            color: c,
            textAlign: "center",
            textShadow: `0 ${size / 18}px 0 rgba(0,0,0,.25)`,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Ritmo: Plantilla = {
  Fondo: () => null,
  Gancho: ({ g, dur }) => {
    const frame = useCurrentFrame();
    const partes = g.gancho.split("\n");
    const por = Math.floor(dur / partes.length);
    const k = Math.min(partes.length - 1, Math.floor(frame / por));
    const [bg, c] =
      COLORES_RITMO[(k + (g.variante ?? 0)) % COLORES_RITMO.length];
    const largo = partes[k].length;
    return (
      <Golpe
        bg={bg}
        c={c}
        frame={frame - k * por}
        size={largo > 9 ? 130 : largo > 5 ? 190 : 260}
        emoji={k === partes.length - 1 ? g.emoji : undefined}
      >
        {partes[k]}
      </Golpe>
    );
  },
  Punto: ({ g, p, i }) => {
    const frame = useCurrentFrame();
    const [bg, c] =
      COLORES_RITMO[(i * 2 + 1 + (g.variante ?? 0)) % COLORES_RITMO.length];
    const largo = Math.max(...p.t.split("\n").map((l) => l.length));
    return (
      <Golpe
        bg={bg}
        c={c}
        frame={frame}
        size={largo > 12 ? 100 : largo > 8 ? 124 : 160}
        emoji={p.e}
      >
        {lineas(p.t.toUpperCase())}
      </Golpe>
    );
  },
  Cierre: ({ g }) => {
    const frame = useCurrentFrame();
    const a = useResorte(0, 9, 170);
    const b = useResorte(10, 10, 170);
    const c = useResorte(28, 12);
    const latido = 1 + 0.03 * Math.max(0, 1 - (frame % GOLPE) / 8);
    return (
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 80,
          background:
            "linear-gradient(165deg, #FF8FC4 0%, #FFC2DD 50%, #FFE7A8 100%)",
        }}
      >
        <div style={{ transform: `scale(${a * latido})` }}>
          <LogoCard width={480} />
        </div>
        <div style={{ marginTop: 50, transform: `scale(${b})` }}>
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
      </AbsoluteFill>
    );
  },
  sonidos: {
    gancho: [
      [0, "golpe", 0.55],
      [18, "golpe", 0.55],
      [36, "golpe", 0.55],
      [54, "golpe", 0.55],
    ],
    punto: [[0, "golpe", 0.55]],
    cierre: [
      [0, "boom", 0.5],
      [4, "final", 0.55],
      [10, "pop", 0.6],
    ],
  },
};
