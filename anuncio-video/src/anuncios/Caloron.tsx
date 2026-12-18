import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import {
  BODY,
  clamp,
  COMIC,
  Efecto,
  FUCSIA,
  LogoCard,
  Pista,
  Locucion,
  hablando,
  Props,
  Telefono,
  TIENDA,
  TURQUESA,
  useResorte,
  WA,
} from "../comun";

export const DURACION_CALOR = 540; // 18 s
const ALTO = 150;
const NUEVO = 165;

const NEGRO = "#151018";
const ROJO = "#FF3B30";
const AMAR = "#FFD400";

const Puntitos: React.FC<{ color: string; fondo: string }> = ({
  color,
  fondo,
}) => (
  <AbsoluteFill
    style={{
      background: fondo,
      backgroundImage: `radial-gradient(${color} 22%, transparent 24%)`,
      backgroundSize: "34px 34px",
    }}
  />
);

const TextoComic: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size, color = "#fff", style }) => (
  <div
    style={{
      fontFamily: COMIC,
      fontSize: size,
      lineHeight: 0.98,
      letterSpacing: 2,
      color,
      textAlign: "center",
      WebkitTextStroke: `${Math.round(size / 11)}px ${NEGRO}`,
      paintOrder: "stroke fill",
      textShadow: `${size / 14}px ${size / 14}px 0 ${NEGRO}`,
      ...style,
    }}
  >
    {children}
  </div>
);

const Estallido: React.FC<{
  size: number;
  color: string;
  children: React.ReactNode;
  puntas?: number;
}> = ({ size, color, children, puntas = 14 }) => {
  const pts = Array.from({ length: puntas * 2 })
    .map((_, i) => {
      const r = i % 2 ? 0.66 : 1;
      const a = (i / (puntas * 2)) * Math.PI * 2;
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

const Sol: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={520}
      height={520}
      viewBox="0 0 200 200"
      style={{ overflow: "visible" }}
    >
      <g transform={`rotate(${frame * 1.5} 100 100)`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <polygon
            key={i}
            points="92,18 108,18 100,-12"
            fill={ROJO}
            stroke={NEGRO}
            strokeWidth={3}
            transform={`rotate(${i * 30} 100 100)`}
          />
        ))}
      </g>
      <circle
        cx={100}
        cy={100}
        r={66}
        fill={AMAR}
        stroke={NEGRO}
        strokeWidth={5}
      />
      {/* cara acalorada */}
      <path
        d="M70 88 q8 -8 16 0"
        stroke={NEGRO}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M114 88 q8 -8 16 0"
        stroke={NEGRO}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx={100} cy={124} rx={18} ry={14} fill={NEGRO} />
      <ellipse cx={100} cy={130} rx={10} ry={6} fill={ROJO} />
      <ellipse cx={68} cy={110} rx={10} ry={6} fill="#FF8A65" opacity={0.8} />
      <ellipse cx={132} cy={110} rx={10} ry={6} fill="#FF8A65" opacity={0.8} />
      {/* gota de sudor */}
      <path
        d={`M150 ${70 + ((frame * 2) % 40)} q8 14 0 20 q-8 -6 0 -20z`}
        fill="#4FC3F7"
        stroke={NEGRO}
        strokeWidth={3}
      />
    </svg>
  );
};

const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 8, 180);
  const b = useResorte(10, 10, 160);
  const ondas = Math.sin(frame / 3) * 4;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Puntitos color="#FFB300" fondo="#FFCC33" />
      <div
        style={{
          position: "absolute",
          top: 160,
          transform: `scale(${a}) rotate(${ondas / 2}deg)`,
        }}
      >
        <Sol />
      </div>
      <div
        style={{
          position: "absolute",
          top: 780,
          left: 70,
          right: 70,
          transform: `scale(${b}) skewY(${ondas / 4}deg)`,
        }}
      >
        <TextoComic size={104}>
          ¿TODAVÍA SALES CON
          <br />
          <span style={{ color: ROJO, fontSize: 156 }}>ESTE CALORÓN</span>
          <br />A BUSCAR TUS ÚTILES?
        </TextoComic>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 170,
          transform: `scale(${useResorte(28, 9)}) rotate(-6deg)`,
        }}
      >
        <Estallido size={330} color="#fff">
          <TextoComic size={74} color={ROJO}>
            40°C
          </TextoComic>
        </Estallido>
      </div>
    </AbsoluteFill>
  );
};

const VINETAS = [
  { f: 0, t: "SALES CON EL SOL A TODO", e: "🌞", c: "#FFE082" },
  { f: 28, t: "VAS DE TIENDA EN TIENDA", e: "🚶‍♀️", c: "#B3E5FC" },
  { f: 56, t: "¡Y LLEGAS SUDANDO LA GOTA GORDA!", e: "🥵", c: "#FFCCBC" },
];

const Antes: React.FC = () => {
  const frame = useCurrentFrame();
  const gris = frame >= ALTO - 60 ? 1 : 0; // (relativo: ALTO - 60 = 90)
  return (
    <AbsoluteFill
      style={{ filter: gris ? "grayscale(1) brightness(.7)" : "none" }}
    >
      <Puntitos color="#E0E0E0" fondo="#fff" />
      <div style={{ position: "absolute", top: 90, left: 60 }}>
        <div
          style={{
            background: NEGRO,
            color: AMAR,
            fontFamily: COMIC,
            fontSize: 70,
            padding: "6px 30px",
            transform: "rotate(-3deg)",
          }}
        >
          ANTES…
        </div>
      </div>
      {VINETAS.map((v, i) => {
        const p = interpolate(frame - v.f, [0, 10], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(1.6)),
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 70,
              right: 70,
              top: 240 + i * 540,
              height: 500,
              background: v.c,
              border: `10px solid ${NEGRO}`,
              boxShadow: `14px 14px 0 ${NEGRO}`,
              transform: `rotate(${[-2, 2, -1.5][i]}deg) scale(${p})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 40px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                fontSize: 230,
                transform: `rotate(${Math.sin((frame + i * 9) / 5) * 6}deg)`,
              }}
            >
              {v.e}
            </div>
            <div
              style={{
                background: "#fff",
                border: `7px solid ${NEGRO}`,
                padding: "20px 26px",
                width: 520,
                transform: "rotate(2deg)",
              }}
            >
              <TextoComic
                size={74}
                color={NEGRO}
                style={{ WebkitTextStroke: "0px", textShadow: "none" }}
              >
                {v.t}
              </TextoComic>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Alto: React.FC = () => {
  const s = useResorte(0, 7, 220);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s}) rotate(-8deg)` }}>
        <Estallido size={900} color={ROJO} puntas={16}>
          <TextoComic size={250} color="#fff">
            ¡ALTO!
          </TextoComic>
        </Estallido>
      </div>
    </AbsoluteFill>
  );
};

const GLOBOS = [
  { f: 22, t: "PÍDELO DESDE TU CASA 🛋️", x: 60, y: 300, r: -4 },
  { f: 62, t: "ARMA TU CARRITO 🛒", x: 420, y: 560, r: 4 },
  { f: 100, t: "PIDE POR WHATSAPP 💬", x: 50, y: 1240, r: -3 },
  { f: 136, t: "RECOGE EN TIENDA O TE LO LLEVAMOS 🛵", x: 140, y: 1500, r: 3 },
];

const Ahora: React.FC = () => {
  const frame = useCurrentFrame();
  const tel = useResorte(6, 12, 110);
  const titulo = useResorte(0, 8, 200);
  const salida = interpolate(frame, [158, 165], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Puntitos color="rgba(255,255,255,.35)" fondo={TURQUESA} />
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${titulo * salida}) rotate(-3deg)`,
        }}
      >
        <div
          style={{
            background: FUCSIA,
            border: `8px solid ${NEGRO}`,
            boxShadow: `10px 10px 0 ${NEGRO}`,
            padding: "10px 40px",
          }}
        >
          <TextoComic size={110}>¡MUY PRONTO!</TextoComic>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 540 - 320,
          top: 380,
          transform: `translateY(${(1 - tel) * 1500}px) scale(${0.8 * salida}) rotate(3deg)`,
          transformOrigin: "top center",
        }}
      >
        <Telefono />
      </div>
      {GLOBOS.map((g, i) => {
        const s = interpolate(frame - g.f, [0, 9], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(2)),
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.x,
              top: g.y,
              maxWidth: 620,
              background: "#fff",
              border: `8px solid ${NEGRO}`,
              borderRadius: 40,
              boxShadow: `10px 10px 0 ${NEGRO}`,
              padding: "18px 30px",
              transform: `scale(${s * salida}) rotate(${g.r}deg)`,
            }}
          >
            <TextoComic
              size={62}
              color={NEGRO}
              style={{ WebkitTextStroke: "0px", textShadow: "none" }}
            >
              {g.t}
            </TextoComic>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 9, 160);
  const b = useResorte(16, 8, 200);
  const c = useResorte(36, 12);
  const giro = frame * 0.6;
  return (
    <AbsoluteFill style={{ alignItems: "center", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: AMAR }} />
      <div
        style={{
          position: "absolute",
          left: -1000,
          top: -500,
          width: 3080,
          height: 3080,
          transform: `rotate(${giro}deg)`,
          background: `repeating-conic-gradient(from 0deg at 50% 50%, ${AMAR} 0deg 10deg, #FFE566 10deg 20deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 170,
          transform: `scale(${a}) rotate(-3deg)`,
        }}
      >
        <div
          style={{
            border: `10px solid ${NEGRO}`,
            borderRadius: 80,
            boxShadow: `16px 16px 0 ${NEGRO}`,
          }}
        >
          <LogoCard width={520} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 830, transform: `scale(${b})` }}>
        <TextoComic size={120} color={FUCSIA}>
          TIENDA EN LÍNEA
        </TextoComic>
        <TextoComic
          size={190}
          color="#fff"
          style={{
            marginTop: 10,
            transform: `scale(${1 + Math.sin(frame / 5) * 0.04})`,
          }}
        >
          ¡MUY PRONTO!
        </TextoComic>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1370,
          transform: `scale(${c})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
        }}
      >
        <div
          style={{
            background: NEGRO,
            padding: "12px 40px",
            transform: "rotate(2deg)",
          }}
        >
          <TextoComic
            size={64}
            color={AMAR}
            style={{ WebkitTextStroke: "0px", textShadow: "none" }}
          >
            SÍGUENOS PARA EL LANZAMIENTO
          </TextoComic>
        </div>
        <div
          style={{
            background: WA,
            border: `6px solid ${NEGRO}`,
            boxShadow: `8px 8px 0 ${NEGRO}`,
            borderRadius: 999,
            padding: "12px 40px",
            fontFamily: BODY,
            fontWeight: 900,
            fontSize: 44,
            color: NEGRO,
          }}
        >
          WhatsApp {TIENDA.whatsapp}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EFECTOS: Efecto[] = [
  [0, "golpe", 0.8],
  [2, "calor", 0.5],
  [10, "pop", 0.7],
  [28, "pop", 0.8],
  [60, "swoosh", 0.6],
  [62, "golpe", 0.6],
  [88, "swoosh", 0.6],
  [90, "golpe", 0.6],
  [116, "swoosh", 0.6],
  [118, "golpe", 0.6],
  [119, "boing", 0.5],
  [ALTO - 2, "rayon", 0.9],
  [ALTO, "golpe", 1],
  [NUEVO, "boom", 0.4],
  [NUEVO, "pop", 0.8],
  [NUEVO + 6, "whoosh", 0.6],
  ...GLOBOS.map((g) => [NUEVO + g.f, "pop", 0.7] as Efecto),
  [NUEVO + 104, "msj_recibido", 0.5],
  [NUEVO + 158, "whoosh", 0.6],
  [330, "golpe", 0.9],
  [346, "brillo", 0.5],
  [348, "pop", 0.8],
  [366, "cajita", 0.5],
];

export const Caloron: React.FC<Props> = ({ musica = true, voz = false }) => (
  <AbsoluteFill>
    {voz && <Locucion ad="Caloron" />}
    <Pista
      musica={musica}
      atenuar={(f) => (voz && hablando("Caloron", f) ? 0.4 : 1)}
      bajarEfectos
      archivo="musica_funk"
      total={DURACION_CALOR}
      efectos={EFECTOS}
      volumen={0.45}
    />
    <Sequence durationInFrames={60}>
      <Gancho />
    </Sequence>
    <Sequence from={60} durationInFrames={NUEVO - 60}>
      <Antes />
    </Sequence>
    <Sequence from={ALTO} durationInFrames={NUEVO - ALTO}>
      <Alto />
    </Sequence>
    <Sequence from={NUEVO} durationInFrames={330 - NUEVO}>
      <Ahora />
    </Sequence>
    <Sequence from={330}>
      <Cierre />
    </Sequence>
  </AbsoluteFill>
);
