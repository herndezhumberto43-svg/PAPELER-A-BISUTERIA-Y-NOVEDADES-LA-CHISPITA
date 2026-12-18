import React from "react";
import {
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadBungee } from "@remotion/google-fonts/Bungee";

export {
  TITLE,
  BODY,
  TIENDA,
  FUCSIA,
  FUCSIA_2,
  VINO,
  AMARILLO,
  TURQUESA,
  WA,
  Sparkle,
  Heart,
  Flower,
  Sticker,
  Pastilla,
  LogoCard,
  IconoProducto,
  Telefono,
} from "./Composition";

export const { fontFamily: COMIC } = loadBangers("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});
export const { fontFamily: BLOQUE } = loadBungee("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});

export { Locucion, hablando } from "./voz";

export type Props = { musica?: boolean; voz?: boolean };

/** [cuadro, archivo, volumen] */
export type Efecto = [number, string, number];

/** Música de fondo (opcional) + efectos de sonido sincronizados. */
export const Pista: React.FC<{
  musica: boolean;
  archivo: string;
  total: number;
  volumen?: number;
  efectos: Efecto[];
  /** Repetir la música si el video dura más que la pista. */
  loop?: boolean;
  /** Multiplicador por cuadro (p. ej. bajar la música cuando hay voz). */
  atenuar?: (f: number) => number;
  /** Bajar también los efectos cuando `atenuar` < 1 (p. ej. bajo la voz). */
  bajarEfectos?: boolean;
}> = ({ musica, archivo, total, volumen = 0.45, efectos, loop, atenuar, bajarEfectos }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {musica && (
        <Audio
          src={staticFile(`sonidos/${archivo}.wav`)}
          loop={loop}
          volume={(f) =>
            (atenuar ? atenuar(f) : 1) *
            interpolate(
              f,
              [0, 6, total - 30, total],
              [0, volumen, volumen, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            )
          }
        />
      )}
      {efectos.map(([desde, nombre, vol], i) => (
        <Sequence
          key={i}
          from={Math.max(0, desde)}
          durationInFrames={3 * fps}
          layout="none"
        >
          <Audio
            src={staticFile(`sonidos/${nombre}.wav`)}
            volume={bajarEfectos && atenuar && atenuar(desde) < 1 ? vol * 0.7 : vol}
          />
        </Sequence>
      ))}
    </>
  );
};

/** Resorte que empieza en `delay` cuadros. */
export const useResorte = (delay = 0, damping = 11, stiffness = 140) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

