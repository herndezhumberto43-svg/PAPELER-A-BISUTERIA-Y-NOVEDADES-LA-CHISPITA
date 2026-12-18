import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { CuentaRegresiva, DURACION_CUENTA } from "./anuncios/CuentaRegresiva";
import { ChatPov, DURACION_CHAT } from "./anuncios/ChatPov";
import { CajaSorpresa, DURACION_CAJA } from "./anuncios/CajaSorpresa";
import { Caloron, DURACION_CALOR } from "./anuncios/Caloron";
import { AlRitmo, DURACION_RITMO } from "./anuncios/AlRitmo";
import { LoteComposiciones } from "./lote";
import { Recorrido, DURACION_RECORRIDO } from "./anuncios/Recorrido";

const comun = {
  fps: 30,
  width: 1080,
  height: 1920,
  defaultProps: { musica: true },
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="CuentaRegresiva"
        component={CuentaRegresiva}
        durationInFrames={DURACION_CUENTA}
        {...comun}
      />
      <Composition
        id="ChatPov"
        component={ChatPov}
        durationInFrames={DURACION_CHAT}
        {...comun}
      />
      <Composition
        id="CajaSorpresa"
        component={CajaSorpresa}
        durationInFrames={DURACION_CAJA}
        {...comun}
      />
      <Composition
        id="Caloron"
        component={Caloron}
        durationInFrames={DURACION_CALOR}
        {...comun}
      />
      <Composition
        id="AlRitmo"
        component={AlRitmo}
        durationInFrames={DURACION_RITMO}
        {...comun}
      />
      <Composition
        id="Recorrido"
        component={Recorrido}
        durationInFrames={DURACION_RECORRIDO}
        {...comun}
      />
      <LoteComposiciones />
    </>
  );
};
