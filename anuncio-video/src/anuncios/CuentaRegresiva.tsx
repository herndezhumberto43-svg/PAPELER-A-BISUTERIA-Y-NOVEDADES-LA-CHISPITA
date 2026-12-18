import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import {
  BLOQUE,
  BODY,
  clamp,
  Efecto,
  FUCSIA_2,
  LogoCard,
  Pista,
  Locucion,
  hablando,
  Props,
  TIENDA,
  TURQUESA,
  useResorte,
  WA,
} from "../comun";

export const DURACION_CUENTA = 540; // 18 s

const NEON = "#FF2D95";
const glow = (c = NEON, k = 1) =>
  `0 0 ${8 * k}px #fff, 0 0 ${18 * k}px ${c}, 0 0 ${40 * k}px ${c}, 0 0 ${80 * k}px ${c}`;

// parpadeo de letrero de neón (determinista)
const parpadeo = (frame: number, desde: number) => {
  const f = frame - desde;
  if (f < 0) return 0;
  const patron = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  return f < patron.length ? patron[f] : 1;
};

const Rejilla: React.FC = () => {
  const frame = useCurrentFrame();
  const mov = (frame * 4) % 120;
  return (
    <AbsoluteFill style={{ background: "#07030A", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 700px at 50% 38%, rgba(255,45,149,.28), transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -600,
          right: -600,
          top: 1180,
          height: 1400,
          transform: "perspective(500px) rotateX(62deg)",
          transformOrigin: "top center",
          backgroundImage: `linear-gradient(${NEON} 3px, transparent 3px), linear-gradient(90deg, ${NEON} 3px, transparent 3px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `0 ${mov}px`,
          opacity: 0.55,
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0) 80%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 1176,
          left: 0,
          right: 0,
          height: 6,
          background: NEON,
          boxShadow: glow(NEON, 1.2),
        }}
      />
    </AbsoluteFill>
  );
};

const TextoNeon: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  encendido?: number;
  style?: React.CSSProperties;
}> = ({ children, size, color = NEON, encendido = 1, style }) => (
  <div
    style={{
      fontFamily: BLOQUE,
      fontSize: size,
      lineHeight: 1.05,
      color: "#fff",
      textAlign: "center",
      textShadow: encendido ? glow(color) : "none",
      opacity: encendido ? 1 : 0.18,
      ...style,
    }}
  >
    {children}
  </div>
);

const Glitch: React.FC<{
  children: React.ReactNode;
  frame: number;
  fuerza?: number;
}> = ({ children, frame, fuerza = 1 }) => {
  const activo = frame % 23 < 3 || frame % 37 < 2;
  const dx = activo ? (((frame * 7) % 11) - 5) * 4 * fuerza : 0;
  return (
    <div style={{ position: "relative" }}>
      {activo && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateX(${dx}px)`,
              opacity: 0.7,
              filter: "hue-rotate(140deg)",
            }}
          >
            {children}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateX(${-dx}px)`,
              opacity: 0.7,
              filter: "hue-rotate(-60deg)",
            }}
          >
            {children}
          </div>
        </>
      )}
      <div style={{ transform: `translateX(${dx / 3}px)` }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 90], [1.15, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const sub = useResorte(58, 12);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", padding: 90 }}
    >
      <div style={{ transform: `scale(${z})` }}>
        <Glitch frame={frame} fuerza={1.4}>
          <TextoNeon size={128} encendido={parpadeo(frame, 2)}>
            ALGO
            <br />
            ESTÁ POR
            <br />
            PASAR…
          </TextoNeon>
        </Glitch>
      </div>
      <div style={{ marginTop: 70, opacity: sub, transform: `scale(${sub})` }}>
        <TextoNeon size={64} color={TURQUESA}>
          en La Chispita
        </TextoNeon>
      </div>
    </AbsoluteFill>
  );
};

const Numero: React.FC<{ n: number }> = ({ n }) => {
  const frame = useCurrentFrame();
  const esc = interpolate(frame, [0, 6, 30], [2.2, 1, 0.85], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const anillo = interpolate(frame, [0, 30], [0, 1], clamp);
  const sacude = frame < 6 ? (frame % 2 ? 14 : -14) : 0;
  const R = 330;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        transform: `translateX(${sacude}px)`,
      }}
    >
      <svg
        width={800}
        height={800}
        viewBox="0 0 800 800"
        style={{ position: "absolute", top: 460 }}
      >
        <circle
          cx={400}
          cy={400}
          r={R}
          fill="none"
          stroke="rgba(255,45,149,.18)"
          strokeWidth={22}
        />
        <circle
          cx={400}
          cy={400}
          r={R}
          fill="none"
          stroke={NEON}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * anillo}
          transform="rotate(-90 400 400)"
          style={{ filter: `drop-shadow(0 0 18px ${NEON})` }}
        />
      </svg>
      <div
        style={{ position: "absolute", top: 560, transform: `scale(${esc})` }}
      >
        <TextoNeon size={460}>{n}</TextoNeon>
      </div>
    </AbsoluteFill>
  );
};

const Chispas: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 36 }).map((_, i) => {
        const ang = (i / 36) * Math.PI * 2 + (i % 3) * 0.1;
        const vel = 18 + (i % 5) * 7;
        const d = frame * vel * Math.max(0, 1 - frame / 60);
        const x = 540 + Math.cos(ang) * d;
        const y = 760 + Math.sin(ang) * d;
        const c = [NEON, TURQUESA, "#FFD84D", "#fff"][i % 4];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 16,
              height: 16,
              borderRadius: 9,
              background: c,
              boxShadow: `0 0 20px ${c}`,
              opacity: interpolate(frame, [0, 45], [1, 0], clamp),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Revelacion: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 10], [1, 0], clamp);
  const logo = useResorte(0, 9, 160);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Chispas />
      <div
        style={{
          position: "absolute",
          top: 380,
          transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)`,
        }}
      >
        <div style={{ borderRadius: 90, boxShadow: glow(NEON, 1.4) }}>
          <LogoCard width={640} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1010 }}>
        <TextoNeon size={112} encendido={parpadeo(frame, 14)}>
          TIENDA
          <br />
          EN LÍNEA
        </TextoNeon>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Tarjeta: React.FC<{ lineas: string[]; color: string; tam?: number }> = ({
  lineas,
  color,
  tam = 120,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", padding: 80 }}
    >
      {lineas.map((l, i) => {
        const d = i * 8;
        const x = interpolate(frame - d, [0, 8], [i % 2 ? 1100 : -1100, 0], {
          ...clamp,
          easing: Easing.out(Easing.back(1.4)),
        });
        return (
          <div
            key={l}
            style={{
              transform: `translateX(${x}px) skewX(-8deg)`,
              margin: "10px 0",
            }}
          >
            <Glitch frame={frame + i * 5}>
              <TextoNeon size={tam} color={i % 2 ? TURQUESA : color}>
                {l}
              </TextoNeon>
            </Glitch>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(26, 12);
  const b = useResorte(46, 12);
  const pulso = 1 + Math.sin(frame / 5) * 0.03;
  return (
    <AbsoluteFill style={{ alignItems: "center", padding: 80 }}>
      <div
        style={{ position: "absolute", top: 260, transform: `scale(${pulso})` }}
      >
        <TextoNeon size={150} encendido={parpadeo(frame, 2)}>
          MUY
          <br />
          PRONTO
        </TextoNeon>
      </div>
      <div
        style={{
          position: "absolute",
          top: 720,
          width: 920,
          opacity: a,
          transform: `translateY(${(1 - a) * 60}px)`,
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: 54,
          color: "#fff",
          textAlign: "center",
          lineHeight: 1.25,
        }}
      >
        La app ya está lista.
        <br />
        <span style={{ color: FUCSIA_2 }}>Estamos subiendo los productos.</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1440,
          opacity: b,
          transform: `scale(${b})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
        }}
      >
        <TextoNeon size={56} color={TURQUESA}>
          SÍGUENOS
        </TextoNeon>
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 900,
            fontSize: 44,
            color: "#06210F",
            background: WA,
            borderRadius: 999,
            padding: "16px 44px",
            boxShadow: `0 0 30px ${WA}`,
          }}
        >
          WhatsApp {TIENDA.whatsapp}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sonido
const EFECTOS: Efecto[] = [
  [0, "glitch", 0.5],
  [2, "boom", 0.35],
  [30, "glitch", 0.35],
  [58, "swoosh", 0.6],
  [90, "golpe", 0.9],
  [90, "tic", 0.6],
  [120, "golpe", 0.9],
  [120, "tic", 0.6],
  [120, "riser", 0.55],
  [150, "golpe", 0.9],
  [150, "tic", 0.6],
  [180, "boom", 0.9],
  [182, "brillo", 0.5],
  [194, "glitch", 0.4],
  [255, "swoosh", 0.6],
  [263, "swoosh", 0.5],
  [271, "swoosh", 0.5],
  [300, "swoosh", 0.6],
  [308, "swoosh", 0.5],
  [345, "swoosh", 0.6],
  [353, "swoosh", 0.5],
  [390, "glitch", 0.5],
  [392, "golpe", 0.7],
  [416, "pop", 0.6],
  [436, "pop", 0.6],
  [440, "ding", 0.4],
];

export const CuentaRegresiva: React.FC<Props> = ({ musica = true, voz = false }) => (
  <AbsoluteFill>
    {voz && <Locucion ad="CuentaRegresiva" />}
    <Pista
      musica={musica}
      atenuar={(f) => (voz && hablando("CuentaRegresiva", f) ? 0.4 : 1)}
      bajarEfectos
      archivo="musica_cuenta"
      total={DURACION_CUENTA}
      efectos={EFECTOS}
      volumen={0.5}
    />
    <Rejilla />
    <Sequence durationInFrames={90}>
      <Gancho />
    </Sequence>
    {[3, 2, 1].map((n, i) => (
      <Sequence key={n} from={90 + i * 30} durationInFrames={30}>
        <Numero n={n} />
      </Sequence>
    ))}
    <Sequence from={180} durationInFrames={75}>
      <Revelacion />
    </Sequence>
    <Sequence from={255} durationInFrames={45}>
      <Tarjeta lineas={["PAPELERÍA", "BISUTERÍA", "NOVEDADES"]} color={NEON} />
    </Sequence>
    <Sequence from={300} durationInFrames={45}>
      <Tarjeta lineas={["PIDE DESDE", "TU CELULAR"]} color={NEON} tam={110} />
    </Sequence>
    <Sequence from={345} durationInFrames={45}>
      <Tarjeta
        lineas={["RECOGE EN TIENDA", "O A DOMICILIO"]}
        color={NEON}
        tam={84}
      />
    </Sequence>
    <Sequence from={390}>
      <Cierre />
    </Sequence>
  </AbsoluteFill>
);
