import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import DUR_VOZ from "./voz-anuncios-dur.json";

// ---------------------------------------------------------------------
//  Locución (voz es_MX generada con scripts/voz_anuncios.py)
// ---------------------------------------------------------------------

type AnuncioConVoz = keyof typeof DUR_VOZ;

/** true si en el cuadro `f` está hablando la voz del anuncio. */
export const hablando = (ad: AnuncioConVoz, f: number) =>
  (DUR_VOZ[ad] as number[][]).some(([d, l]) => f >= d - 3 && f <= d + l + 3);

/** Frases grabadas del anuncio, cada una en su cuadro. */
export const Locucion: React.FC<{ ad: AnuncioConVoz }> = ({ ad }) => (
  <>
    {(DUR_VOZ[ad] as number[][]).map(([desde, largo], i) => (
      <Sequence key={i} from={desde} durationInFrames={largo + 15} layout="none">
        <Audio src={staticFile(`sonidos/voz-anuncios/${ad}/${i}.mp3`)} volume={1} />
      </Sequence>
    ))}
  </>
);
