import React from "react";
import { Composition } from "remotion";
import { duracion, Guion, Motor, Plantilla } from "./motor";
import { GUIONES } from "./guiones";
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

const Anuncio: React.FC<{ id: string }> = ({ id }) => {
  const g = GUIONES.find((x) => x.id === id) as Guion;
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
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ id: g.id }}
      />
    ))}
  </>
);
