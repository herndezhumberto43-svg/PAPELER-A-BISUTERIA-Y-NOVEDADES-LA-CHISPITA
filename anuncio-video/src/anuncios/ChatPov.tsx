import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BODY,
  clamp,
  Efecto,
  FUCSIA,
  FUCSIA_2,
  LogoCard,
  Pista,
  Locucion,
  hablando,
  Props,
  Sticker,
  TITLE,
  useResorte,
  VINO,
} from "../comun";

export const DURACION_CHAT = 540; // 18 s

type Msj = { f: number; yo: boolean; texto: React.ReactNode };

const MENSAJES: Msj[] = [
  { f: 44, yo: true, texto: "Holaaa 👋 ¿tienen cartulinas?" },
  { f: 84, yo: true, texto: "Y plumones y silicón… es para mañana 😭" },
  { f: 150, yo: false, texto: "¡Hola! 💖 Te tenemos una noticia…" },
  {
    f: 210,
    yo: false,
    texto: (
      <>
        Muy pronto vas a poder pedir todo desde nuestra <b>TIENDA EN LÍNEA</b>{" "}
        🛍️
      </>
    ),
  },
  { f: 255, yo: true, texto: "¿¿En serio?? ¿Desde mi cel? 😍" },
  {
    f: 318,
    yo: false,
    texto:
      "Sí: buscas, armas tu carrito y nos llega tu pedido por WhatsApp. Recoges en tienda o te lo llevamos (desde $150) 🛵",
  },
  { f: 372, yo: true, texto: "¡¿Y cuándo?! 👀" },
  {
    f: 418,
    yo: false,
    texto:
      "La app ya está lista ✅ Estamos subiendo los productos. ¡Síguenos para enterarte! ✨",
  },
];
const ESCRIBIENDO: [number, number][] = [
  [108, 150],
  [172, 210],
  [278, 318],
  [390, 418],
];

const Burbuja: React.FC<{ m: Msj }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - m.f,
    fps,
    config: { damping: 13, stiffness: 180 },
  });
  return (
    <div
      style={{
        alignSelf: m.yo ? "flex-end" : "flex-start",
        maxWidth: 720,
        background: m.yo
          ? `linear-gradient(135deg, ${FUCSIA}, ${FUCSIA_2})`
          : "#fff",
        color: m.yo ? "#fff" : "#2A1020",
        fontFamily: BODY,
        fontWeight: 700,
        fontSize: 44,
        lineHeight: 1.25,
        padding: "22px 30px",
        borderRadius: 38,
        borderBottomRightRadius: m.yo ? 8 : 38,
        borderBottomLeftRadius: m.yo ? 38 : 8,
        boxShadow: "0 8px 22px rgba(90,15,46,.16)",
        transform: `scale(${0.5 + 0.5 * s})`,
        transformOrigin: m.yo ? "bottom right" : "bottom left",
        opacity: s,
      }}
    >
      {m.texto}
    </div>
  );
};

const Puntos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        alignSelf: "flex-start",
        background: "#fff",
        borderRadius: 38,
        borderBottomLeftRadius: 8,
        padding: "26px 34px",
        display: "flex",
        gap: 12,
        boxShadow: "0 8px 22px rgba(90,15,46,.16)",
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
  );
};

const Chat: React.FC = () => {
  const frame = useCurrentFrame();
  const escribiendo = ESCRIBIENDO.some(([a, b]) => frame >= a && frame < b);
  const visibles = MENSAJES.filter((m) => frame >= m.f);
  const entra = useResorte(30, 14, 120);
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 400,
        bottom: 90,
        borderRadius: 60,
        overflow: "hidden",
        background: "#FFE3EF",
        backgroundImage:
          "radial-gradient(rgba(227,22,111,.10) 3px, transparent 3px)",
        backgroundSize: "48px 48px",
        boxShadow: "0 30px 70px rgba(90,15,46,.35)",
        border: "8px solid #fff",
        transform: `translateY(${(1 - entra) * 1600}px)`,
      }}
    >
      {/* encabezado */}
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
        <div style={{ flex: 1 }}>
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
      {/* mensajes */}
      <div
        style={{
          position: "absolute",
          top: 150,
          bottom: 130,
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
          <Burbuja key={i} m={m} />
        ))}
        {escribiendo && <Puntos />}
      </div>
      {/* barra para escribir */}
      <div
        style={{
          position: "absolute",
          bottom: 26,
          left: 26,
          right: 26,
          display: "flex",
          gap: 18,
          alignItems: "center",
        }}
      >
        <div
          style={{
            flex: 1,
            background: "#fff",
            borderRadius: 999,
            padding: "22px 34px",
            fontFamily: BODY,
            fontWeight: 700,
            fontSize: 34,
            color: "#B49AA8",
          }}
        >
          Escribe un mensaje
        </div>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            background: FUCSIA,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width={40} height={40} viewBox="0 0 24 24" fill="#fff">
            <path d="M3 20l18-8L3 4v6l12 2-12 2z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 10, 160);
  // empieza grande al centro y sube a la parte de arriba
  const sube = interpolate(frame, [26, 42], [0, 1], clamp);
  const top = interpolate(sube, [0, 1], [640, 90]);
  const esc = interpolate(sube, [0, 1], [1.04, 0.82]);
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
          fontSize: 62,
          lineHeight: 1.15,
          boxShadow: "0 20px 40px rgba(90,15,46,.35)",
        }}
      >
        <span style={{ color: "#FFC93C" }}>POV:</span> son las 11 de la noche y
        mañana entregas tu maqueta 😱
      </div>
    </div>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useResorte(0, 13, 120);
  const b = useResorte(14, 10);
  const c = useResorte(30, 12);
  const pulso = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill
        style={{ background: "rgba(255,214,232,.96)", opacity: a }}
      />
      <div
        style={{
          transform: `translateY(${(1 - a) * 1500}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <LogoCard width={560} />
        <div style={{ marginTop: 50, transform: `scale(${b * pulso})` }}>
          <Sticker size={110}>
            Tienda en línea
            <br />
            ¡muy pronto!
          </Sticker>
        </div>
        <div style={{ marginTop: 40, opacity: c, transform: `scale(${c})` }}>
          <Sticker size={60} color={VINO}>
            Síguenos para no perderte
            <br />
            el lanzamiento
          </Sticker>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EFECTOS: Efecto[] = [
  [0, "pop", 0.8],
  [28, "swoosh", 0.5],
  ...MENSAJES.filter((m) => m.yo).map(
    (m) => [m.f - 22, "tecleo", 0.3] as Efecto,
  ),
  ...MENSAJES.map(
    (m) => [m.f, m.yo ? "msj_enviado" : "msj_recibido", 0.7] as Efecto,
  ),
  ...ESCRIBIENDO.map(([a]) => [a, "tecleo", 0.25] as Efecto),
  [462, "whoosh", 0.6],
  [476, "pop", 0.7],
  [478, "brillo", 0.5],
  [492, "pop", 0.5],
];

export const ChatPov: React.FC<Props> = ({ musica = true, voz = false }) => (
  <AbsoluteFill>
    {voz && <Locucion ad="ChatPov" />}
    <Pista
      musica={musica}
      atenuar={(f) => (voz && hablando("ChatPov", f) ? 0.4 : 1)}
      bajarEfectos
      archivo="musica_lofi"
      total={DURACION_CHAT}
      efectos={EFECTOS}
      volumen={0.5}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(170deg, #FF9CC9 0%, #FFD3E6 55%, #FFE9B5 100%)",
      }}
    />
    <Chat />
    <Gancho />
    <Sequence from={462}>
      <Final />
    </Sequence>
  </AbsoluteFill>
);
