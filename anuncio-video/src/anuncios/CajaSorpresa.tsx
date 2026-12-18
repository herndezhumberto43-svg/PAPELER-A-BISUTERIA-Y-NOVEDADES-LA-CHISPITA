import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import {
  AMARILLO,
  BODY,
  clamp,
  Efecto,
  FUCSIA,
  FUCSIA_2,
  IconoProducto,
  LogoCard,
  Pastilla,
  Pista,
  Locucion,
  hablando,
  Props,
  Sticker,
  Telefono,
  TURQUESA,
  useResorte,
  VINO,
  WA,
} from "../comun";

export const DURACION_CAJA = 480; // 16 s
const ABRE = 120;

const Rayos: React.FC = () => {
  const frame = useCurrentFrame();
  const rayos = 18;
  return (
    <AbsoluteFill style={{ background: "#FFD54A", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 1600,
          top: 900 - 1600,
          width: 3200,
          height: 3200,
          transform: `rotate(${frame * 0.4}deg)`,
          background: `repeating-conic-gradient(from 0deg, #FFC21F 0deg ${180 / rayos}deg, #FFE27A ${180 / rayos}deg ${360 / rayos}deg)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(700px 700px at 50% 47%, rgba(255,255,255,.55), transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Caja: React.FC = () => {
  const frame = useCurrentFrame();
  // sacudidas cada vez más fuertes
  const fuerza = interpolate(
    frame,
    [0, 40, 75, 100, ABRE],
    [0.2, 1, 1.6, 2.4, 3],
    clamp,
  );
  const sacudiendo =
    [40, 75, 100].some((s) => frame >= s && frame < s + 16) || frame > 104;
  const rot = sacudiendo
    ? Math.sin(frame * 2.2) * 6 * fuerza
    : Math.sin(frame / 8) * 2;
  const salto = sacudiendo ? Math.abs(Math.sin(frame * 1.1)) * -14 * fuerza : 0;
  // tapa sale volando
  const vuela = interpolate(frame, [ABRE, ABRE + 22], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const sale = interpolate(frame, [ABRE + 30, ABRE + 55], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const entra = useResorte(0, 11, 120);
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 300,
        top: 760,
        width: 600,
        height: 600,
        transform: `translateY(${(1 - entra) * 900 + sale * 1300}px) rotate(${frame < ABRE ? rot : 0}deg) translateY(${salto}px)`,
      }}
    >
      <svg
        width={600}
        height={600}
        viewBox="0 0 600 600"
        style={{ position: "absolute", overflow: "visible" }}
      >
        {/* cuerpo */}
        <rect
          x={70}
          y={230}
          width={460}
          height={340}
          rx={28}
          fill={FUCSIA_2}
          stroke="#fff"
          strokeWidth={14}
        />
        <rect x={262} y={230} width={76} height={340} fill={AMARILLO} />
        <rect x={70} y={230} width={460} height={40} fill="rgba(0,0,0,.08)" />
        {/* lunares */}
        {[
          [140, 330],
          [440, 360],
          [170, 480],
          [420, 500],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={22} fill="#fff" opacity={0.55} />
        ))}
        {/* tapa */}
        <g
          transform={`translate(${vuela * 320} ${vuela * -900}) rotate(${vuela * 70} 300 200)`}
        >
          <rect
            x={40}
            y={150}
            width={520}
            height={110}
            rx={26}
            fill={FUCSIA}
            stroke="#fff"
            strokeWidth={14}
          />
          <rect x={262} y={150} width={76} height={110} fill={AMARILLO} />
          <ellipse
            cx={240}
            cy={120}
            rx={70}
            ry={42}
            fill="none"
            stroke={AMARILLO}
            strokeWidth={26}
          />
          <ellipse
            cx={360}
            cy={120}
            rx={70}
            ry={42}
            fill="none"
            stroke={AMARILLO}
            strokeWidth={26}
          />
          <circle cx={300} cy={140} r={28} fill={AMARILLO} />
        </g>
      </svg>
    </div>
  );
};

const Interrogaciones: React.FC = () => {
  const frame = useCurrentFrame();
  const pos = [
    [150, 820, -18],
    [860, 780, 16],
    [110, 1260, 12],
    [900, 1240, -12],
  ];
  const fuera = interpolate(frame, [ABRE - 4, ABRE], [1, 0], clamp);
  return (
    <>
      {pos.map(([x, y, r], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - 50,
            top: y + Math.sin((frame + i * 20) / 7) * 16,
            transform: `rotate(${r}deg) scale(${interpolate(frame, [i * 8, i * 8 + 10], [0, 1], clamp) * fuera})`,
          }}
        >
          <Sticker size={150} color={[FUCSIA, VINO, TURQUESA, FUCSIA][i]}>
            ?
          </Sticker>
        </div>
      ))}
    </>
  );
};

const Confeti: React.FC = () => {
  const frame = useCurrentFrame();
  const colores = [FUCSIA, TURQUESA, "#fff", VINO, FUCSIA_2, "#7C5CFF"];
  return (
    <AbsoluteFill>
      {Array.from({ length: 70 }).map((_, i) => {
        const ang = -Math.PI / 2 + (((i * 37) % 100) / 100) * 2.4 - 1.2;
        const v = 30 + ((i * 53) % 40);
        const x = 540 + Math.cos(ang) * v * frame;
        const y = 980 + Math.sin(ang) * v * frame + 1.6 * frame * frame;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 22,
              height: i % 3 ? 34 : 22,
              borderRadius: i % 3 ? 4 : 11,
              background: colores[i % colores.length],
              transform: `rotate(${frame * (8 + (i % 7))}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Productos: React.FC = () => {
  const frame = useCurrentFrame();
  const destinos = [
    [120, 560],
    [860, 520],
    [80, 1030],
    [900, 1000],
    [150, 1520],
    [860, 1500],
  ];
  return (
    <>
      {destinos.map(([dx, dy], i) => {
        const p = interpolate(frame - i * 2, [0, 22], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(1.3)),
        });
        const x = 540 + (dx - 540) * p;
        const y = 1000 + (dy - 1000) * p - Math.sin(p * Math.PI) * 300;
        const flota = Math.sin((frame + i * 13) / 10) * 14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 80,
              top: y - 80 + flota,
              width: 160,
              height: 160,
              borderRadius: 40,
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 14px 30px rgba(90,15,46,.25)",
              transform: `rotate(${(i % 2 ? 1 : -1) * (8 + Math.sin(frame / 12) * 4)}deg) scale(${p})`,
            }}
          >
            <IconoProducto tipo={i} />
          </div>
        );
      })}
    </>
  );
};

const TelefonoSale: React.FC = () => {
  const frame = useCurrentFrame();
  const sube = useResorte(10, 12, 90);
  const encoge = interpolate(frame, [240, 262], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const chips = ["Papelería", "Bisutería", "Novedades"];
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 540 - 320,
          top: 560,
          transform: `translateY(${(1 - sube) * 1400}px) scale(${0.78 * encoge}) rotate(${Math.sin(frame / 14) * 2}deg)`,
          transformOrigin: "top center",
        }}
      >
        <Telefono />
      </div>
      {chips.map((c, i) => {
        const s = interpolate(frame, [120 + i * 12, 132 + i * 12], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(2)),
        });
        const pos = [
          [70, 820, -8],
          [640, 1060, 7],
          [90, 1330, -5],
        ][i];
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: pos[0],
              top: pos[1],
              transform: `scale(${s * encoge}) rotate(${pos[2]}deg)`,
            }}
          >
            <Pastilla size={50} bg={[FUCSIA, VINO, TURQUESA][i]}>
              {c}
            </Pastilla>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{
  desde: number;
  hasta: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
}> = ({ desde, hasta, children, size = 96, color = FUCSIA }) => {
  const frame = useCurrentFrame();
  const a = useResorte(desde, 10, 160);
  const fuera = interpolate(frame, [hasta - 8, hasta], [1, 0], clamp);
  if (frame < desde || frame >= hasta) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 130,
        left: 60,
        right: 60,
        transform: `scale(${a * fuera})`,
      }}
    >
      <Sticker size={size} color={color}>
        {children}
      </Sticker>
    </div>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 9, 150);
  const b = useResorte(18, 12);
  const c = useResorte(34, 12);
  const pulso = 1 + Math.sin(frame / 6) * 0.035;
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
          transform: `scale(${a * pulso}) rotate(-4deg)`,
        }}
      >
        <Sticker size={170} color={FUCSIA}>
          ¡MUY
          <br />
          PRONTO!
        </Sticker>
      </div>
      <div
        style={{
          marginTop: 40,
          opacity: b,
          transform: `translateY(${(1 - b) * 50}px)`,
        }}
      >
        <Sticker size={58} color={VINO}>
          Estamos llenando la tienda
          <br />
          de productos
        </Sticker>
      </div>
      <div style={{ marginTop: 50, transform: `scale(${c})` }}>
        <Pastilla bg={WA} size={52}>
          ¡Síguenos!
        </Pastilla>
      </div>
      <div
        style={{
          marginTop: 24,
          opacity: c,
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: 38,
          color: VINO,
        }}
      >
        para enterarte del lanzamiento
      </div>
    </AbsoluteFill>
  );
};

const EFECTOS: Efecto[] = [
  [0, "pop", 0.8],
  [2, "boing", 0.5],
  [40, "sacudida", 0.8],
  [56, "pop", 0.5],
  [75, "sacudida", 0.9],
  [100, "sacudida", 1],
  [104, "sacudida", 0.8],
  [ABRE - 2, "pop", 1],
  [ABRE, "confeti", 0.9],
  [ABRE, "boom", 0.35],
  [ABRE + 4, "whoosh", 0.6],
  [ABRE + 20, "brillo", 0.5],
  [ABRE + 40, "whoosh", 0.6],
  [ABRE + 60, "pop", 0.6],
  [ABRE + 120, "pop", 0.5],
  [ABRE + 132, "pop", 0.5],
  [ABRE + 144, "pop", 0.5],
  [ABRE + 160, "ding", 0.4],
  [ABRE + 236, "swoosh", 0.6],
  [ABRE + 262, "pop", 0.8],
  [ABRE + 264, "final", 0.6],
  [ABRE + 296, "pop", 0.6],
];

export const CajaSorpresa: React.FC<Props> = ({ musica = true, voz = false }) => {
  return (
    <AbsoluteFill>
      {voz && <Locucion ad="CajaSorpresa" />}
      <Pista
        musica={musica}
        atenuar={(f) => (voz && hablando("CajaSorpresa", f) ? 0.4 : 1)}
        bajarEfectos
        archivo="musica_caja"
        total={DURACION_CAJA}
        efectos={EFECTOS}
        volumen={0.5}
      />
      <Rayos />
      <Sequence durationInFrames={ABRE}>
        <Interrogaciones />
      </Sequence>
      <Sequence durationInFrames={ABRE + 60}>
        <Caja />
      </Sequence>
      <Sequence from={ABRE} durationInFrames={70}>
        <Confeti />
      </Sequence>
      <Sequence from={ABRE} durationInFrames={262}>
        <Productos />
      </Sequence>
      <Sequence from={ABRE} durationInFrames={262}>
        <TelefonoSale />
      </Sequence>
      <Titulo desde={0} hasta={ABRE}>
        ¿Qué crees que
        <br />
        hay en esta caja?
      </Titulo>
      <Sequence from={0} durationInFrames={ABRE}>
        <Pista2 />
      </Sequence>
      <Titulo desde={ABRE + 6} hasta={ABRE + 120} size={100}>
        ¡Nuestra tienda
        <br />
        en línea!
      </Titulo>
      <Titulo desde={ABRE + 120} hasta={ABRE + 262} size={84} color={VINO}>
        Todo La Chispita
        <br />
        en tu celular
      </Titulo>
      <Sequence from={ABRE + 262}>
        <Cierre />
      </Sequence>
    </AbsoluteFill>
  );
};

// pista de texto: "lo vas a usar desde tu celular"
const Pista2: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(52, 12);
  const fuera = interpolate(frame, [ABRE - 6, ABRE], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 170,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${a * fuera}) rotate(-2deg)`,
      }}
    >
      <Pastilla bg={VINO} size={46}>
        Pista: lo vas a usar desde tu celular
      </Pastilla>
    </div>
  );
};
