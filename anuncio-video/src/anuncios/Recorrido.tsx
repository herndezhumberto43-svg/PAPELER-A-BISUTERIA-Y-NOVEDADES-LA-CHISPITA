import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import {
  AMARILLO,
  BODY,
  clamp,
  FUCSIA,
  FUCSIA_2,
  LogoCard,
  Pista,
  Props,
  TITLE,
  TURQUESA,
  useResorte,
  VINO,
  WA,
} from "../comun";

const { fontFamily: ANTON } = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});

// Escenas (cuadros a 30 fps)
const E = {
  chispa: [0, 66],
  busca: [66, 150],
  app: [150, 264],
  bolsa: [264, 330],
  mapa: [330, 438],
  llego: [438, 492],
  todo: [492, 546],
  cierre: [546, 705],
} as const;
export const DURACION_RECORRIDO = 705;

const CLARO = "#FFF4F8";
const dur = (k: keyof typeof E) => E[k][1] - E[k][0];

/** Salida rápida hacia arriba en los últimos cuadros de una escena. */
const useSalida = (total: number, n = 8) => {
  const f = useCurrentFrame();
  return interpolate(f, [total - n, total], [0, 1], clamp);
};

// ---------------------------------------------------------------------
// 1. Chispa que se dibuja + "LO QUE SE TE OCURRA"
// ---------------------------------------------------------------------
const Chispa: React.FC = () => {
  const f = useCurrentFrame();
  const trazo = interpolate(f, [2, 22], [0, 1], clamp);
  const sube = useResorte(20, 12, 120);
  const t1 = useResorte(26, 10, 160);
  const t2 = useResorte(32, 10, 160);
  const sal = useSalida(dur("chispa"));
  const color = interpolate(f, [18, 30], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, #7A1840, ${VINO} 70%)`,
        alignItems: "center",
        justifyContent: "center",
        opacity: 1 - sal,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 560,
          width: 1080,
          textAlign: "center",
          fontFamily: ANTON,
          fontSize: 200,
          lineHeight: 0.95,
          textTransform: "uppercase",
        }}
      >
        <div
          style={{
            color: "#fff",
            transform: `translateY(${(1 - t1) * 120}px)`,
            opacity: t1,
          }}
        >
          Lo que se
        </div>
        <div
          style={{
            color: AMARILLO,
            transform: `translateY(${(1 - t2) * 120}px)`,
            opacity: t2,
          }}
        >
          te ocurra
        </div>
      </div>
      <svg
        width={520}
        height={520}
        viewBox="-130 -130 260 260"
        style={{
          position: "absolute",
          top: interpolate(sube, [0, 1], [700, 1020]),
          transform: `scale(${interpolate(sube, [0, 1], [1.4, 0.8])}) rotate(${f * 0.6}deg)`,
        }}
      >
        <path
          d="M 10 -115 L -45 10 L 5 10 L -15 115 L 55 -20 L 5 -20 Z"
          fill="none"
          stroke={color > 0.5 ? AMARILLO : FUCSIA_2}
          strokeWidth={14}
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - trazo}
        />
        <path
          d="M 10 -115 L -45 10 L 5 10 L -15 115 L 55 -20 L 5 -20 Z"
          fill={AMARILLO}
          opacity={color}
        />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 2. Barra de búsqueda tecleando
// ---------------------------------------------------------------------
const BUSQUEDA = "cuaderno profesional";
const SUGERENCIAS = [
  "cuaderno profesional",
  "cuaderno de dibujo",
  "colores y plumones",
];

const Busca: React.FC = () => {
  const f = useCurrentFrame();
  const entra = useResorte(0, 13, 150);
  const n = Math.max(0, Math.min(BUSQUEDA.length, Math.floor((f - 10) / 1.6)));
  const sug = useResorte(26, 14, 140);
  const elegida = f > 62;
  const sal = useSalida(dur("busca"));
  const cursor = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill
      style={{
        background: CLARO,
        alignItems: "center",
        opacity: 1 - sal,
        transform: `scale(${1 + sal * 0.15})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 330,
          fontFamily: TITLE,
          fontWeight: 700,
          fontSize: 64,
          color: VINO,
          opacity: entra,
        }}
      >
        Busca lo que necesitas…
      </div>
      <div
        style={{
          position: "absolute",
          top: 720,
          width: 900,
          transform: `scale(${interpolate(entra, [0, 1], [0.6, 1])})`,
          opacity: entra,
        }}
      >
        <div
          style={{
            height: 150,
            borderRadius: 40,
            background: "#fff",
            border: `8px solid ${FUCSIA}`,
            boxShadow: "0 25px 60px rgba(227,22,111,.25)",
            display: "flex",
            alignItems: "center",
            padding: "0 40px",
            gap: 30,
            fontFamily: BODY,
            fontSize: 56,
            color: VINO,
          }}
        >
          <span style={{ fontSize: 60 }}>🔍</span>
          <span style={{ flex: 1, whiteSpace: "nowrap" }}>
            {BUSQUEDA.slice(0, n)}
            <span style={{ opacity: cursor ? 1 : 0, color: FUCSIA }}>|</span>
          </span>
        </div>
        <div
          style={{
            marginTop: 20,
            borderRadius: 34,
            background: "#fff",
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(90,15,46,.12)",
            transform: `translateY(${(1 - sug) * -40}px)`,
            opacity: sug,
          }}
        >
          {SUGERENCIAS.map((s, i) => (
            <div
              key={s}
              style={{
                padding: "30px 44px",
                fontFamily: BODY,
                fontSize: 46,
                color: VINO,
                background:
                  i === 0 && elegida ? "rgba(227,22,111,.12)" : "transparent",
                borderTop: i ? "2px solid #F6DCE7" : "none",
              }}
            >
              <span style={{ opacity: 0.4, marginRight: 24 }}>🔍</span>
              <b>{s.slice(0, Math.min(s.length, n))}</b>
              {s.slice(Math.min(s.length, n))}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 3. Celular con la app: catálogo y luego producto
// ---------------------------------------------------------------------
const Celular: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      width: 600,
      height: 1220,
      borderRadius: 90,
      background: "#1d1d22",
      padding: 18,
      boxShadow: "0 50px 100px rgba(90,15,46,.35)",
      ...style,
    }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 74,
        overflow: "hidden",
        background: "#fff",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 18,
          left: 210,
          width: 146,
          height: 40,
          borderRadius: 20,
          background: "#1d1d22",
          zIndex: 5,
        }}
      />
      {children}
    </div>
  </div>
);

const PRODUCTOS = [
  { e: "📓", n: "Cuaderno profesional" },
  { e: "🖍️", n: "Colores" },
  { e: "✏️", n: "Lápices" },
  { e: "🎒", n: "Mochila" },
];

const App: React.FC = () => {
  const f = useCurrentFrame();
  const entra = useResorte(0, 14, 110);
  const detalle = interpolate(f, [56, 66], [0, 1], clamp);
  const toque = f >= 86 && f < 92;
  const carrito = useResorte(90, 9, 200);
  const sal = useSalida(dur("app"));
  return (
    <AbsoluteFill style={{ background: CLARO, alignItems: "center", opacity: 1 - sal }}>
      {/* texto gigante de fondo */}
      <div
        style={{
          position: "absolute",
          top: 700,
          whiteSpace: "nowrap",
          fontFamily: ANTON,
          fontSize: 330,
          color: "transparent",
          WebkitTextStroke: `4px ${FUCSIA_2}`,
          opacity: 0.35,
          transform: `translateX(${400 - f * 9}px)`,
        }}
      >
        ÚTILES · REGALOS · BISUTERÍA ·
      </div>
      <Celular
        style={{
          top: interpolate(entra, [0, 1], [1950, 340]),
          transform: `rotate(${(1 - entra) * 8}deg)`,
        }}
      >
        {/* encabezado */}
        <div
          style={{
            background: FUCSIA,
            padding: "80px 34px 26px",
            color: "#fff",
            fontFamily: TITLE,
            fontWeight: 700,
            fontSize: 38,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>La Chispita ✨</span>
          <span style={{ position: "relative" }}>
            🛒
            <span
              style={{
                position: "absolute",
                top: -14,
                right: -18,
                width: 36,
                height: 36,
                borderRadius: 18,
                background: AMARILLO,
                color: VINO,
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${carrito})`,
              }}
            >
              1
            </span>
          </span>
        </div>
        {/* catálogo */}
        <div
          style={{
            position: "absolute",
            top: 170,
            left: 0,
            right: 0,
            padding: 26,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 22,
            opacity: 1 - detalle,
            transform: `scale(${1 - detalle * 0.1})`,
          }}
        >
          {PRODUCTOS.map((p, i) => {
            const pop = interpolate(f - 14 - i * 5, [0, 8], [0, 1], clamp);
            const marcado = i === 0 && f > 44;
            return (
              <div
                key={p.n}
                style={{
                  height: 330,
                  borderRadius: 30,
                  background: i % 2 ? "#FFF0F6" : "#EFFBFA",
                  border: marcado ? `6px solid ${FUCSIA}` : "6px solid transparent",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  transform: `scale(${pop * (marcado ? 1.04 : 1)})`,
                }}
              >
                <span style={{ fontSize: 130 }}>{p.e}</span>
                <span
                  style={{
                    fontFamily: BODY,
                    fontWeight: 700,
                    fontSize: 28,
                    color: VINO,
                    textAlign: "center",
                    padding: "0 10px",
                  }}
                >
                  {p.n}
                </span>
              </div>
            );
          })}
        </div>
        {/* detalle de producto */}
        <div
          style={{
            position: "absolute",
            top: 160,
            left: 0,
            right: 0,
            bottom: 0,
            padding: 34,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: detalle,
            transform: `translateX(${(1 - detalle) * 200}px)`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: 520,
              borderRadius: 40,
              background: "#EFFBFA",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 300,
            }}
          >
            📓
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 30,
              fontFamily: TITLE,
              fontWeight: 700,
              fontSize: 48,
              color: VINO,
            }}
          >
            Cuaderno profesional
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              fontFamily: BODY,
              fontSize: 30,
              color: "#9a6a7d",
              marginTop: 6,
            }}
          >
            Raya · 100 hojas
          </div>
          <div
            style={{
              marginTop: "auto",
              marginBottom: 30,
              width: "100%",
              padding: "34px 0",
              borderRadius: 34,
              background: toque ? VINO : FUCSIA,
              transform: `scale(${toque ? 0.94 : 1})`,
              color: "#fff",
              textAlign: "center",
              fontFamily: TITLE,
              fontWeight: 700,
              fontSize: 40,
            }}
          >
            {f >= 88 ? "¡Agregado! ✓" : "Agregar al carrito"}
          </div>
        </div>
      </Celular>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// Bolsa de papel con el logo
// ---------------------------------------------------------------------
const Bolsa: React.FC<{ ancho: number; abierta?: number }> = ({
  ancho,
  abierta = 0,
}) => (
  <div style={{ width: ancho, position: "relative" }}>
    <svg width={ancho} height={ancho * 1.15} viewBox="0 0 200 230">
      {/* asas */}
      <path
        d="M 70 50 C 70 10, 130 10, 130 50"
        fill="none"
        stroke={VINO}
        strokeWidth={7}
        opacity={1 - abierta}
      />
      <polygon points="20,50 180,50 190,225 10,225" fill="#E8C49A" />
      <polygon points="20,50 180,50 176,72 24,72" fill="#D9AE7E" />
      <rect x={10} y={205} width={180} height={20} fill="#D9AE7E" />
    </svg>
    <div
      style={{
        position: "absolute",
        top: ancho * 0.48,
        left: ancho * 0.29,
        transform: "rotate(-4deg)",
      }}
    >
      <LogoCard width={ancho * 0.42} />
    </div>
  </div>
);

const Empaca: React.FC = () => {
  const f = useCurrentFrame();
  const entra = useResorte(0, 12, 140);
  const titulo = useResorte(6, 12, 160);
  const sal = useSalida(dur("bolsa"));
  const caen = ["📓", "🖍️", "✏️"];
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 60%, #fff, ${CLARO})`,
        alignItems: "center",
        opacity: 1 - sal,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 300,
          fontFamily: ANTON,
          fontSize: 150,
          color: VINO,
          textAlign: "center",
          lineHeight: 1,
          transform: `scale(${titulo})`,
        }}
      >
        LO PREPARAMOS
        <div style={{ color: FUCSIA, fontSize: 90 }}>CON CARIÑO 💖</div>
      </div>
      {caen.map((e, i) => {
        const t = interpolate(f, [14 + i * 8, 30 + i * 8], [0, 1], clamp);
        return (
          <div
            key={e}
            style={{
              position: "absolute",
              left: 400 + i * 90,
              top: interpolate(t, [0, 1], [560, 1010]),
              fontSize: 150,
              opacity: t < 1 ? 1 : 0,
              transform: `rotate(${(i - 1) * 25 + t * 90}deg)`,
            }}
          >
            {e}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 960,
          transform: `scale(${entra}) translateY(${Math.sin(f / 4) * (f > 44 ? 0 : 3)}px)`,
          zIndex: 2,
        }}
      >
        <Bolsa ancho={560} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 4. Mapa en 3D con la ruta hasta tu casa
// ---------------------------------------------------------------------
const RUTA: [number, number][] = [
  [240, 900],
  [240, 620],
  [560, 620],
  [560, 330],
  [860, 330],
  [860, 140],
];
const puntoEn = (t: number): [number, number] => {
  const segs = RUTA.slice(1).map((p, i) => {
    const a = RUTA[i];
    return { a, b: p, l: Math.hypot(p[0] - a[0], p[1] - a[1]) };
  });
  const total = segs.reduce((s, x) => s + x.l, 0);
  let d = t * total;
  for (const s of segs) {
    if (d <= s.l) {
      const k = d / s.l;
      return [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k];
    }
    d -= s.l;
  }
  return RUTA[RUTA.length - 1];
};

const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const entra = useResorte(0, 14, 90);
  const t = interpolate(f, [18, 92], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const tarjeta = useResorte(8, 12, 150);
  const [mx, my] = puntoEn(t);
  const sal = useSalida(dur("mapa"));
  const bloques: React.ReactNode[] = [];
  for (let c = 0; c < 5; c++)
    for (let r = 0; r < 5; r++) {
      const x = 30 + c * 210;
      const y = 30 + r * 200;
      const h = 30 + ((c * 7 + r * 13) % 5) * 14;
      bloques.push(
        <g key={`${c}-${r}`}>
          <rect x={x + 6} y={y + 6} width={150} height={140} rx={10} fill="#D9CDD3" />
          <rect x={x} y={y - h * 0.15} width={150} height={140} rx={10} fill="#fff" />
        </g>,
      );
    }
  const puntos = RUTA.map((p) => p.join(",")).join(" ");
  return (
    <AbsoluteFill style={{ background: "#F3ECEF", opacity: 1 - sal }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 560,
          width: 1080,
          height: 1060,
          transform: `perspective(1600px) rotateX(${interpolate(entra, [0, 1], [0, 42])}deg) scale(${interpolate(entra, [0, 1], [1.4, 1.15])})`,
          transformOrigin: "50% 60%",
        }}
      >
        <svg width={1080} height={1060} viewBox="0 0 1080 1060">
          <rect width={1080} height={1060} fill="#E9DEE3" />
          {bloques}
          <polyline
            points={puntos}
            fill="none"
            stroke="rgba(227,22,111,.2)"
            strokeWidth={34}
            strokeLinejoin="round"
          />
          <polyline
            points={puntos}
            fill="none"
            stroke={FUCSIA}
            strokeWidth={34}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - t}
          />
          <text x={250} y={1000} fontFamily={BODY} fontWeight={800} fontSize={30} fill="#9a6a7d">
            C. 134
          </text>
        </svg>
      </div>
      {/* marcadores (fuera del 3D para que se vean derechos) */}
      {(() => {
        const proyecta = (x: number, y: number) => {
          // aproximación de la proyección del plano inclinado
          const k = entra;
          const yy = 560 + y * interpolate(k, [0, 1], [1, 0.82]) + interpolate(k, [0, 1], [0, 150]);
          const esc = interpolate(y, [0, 1060], [0.8, 1.25]);
          const xx = 540 + (x - 540) * esc * interpolate(k, [0, 1], [1.4, 1.1]);
          return [xx, yy, esc] as const;
        };
        const [tx, ty] = proyecta(240, 900);
        const [cx, cy] = proyecta(860, 140);
        const [px, py, pe] = proyecta(mx, my);
        return (
          <>
            <div style={{ position: "absolute", left: tx - 60, top: ty - 150, fontSize: 110 }}>🏬</div>
            <div
              style={{
                position: "absolute",
                left: cx - 55,
                top: cy - 130,
                fontSize: 100,
                transform: `scale(${t > 0.97 ? 1.25 : 1})`,
              }}
            >
              🏠
            </div>
            <div
              style={{
                position: "absolute",
                left: px - 60 * pe,
                top: py - 110 * pe,
                fontSize: 110 * pe,
                opacity: t > 0 && t < 0.99 ? 1 : 0,
                transform: `translateY(${Math.sin(f / 2) * 4}px)`,
              }}
            >
              🛵
            </div>
          </>
        );
      })()}
      {/* texto y tarjeta */}
      <div
        style={{
          position: "absolute",
          top: 150,
          width: 1080,
          textAlign: "center",
          fontFamily: ANTON,
          fontSize: 140,
          lineHeight: 1,
          color: VINO,
          opacity: entra,
        }}
      >
        YA VA <span style={{ color: FUCSIA }}>EN CAMINO</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 120,
          width: 840,
          padding: "30px 40px",
          borderRadius: 34,
          background: "#fff",
          boxShadow: "0 20px 50px rgba(90,15,46,.15)",
          transform: `translateY(${(1 - tarjeta) * -60}px)`,
          opacity: tarjeta,
          fontFamily: BODY,
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 800, color: VINO }}>
          🛵 Tu pedido va en camino
        </div>
        <div
          style={{
            marginTop: 18,
            height: 18,
            borderRadius: 9,
            background: "#F6DCE7",
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${10 + t * 90}%`, height: "100%", background: FUCSIA }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 5. Notificación "Entregado" + bolsa
// ---------------------------------------------------------------------
const Llego: React.FC = () => {
  const f = useCurrentFrame();
  const noti = useResorte(4, 12, 170);
  const bolsa = useResorte(0, 9, 160);
  const sal = useSalida(dur("llego"), 6);
  return (
    <AbsoluteFill style={{ background: "#fff", alignItems: "center", opacity: 1 - sal }}>
      <div
        style={{
          position: "absolute",
          top: 220,
          width: 900,
          padding: "34px 40px",
          borderRadius: 40,
          background: "rgba(250,245,248,.95)",
          boxShadow: "0 25px 60px rgba(0,0,0,.12)",
          display: "flex",
          gap: 30,
          alignItems: "center",
          transform: `translateY(${(1 - noti) * -300}px)`,
          fontFamily: BODY,
        }}
      >
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: 28,
            background: FUCSIA,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 64,
          }}
        >
          ✨
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 30, color: "#9a6a7d" }}>La Chispita · ahora</div>
          <div style={{ fontSize: 46, fontWeight: 800, color: VINO }}>Entregado ✅</div>
          <div style={{ fontSize: 32, color: VINO }}>Tu pedido llegó a tu puerta</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 760,
          transform: `scale(${bolsa}) rotate(${Math.sin(f / 3) * 2 * (1 - noti)}deg)`,
        }}
      >
        <Bolsa ancho={620} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 6. "TODO LO QUE NECESITAS" con productos saliendo
// ---------------------------------------------------------------------
const SALEN = [
  { e: "📓", x: -330, y: -420, r: -20 },
  { e: "🎁", x: 300, y: -460, r: 18 },
  { e: "💍", x: -120, y: -600, r: -8 },
  { e: "🖍️", x: 420, y: -250, r: 30 },
  { e: "🧸", x: -430, y: -200, r: -25 },
  { e: "🎀", x: 120, y: -330, r: 10 },
];

const Todo: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = useResorte(0, 11, 170);
  const t2 = useResorte(6, 11, 170);
  const sal = useSalida(dur("todo"), 6);
  return (
    <AbsoluteFill style={{ background: CLARO, alignItems: "center", opacity: 1 - sal }}>
      <div
        style={{
          position: "absolute",
          top: 230,
          width: 1080,
          textAlign: "center",
          fontFamily: ANTON,
          lineHeight: 0.95,
        }}
      >
        <div style={{ fontSize: 170, color: VINO, transform: `scale(${t1})` }}>
          TODO LO QUE
        </div>
        <div style={{ fontSize: 190, color: FUCSIA, transform: `scale(${t2})` }}>
          NECESITAS.
        </div>
      </div>
      {SALEN.map((p, i) => {
        const s = useResorte(4 + i * 3, 10, 120);
        return (
          <div
            key={p.e}
            style={{
              position: "absolute",
              left: 540 - 75 + p.x * s,
              top: 1250 + p.y * s,
              fontSize: 150,
              transform: `rotate(${p.r * s + Math.sin((f + i * 9) / 7) * 5}deg) scale(${0.3 + s * 0.7})`,
            }}
          >
            {p.e}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1200 }}>
        <Bolsa ancho={520} abierta={1} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
// 7. Cierre: "DEL CUADERNO A LOS ARETES" + logo + datos
// ---------------------------------------------------------------------
const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const a = useResorte(0, 10, 170);
  const b = useResorte(8, 10, 170);
  const logo = useResorte(26, 10, 140);
  const datos = useResorte(38, 14, 140);
  const brillo = interpolate(f % 40, [0, 20, 40], [0.6, 1, 0.6]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, #7A1840, ${VINO} 70%)`,
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 190,
          width: 1080,
          textAlign: "center",
          fontFamily: ANTON,
          lineHeight: 1,
        }}
      >
        <div style={{ fontSize: 70, color: "#fff", opacity: a }}>DEL</div>
        <div
          style={{
            fontSize: 190,
            color: AMARILLO,
            transform: `translateX(${(1 - a) * -700}px)`,
          }}
        >
          CUADERNO
        </div>
        <div style={{ fontSize: 70, color: "#fff", opacity: b }}>A LOS</div>
        <div
          style={{
            fontSize: 190,
            color: FUCSIA_2,
            transform: `translateX(${(1 - b) * 700}px)`,
          }}
        >
          ARETES
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1000,
          transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`,
          filter: `drop-shadow(0 0 ${30 * brillo}px rgba(255,201,60,.6))`,
        }}
      >
        <LogoCard width={380} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1380,
          width: 1080,
          textAlign: "center",
          opacity: datos,
          transform: `translateY(${(1 - datos) * 40}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "20px 50px",
            borderRadius: 60,
            background: AMARILLO,
            color: VINO,
            fontFamily: TITLE,
            fontWeight: 700,
            fontSize: 58,
          }}
        >
          📲 Nuestra app, ¡muy pronto!
        </div>
        <div
          style={{
            marginTop: 30,
            fontFamily: BODY,
            fontWeight: 700,
            fontSize: 40,
            color: "#fff",
          }}
        >
          Envío a domicilio en pedidos desde $150
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: TITLE,
            fontWeight: 700,
            fontSize: 52,
            color: WA,
          }}
        >
          WhatsApp 999 228 1699
        </div>
        <div style={{ marginTop: 10, fontFamily: BODY, fontSize: 34, color: TURQUESA }}>
          C. 134 x 55 y 53, Col. El Porvenir, Mérida
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------
const ESCENAS: [keyof typeof E, React.FC][] = [
  ["chispa", Chispa],
  ["busca", Busca],
  ["app", App],
  ["bolsa", Empaca],
  ["mapa", Mapa],
  ["llego", Llego],
  ["todo", Todo],
  ["cierre", Cierre],
];

// Locución (voz es_MX generada con Piper): [cuadro, archivo, duración en cuadros]
const VOZ: [number, number, number][] = [
  [24, 0, 35],
  [70, 1, 63],
  [156, 2, 92],
  [268, 3, 47],
  [336, 4, 56],
  [444, 5, 22],
  [498, 6, 42],
  [556, 7, 135],
];
const hablando = (f: number) =>
  VOZ.some(([d, , l]) => f >= d - 4 && f <= d + l + 4);

export const Recorrido: React.FC<Props & { voz?: boolean }> = ({
  musica = true,
  voz = false,
}) => {
  const tecleo: [number, string, number][] = [];
  for (let i = 0; i < 5; i++) tecleo.push([E.busca[0] + 10 + i * 7, "tecleo", 0.5]);
  return (
    <AbsoluteFill style={{ background: VINO }}>
      {ESCENAS.map(([k, C]) => (
        <Sequence key={k} from={E[k][0]} durationInFrames={dur(k)}>
          <C />
        </Sequence>
      ))}
      {voz &&
        VOZ.map(([d, i]) => (
          <Sequence key={`v${i}`} from={d} durationInFrames={150} layout="none">
            <Audio src={staticFile(`sonidos/voz-recorrido/voz${i}.wav`)} volume={1} />
          </Sequence>
        ))}
      <Pista
        musica={musica}
        archivo="musica_trap"
        total={DURACION_RECORRIDO}
        volumen={0.4}
        loop
        atenuar={(f) => (voz && hablando(f) ? 0.45 : 1)}
        efectos={([
          [2, "riser", 0.5],
          [22, "brillo", 0.7],
          [26, "golpe", 0.8],
          [E.busca[0], "whoosh", 0.6],
          ...tecleo,
          [E.busca[0] + 62, "clic", 0.8],
          [E.app[0], "swoosh", 0.7],
          [E.app[0] + 14, "pop", 0.5],
          [E.app[0] + 44, "clic", 0.7],
          [E.app[0] + 56, "whoosh", 0.5],
          [E.app[0] + 86, "clic", 0.8],
          [E.app[0] + 90, "moneda", 0.6],
          [E.bolsa[0], "boing", 0.6],
          [E.bolsa[0] + 28, "cajita", 0.7],
          [E.bolsa[0] + 44, "cajita", 0.6],
          [E.mapa[0], "whoosh", 0.6],
          [E.mapa[0] + 18, "subida", 0.5],
          [E.mapa[0] + 90, "ding", 0.7],
          [E.llego[0], "msj_recibido", 0.9],
          [E.llego[0] + 6, "exito", 0.6],
          [E.todo[0], "golpe", 0.8],
          [E.todo[0] + 4, "confeti", 0.7],
          [E.cierre[0], "swoosh", 0.7],
          [E.cierre[0] + 8, "swoosh", 0.6],
          [E.cierre[0] + 26, "brillo", 0.8],
          [E.cierre[0] + 38, "final", 0.8],
        ] as [number, string, number][]).map(([a, b, c]) => [
          a,
          b,
          voz && hablando(a) ? c * 0.7 : c,
        ])}
      />
    </AbsoluteFill>
  );
};
