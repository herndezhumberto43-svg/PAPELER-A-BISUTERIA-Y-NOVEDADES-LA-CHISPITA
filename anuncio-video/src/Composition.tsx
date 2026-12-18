import React from "react";
import { Locucion, hablando } from "./voz";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

export const { fontFamily: TITLE } = loadFredoka("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});
export const { fontFamily: BODY } = loadNunito("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin", "latin-ext"],
});

// ---------- Datos de la tienda (editar aquí) ----------
export const TIENDA = {
  whatsapp: "999 228 1699",
  direccion: "C. 134 x 55 y 53, Col. El Porvenir, Mérida",
};

// ---------- Colores de la marca ----------
export const FUCSIA = "#E3166F";
export const FUCSIA_2 = "#FF4DA6";
export const VINO = "#5A0F2E";
export const AMARILLO = "#FFC93C";
export const TURQUESA = "#4FD1C5";
export const WA = "#25D366";

const FPS = 30;
// Duración de cada escena (en cuadros, 30 por segundo)
const S1 = 105; // Logo + "¡Tenemos una noticia!"
const S2 = 105; // "Muy pronto: nuestra tienda en línea"
const S3 = 195; // Teléfono con la app
const S4 = 135; // La app está lista, cargando productos
const S5 = 150; // Cierre
const TOTAL = S1 + S2 + S3 + S4 + S5; // 690 = 23 s

export const MyComposition = () => {
  return (
    <Composition
      id="AnuncioChispita"
      component={Anuncio}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

// =====================================================================
//  Utilidades
// =====================================================================
export const usePop = (delay = 0, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness: 140 },
  });
};

const useFadeOut = (dur: number, len = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [dur - len, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const Sparkle: React.FC<{
  size: number;
  color: string;
  style?: React.CSSProperties;
}> = ({ size, color, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path
      d="M50 2 C55 38 62 45 98 50 C62 55 55 62 50 98 C45 62 38 55 2 50 C38 45 45 38 50 2Z"
      fill={color}
      stroke="#fff"
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </svg>
);

export const Heart: React.FC<{
  size: number;
  color: string;
  style?: React.CSSProperties;
}> = ({ size, color, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path
      d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88Z"
      fill={color}
      stroke="#fff"
      strokeWidth={6}
    />
  </svg>
);

export const Flower: React.FC<{
  size: number;
  color: string;
  style?: React.CSSProperties;
}> = ({ size, color, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse
        key={r}
        cx={50}
        cy={27}
        rx={17}
        ry={23}
        fill={color}
        stroke="#fff"
        strokeWidth={5}
        transform={`rotate(${r} 50 50)`}
      />
    ))}
    <circle
      cx={50}
      cy={50}
      r={13}
      fill={AMARILLO}
      stroke="#fff"
      strokeWidth={5}
    />
  </svg>
);

// Fondo degradado rosa-amarillo con figuras flotantes (igual que el logo)
const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const deco = [
    { x: 70, y: 180, s: 90, t: "sparkle", c: AMARILLO },
    { x: 900, y: 140, s: 110, t: "flower", c: TURQUESA },
    { x: 940, y: 820, s: 80, t: "heart", c: FUCSIA_2 },
    { x: 40, y: 1000, s: 100, t: "flower", c: FUCSIA_2 },
    { x: 880, y: 1500, s: 95, t: "sparkle", c: "#fff" },
    { x: 90, y: 1700, s: 85, t: "heart", c: TURQUESA },
    { x: 520, y: 60, s: 60, t: "sparkle", c: FUCSIA },
    { x: 560, y: 1820, s: 70, t: "sparkle", c: AMARILLO },
  ];
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(160deg, #FF8FC4 0%, #FFC2DD 45%, #FFE7A8 100%)",
      }}
    >
      {deco.map((d, i) => {
        const y = d.y + Math.sin((frame + i * 37) / 28) * 18;
        const rot = Math.sin((frame + i * 20) / 45) * 14;
        const st: React.CSSProperties = {
          position: "absolute",
          left: d.x,
          top: y,
          transform: `rotate(${rot}deg)`,
          opacity: 0.85,
          filter: "drop-shadow(0 6px 10px rgba(90,15,46,.18))",
        };
        if (d.t === "sparkle")
          return <Sparkle key={i} size={d.s} color={d.c} style={st} />;
        if (d.t === "heart")
          return <Heart key={i} size={d.s} color={d.c} style={st} />;
        return <Flower key={i} size={d.s} color={d.c} style={st} />;
      })}
    </AbsoluteFill>
  );
};

// Texto grande tipo "sticker" con borde blanco
export const Sticker: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size, color = FUCSIA, style }) => (
  <div
    style={{
      fontFamily: TITLE,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.02,
      color,
      textAlign: "center",
      WebkitTextStroke: `${Math.round(size / 9)}px #fff`,
      paintOrder: "stroke fill",
      filter: "drop-shadow(0 8px 0 rgba(90,15,46,.18))",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pastilla: React.FC<{
  children: React.ReactNode;
  bg?: string;
  size?: number;
}> = ({ children, bg = FUCSIA, size = 54 }) => (
  <div
    style={{
      background: bg,
      color: "#fff",
      fontFamily: TITLE,
      fontWeight: 600,
      fontSize: size,
      padding: `${size * 0.35}px ${size * 0.8}px`,
      borderRadius: 999,
      border: "8px solid #fff",
      boxShadow: "0 14px 30px rgba(90,15,46,.25)",
      textAlign: "center",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

export const LogoCard: React.FC<{ width: number }> = ({ width }) => (
  <div
    style={{
      width,
      borderRadius: width * 0.14,
      border: `${width * 0.03}px solid #fff`,
      overflow: "hidden",
      boxShadow: "0 30px 60px rgba(90,15,46,.30)",
    }}
  >
    <Img
      src={staticFile("logo.jpg")}
      style={{ width: "100%", display: "block" }}
    />
  </div>
);

// =====================================================================
//  Escena 1: Logo
// =====================================================================
const Escena1: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = usePop(4, 9);
  const txt = usePop(32, 12);
  const out = useFadeOut(S1);
  const wobble = Math.sin(frame / 9) * 2;
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", opacity: out }}
    >
      <div style={{ transform: `scale(${logo}) rotate(${wobble}deg)` }}>
        <LogoCard width={800} />
      </div>
      <div
        style={{
          marginTop: 90,
          transform: `translateY(${(1 - txt) * 120}px) scale(${0.6 + 0.4 * txt})`,
          opacity: txt,
        }}
      >
        <Sticker size={120}>
          ¡Tenemos una
          <br />
          noticia!
        </Sticker>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
//  Escena 2: Muy pronto
// =====================================================================
const Escena2: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(0, 9);
  const b = usePop(22, 10);
  const c = usePop(42, 12);
  const out = useFadeOut(S2);
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: out,
        gap: 60,
      }}
    >
      <div style={{ transform: `scale(${a * pulse}) rotate(-4deg)` }}>
        <Sticker size={200} color={VINO}>
          MUY
          <br />
          PRONTO
        </Sticker>
      </div>
      <div style={{ transform: `scale(${b})`, opacity: b }}>
        <Sticker size={88} color={FUCSIA}>
          llega nuestra
        </Sticker>
      </div>
      <div style={{ transform: `scale(${c}) rotate(2deg)`, opacity: c }}>
        <Pastilla size={84}>Tienda en línea</Pastilla>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
//  Escena 3: Teléfono con la app
// =====================================================================
export const IconoProducto: React.FC<{ tipo: number }> = ({ tipo }) => {
  const s = 120;
  if (tipo === 0)
    // lápiz
    return (
      <svg width={s} height={s} viewBox="0 0 100 100">
        <g transform="rotate(35 50 50)">
          <rect x={40} y={10} width={20} height={60} rx={3} fill={AMARILLO} />
          <rect x={40} y={10} width={20} height={10} fill={FUCSIA_2} />
          <polygon points="40,70 60,70 50,92" fill="#F5D3A8" />
          <polygon points="46,84 54,84 50,92" fill={VINO} />
        </g>
      </svg>
    );
  if (tipo === 1)
    // cuaderno
    return (
      <svg width={s} height={s} viewBox="0 0 100 100">
        <rect x={22} y={12} width={58} height={76} rx={6} fill={TURQUESA} />
        <rect x={22} y={12} width={12} height={76} rx={4} fill="#2BA89D" />
        <rect x={42} y={28} width={30} height={14} rx={3} fill="#fff" />
        <circle cx={57} cy={62} r={9} fill={FUCSIA_2} />
      </svg>
    );
  if (tipo === 2)
    // anillo
    return (
      <svg width={s} height={s} viewBox="0 0 100 100">
        <circle
          cx={50}
          cy={60}
          r={26}
          fill="none"
          stroke={AMARILLO}
          strokeWidth={9}
        />
        <polygon
          points="50,14 64,30 50,44 36,30"
          fill={FUCSIA_2}
          stroke="#fff"
          strokeWidth={3}
        />
      </svg>
    );
  if (tipo === 3)
    // collar
    return (
      <svg width={s} height={s} viewBox="0 0 100 100">
        <path
          d="M18 18 Q50 80 82 18"
          fill="none"
          stroke={AMARILLO}
          strokeWidth={4}
          strokeDasharray="2 5"
        />
        <path
          d="M50 52 C40 44 36 38 36 32 C36 27 40 24 44 24 C47 24 49 26 50 29 C51 26 53 24 56 24 C60 24 64 27 64 32 C64 38 60 44 50 52Z"
          transform="translate(0 18)"
          fill={FUCSIA}
        />
      </svg>
    );
  if (tipo === 4)
    // regalo
    return (
      <svg width={s} height={s} viewBox="0 0 100 100">
        <rect x={20} y={40} width={60} height={46} rx={5} fill={FUCSIA_2} />
        <rect x={15} y={30} width={70} height={16} rx={4} fill={FUCSIA} />
        <rect x={45} y={30} width={10} height={56} fill={AMARILLO} />
        <ellipse
          cx={40}
          cy={26}
          rx={10}
          ry={7}
          fill="none"
          stroke={AMARILLO}
          strokeWidth={5}
        />
        <ellipse
          cx={60}
          cy={26}
          rx={10}
          ry={7}
          fill="none"
          stroke={AMARILLO}
          strokeWidth={5}
        />
      </svg>
    );
  // cinta washi
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={34} fill={FUCSIA_2} />
      <circle cx={50} cy={50} r={16} fill="#1A1A23" />
      <circle cx={38} cy={30} r={4} fill="#fff" />
      <circle cx={68} cy={42} r={4} fill="#fff" />
      <circle cx={60} cy={72} r={4} fill="#fff" />
      <circle cx={30} cy={60} r={4} fill="#fff" />
    </svg>
  );
};

const PRODUCTOS = [
  { n: "Lápices de colores", t: 0, c: "Papelería" },
  { n: "Cuaderno decorado", t: 1, c: "Papelería" },
  { n: "Anillo brillante", t: 2, c: "Bisutería" },
  { n: "Collar de corazón", t: 3, c: "Bisutería" },
  { n: "Detalles para regalo", t: 4, c: "Novedades" },
  { n: "Cinta washi", t: 5, c: "Novedades" },
];

export const PantallaApp: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [70, 150], [0, -250], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  // categoría activa cambia
  const cat =
    Math.floor(
      interpolate(frame, [0, 180], [0, 4], { extrapolateRight: "clamp" }),
    ) % 4;
  // botón carrito "rebota" al agregar
  const tap = frame >= 110 && frame < 125;
  const cartCount = frame >= 112 ? 1 : 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0A0A0D",
        backgroundImage:
          "radial-gradient(600px 300px at 90% -5%, rgba(255,30,138,.30), transparent 60%)",
        fontFamily: BODY,
        color: "#F6F3F8",
        overflow: "hidden",
      }}
    >
      {/* Encabezado */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "70px 30px 18px",
        }}
      >
        <Img
          src={staticFile("logo.jpg")}
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            objectFit: "cover",
          }}
        />
        <div
          style={{ fontFamily: TITLE, fontWeight: 600, fontSize: 36, flex: 1 }}
        >
          La Chispita
        </div>
        <div
          style={{
            position: "relative",
            width: 64,
            height: 64,
            borderRadius: 20,
            background: "#FF1E8A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${tap ? 1.2 : 1})`,
          }}
        >
          <svg
            width={36}
            height={36}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth={2.4}
          >
            <path
              d="M3 4h2l2.4 11h10.2L20 7H6.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={9} cy={19.5} r={1.5} fill="#fff" />
            <circle cx={17} cy={19.5} r={1.5} fill="#fff" />
          </svg>
          {cartCount > 0 && (
            <div
              style={{
                position: "absolute",
                top: -10,
                right: -10,
                background: "#fff",
                color: "#C2005F",
                width: 34,
                height: 34,
                borderRadius: 99,
                fontSize: 22,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              1
            </div>
          )}
        </div>
      </div>
      {/* Buscador */}
      <div style={{ padding: "8px 30px" }}>
        <div
          style={{
            background: "#1A1A23",
            border: "2px solid rgba(255,77,166,.45)",
            borderRadius: 999,
            padding: "18px 26px",
            fontSize: 26,
            color: "#A8A1B4",
          }}
        >
          Buscar productos…
        </div>
      </div>
      {/* Categorías */}
      <div
        style={{
          display: "flex",
          gap: 10,
          padding: "18px 24px",
          flexWrap: "nowrap",
        }}
      >
        {["Todos", "Papelería", "Bisutería", "Novedades"].map((c, i) => (
          <div
            key={c}
            style={{
              padding: "10px 16px",
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 800,
              background:
                i === cat
                  ? "linear-gradient(135deg,#FF1E8A,#FF4DA6)"
                  : "#1A1A23",
              border: "1px solid rgba(255,255,255,.09)",
              whiteSpace: "nowrap",
            }}
          >
            {c}
          </div>
        ))}
      </div>
      {/* Productos */}
      <div
        style={{
          position: "absolute",
          top: 322,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            padding: "10px 30px",
            transform: `translateY(${scroll}px)`,
          }}
        >
          {PRODUCTOS.map((p, i) => (
            <div
              key={p.n}
              style={{
                background: "#121218",
                borderRadius: 24,
                border:
                  i === 0 && tap
                    ? "3px solid #FF4DA6"
                    : "1px solid rgba(255,255,255,.09)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: 190,
                  background: "linear-gradient(160deg,#FFD0E5,#FFEFC6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconoProducto tipo={p.t} />
              </div>
              <div style={{ padding: "14px 16px 18px" }}>
                <div
                  style={{ fontSize: 16, color: "#FF4DA6", fontWeight: 800 }}
                >
                  {p.c}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    margin: "4px 0 12px",
                  }}
                >
                  {p.n}
                </div>
                <div
                  style={{
                    background: "linear-gradient(135deg,#FF1E8A,#FF4DA6)",
                    borderRadius: 999,
                    textAlign: "center",
                    padding: "10px 0",
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  Agregar
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Botón WhatsApp */}
      <div
        style={{
          position: "absolute",
          left: 30,
          right: 30,
          bottom: 40,
          background: WA,
          color: "#06210F",
          borderRadius: 999,
          padding: "20px 0",
          textAlign: "center",
          fontSize: 28,
          fontWeight: 900,
          boxShadow: "0 10px 30px rgba(37,211,102,.35)",
        }}
      >
        Pedir por WhatsApp
      </div>
    </div>
  );
};

export const Telefono: React.FC = () => (
  <div
    style={{
      width: 640,
      height: 1240,
      borderRadius: 90,
      background: "#141418",
      padding: 18,
      boxShadow: "0 40px 80px rgba(90,15,46,.40), inset 0 0 0 4px #2A2A33",
      border: "8px solid #fff",
    }}
  >
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: 72,
        overflow: "hidden",
      }}
    >
      <PantallaApp />
      <div
        style={{
          position: "absolute",
          top: 18,
          left: "50%",
          width: 170,
          height: 40,
          marginLeft: -85,
          background: "#000",
          borderRadius: 30,
        }}
      />
    </div>
  </div>
);

const MENSAJES = [
  ["Busca lo que", "necesitas"],
  ["Arma tu", "carrito"],
  ["Pide por", "WhatsApp"],
  ["Recoge en tienda", "o a domicilio"],
];

const Escena3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phone = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const out = useFadeOut(S3);
  const per = 44;
  const idx = Math.min(
    MENSAJES.length - 1,
    Math.floor(Math.max(0, frame - 12) / per),
  );
  const local = Math.max(0, frame - 12) - idx * per;
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 160 },
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: out }}>
      <div
        style={{
          position: "absolute",
          top: 110,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          transform: `scale(${pop})`,
          opacity: frame < 12 ? 0 : 1,
        }}
      >
        <Sticker size={92}>
          {MENSAJES[idx][0]}
          <br />
          {MENSAJES[idx][1]}
        </Sticker>
      </div>
      <div
        style={{
          position: "absolute",
          top: 370 + (1 - phone) * 1400,
          transform: `rotate(${(1 - phone) * 8 - 2}deg) scale(0.92)`,
          transformOrigin: "top center",
        }}
      >
        <Telefono />
      </div>
      {idx === 3 && (
        <div
          style={{
            position: "absolute",
            bottom: 120,
            transform: `scale(${pop}) rotate(-3deg)`,
          }}
        >
          <Pastilla bg={VINO} size={44}>
            Domicilio desde $150
          </Pastilla>
        </div>
      )}
    </AbsoluteFill>
  );
};

// =====================================================================
//  Escena 4: La app ya está lista — estamos agregando productos
// =====================================================================
const Escena4: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(0, 10);
  const check = usePop(8, 8);
  const b = usePop(30, 12);
  const out = useFadeOut(S4);
  const progreso = interpolate(frame, [40, 125], [0, 82], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const puntos = ".".repeat(Math.floor(frame / 8) % 4);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: out,
        padding: 90,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 30,
          transform: `scale(${a})`,
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 99,
            background: WA,
            border: "10px solid #fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${check})`,
            boxShadow: "0 14px 30px rgba(90,15,46,.25)",
          }}
        >
          <svg
            width={80}
            height={80}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth={3.5}
          >
            <path
              d="M4 12.5l5 5L20 6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <Sticker size={110} color={VINO} style={{ textAlign: "left" }}>
          ¡La app
          <br />
          ya está lista!
        </Sticker>
      </div>
      <div
        style={{
          marginTop: 110,
          opacity: b,
          transform: `translateY(${(1 - b) * 80}px)`,
          width: "100%",
        }}
      >
        <Sticker size={76}>Estamos subiendo todos nuestros productos</Sticker>
        {/* Barra de progreso */}
        <div
          style={{
            marginTop: 70,
            height: 80,
            borderRadius: 99,
            background: "rgba(255,255,255,.75)",
            border: "8px solid #fff",
            overflow: "hidden",
            boxShadow: "0 14px 30px rgba(90,15,46,.2)",
          }}
        >
          <div
            style={{
              width: `${progreso}%`,
              height: "100%",
              borderRadius: 99,
              background: `repeating-linear-gradient(-45deg, ${FUCSIA} 0 30px, ${FUCSIA_2} 30px 60px)`,
              backgroundPositionX: frame * 3,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: BODY,
            fontWeight: 900,
            fontSize: 48,
            color: VINO,
            textAlign: "center",
          }}
        >
          Cargando productos{puntos}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
//  Escena 5: Cierre
// =====================================================================
const Escena5: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = usePop(0, 10);
  const t1 = usePop(14, 9);
  const t2 = usePop(34, 12);
  const t3 = usePop(52, 12);
  const pulse = 1 + Math.sin(frame / 7) * 0.035;
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", padding: 80 }}
    >
      <div style={{ transform: `scale(${logo})` }}>
        <LogoCard width={500} />
      </div>
      <div
        style={{
          marginTop: 60,
          transform: `scale(${t1 * pulse}) rotate(-3deg)`,
        }}
      >
        <Sticker size={126} color={FUCSIA}>
          ¡Espérala
          <br />
          muy pronto!
        </Sticker>
      </div>
      <div
        style={{
          marginTop: 50,
          opacity: t2,
          transform: `translateY(${(1 - t2) * 60}px)`,
        }}
      >
        <Sticker size={60} color={VINO}>
          Síguenos para enterarte
          <br />
          del lanzamiento
        </Sticker>
      </div>
      <div
        style={{
          marginTop: 60,
          opacity: t3,
          transform: `scale(${t3})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
        }}
      >
        <Pastilla bg={WA} size={48}>
          WhatsApp {TIENDA.whatsapp}
        </Pastilla>
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 36,
            color: VINO,
            background: "rgba(255,255,255,.8)",
            padding: "12px 28px",
            borderRadius: 999,
          }}
        >
          {TIENDA.direccion}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
//  Sonido: música de fondo + efectos sincronizados (cuadro, archivo, volumen)
// =====================================================================
const E1 = 0;
const E2 = S1;
const E3 = S1 + S2;
const E4 = S1 + S2 + S3;
const E5 = S1 + S2 + S3 + S4;
const EFECTOS: [number, string, number][] = [
  // Escena 1: logo
  [E1 + 2, "pop", 0.9],
  [E1 + 8, "brillo", 0.55],
  [E1 + 32, "pop", 0.7],
  // Escena 2: muy pronto
  [E2 - 6, "whoosh", 0.5],
  [E2, "pop", 0.9],
  [E2 + 22, "pop", 0.6],
  [E2 + 42, "pop", 0.8],
  [E2 + 44, "brillo", 0.5],
  // Escena 3: teléfono
  [E3 - 4, "whoosh", 0.7],
  [E3 + 12, "pop", 0.5],
  [E3 + 56, "pop", 0.5],
  [E3 + 108, "clic", 0.8],
  [E3 + 112, "ding", 0.55],
  [E3 + 100, "pop", 0.5],
  [E3 + 144, "pop", 0.5],
  // Escena 4: la app ya está lista
  [E4 - 6, "whoosh", 0.5],
  [E4 + 6, "exito", 0.75],
  [E4 + 30, "pop", 0.55],
  [E4 + 40, "subida", 0.3],
  // Escena 5: cierre
  [E5 - 6, "whoosh", 0.5],
  [E5, "pop", 0.8],
  [E5 + 12, "final", 0.75],
  [E5 + 52, "pop", 0.55],
];

const Sonido: React.FC<{ musica: boolean; voz: boolean }> = ({ musica, voz }) => {
  const bajo = (f: number) => voz && hablando("AnuncioChispita", f);
  const { fps } = useVideoConfig();
  return (
    <>
      {musica && (
        <Audio
          src={staticFile("sonidos/musica.wav")}
          volume={(f) =>
            (bajo(f) ? 0.4 : 1) *
            interpolate(f, [0, 10, TOTAL - 45, TOTAL], [0, 0.42, 0.42, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}
      {EFECTOS.map(([desde, archivo, vol], i) => (
        <Sequence
          key={i}
          from={Math.max(0, desde)}
          durationInFrames={3 * fps}
          layout="none"
        >
          <Audio
            src={staticFile(`sonidos/${archivo}.wav`)}
            volume={bajo(desde) ? vol * 0.7 : vol}
          />
        </Sequence>
      ))}
    </>
  );
};

// =====================================================================
export const Anuncio: React.FC<{ musica?: boolean; voz?: boolean }> = ({
  musica = true,
  voz = false,
}) => {
  return (
    <AbsoluteFill>
      <Sonido musica={musica} voz={voz} />
      {voz && <Locucion ad="AnuncioChispita" />}
      <Fondo />
      <Sequence durationInFrames={S1}>
        <Escena1 />
      </Sequence>
      <Sequence from={S1} durationInFrames={S2}>
        <Escena2 />
      </Sequence>
      <Sequence from={S1 + S2} durationInFrames={S3}>
        <Escena3 />
      </Sequence>
      <Sequence from={S1 + S2 + S3} durationInFrames={S4}>
        <Escena4 />
      </Sequence>
      <Sequence from={S1 + S2 + S3 + S4} durationInFrames={S5}>
        <Escena5 />
      </Sequence>
    </AbsoluteFill>
  );
};
