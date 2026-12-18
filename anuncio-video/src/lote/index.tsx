import React from "react";
import { Composition } from "remotion";
import { duracion, Guion, Motor, Plantilla } from "./motor";
import { GUIONES } from "./guiones";
import TIEMPOS_VOZ from "./voz-tiempos.json";
import { Comic, Neon, Ritmo, Stickers } from "./plantillas1";
import { Chat, Cuaderno, Joyeria, Pizarron } from "./plantillas2";
import { Mapa, Noticiero, Pixel, Top } from "./plantillas3";

export const PLANTILLAS: Record<string, Plantilla> = {
  stickers: Stickers,
  neon: Neon,
  comic: Comic,
  ritmo: Ritmo,
  chat: Chat,
  pizarron: Pizarron,
  cuaderno: Cuaderno,
  joyeria: Joyeria,
  top: Top,
  mapa: Mapa,
  pixel: Pixel,
  noticiero: Noticiero,
};

type PropsAnuncio = { id: string; voz?: boolean };

/** Guion listo para el motor; con voz usa los tiempos medidos de la locución. */
const preparar = ({ id, voz }: PropsAnuncio): Guion => {
  const g = GUIONES.find((x) => x.id === id) as Guion;
  const t = (TIEMPOS_VOZ as Record<string, Guion["t"]>)[id];
  return voz && t ? { ...g, t, voz: true } : g;
};

const Anuncio: React.FC<PropsAnuncio> = (props) => {
  const g = preparar(props);
  return <Motor g={g} plantilla={PLANTILLAS[g.plantilla]} />;
};

export const LoteComposiciones: React.FC = () => (
  <>
    {GUIONES.map((g) => (
      <Composition
        key={g.id}
        id={g.id}
        component={Anuncio}
        durationInFrames={duracion(g)}
        calculateMetadata={({ props }) => ({
          durationInFrames: duracion(preparar(props)),
        })}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ id: g.id, voz: false } as PropsAnuncio}
      />
    ))}
  </>
);
