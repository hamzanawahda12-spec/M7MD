import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { Arnavutkoy, FPS, TOTAL_FRAMES } from "./Arnavutkoy";
import { LuksOfis, TOTAL as LUKS_TOTAL } from "./LuksOfis";
import { Eyup, TOTAL as EYUP_TOTAL } from "./Eyup";
import { Dukkan, TOTAL as DUKKAN_TOTAL } from "./Dukkan";
import { Gunesli, TOTAL as GUNESLI_TOTAL } from "./Gunesli";
import { Bagcilar, TOTAL as BAGCILAR_TOTAL } from "./Bagcilar";
import { BagcilarTeaser, TEASER_TOTAL } from "./BagcilarTeaser";
import { OnurPark, ONUR_TOTAL } from "./OnurPark";
import { Kumburgaz, KUMBURGAZ_TOTAL } from "./Kumburgaz";
import { Batisehir, BATISEHIR_TOTAL } from "./Batisehir";
import { Istova, ISTOVA_TOTAL } from "./Istova";
import { Istova2, ISTOVA2_TOTAL } from "./Istova2";
import { Tarla, TARLA_TOTAL } from "./Tarla";
import { KayaVO, KAYA_A_TOTAL, KayaMusic, KAYA_B_TOTAL } from "./Kaya";
import { Service, SERVICE_TOTAL } from "./Service";
import { Kaya2VO, KAYA2_A_TOTAL, Kaya2Music, KAYA2_B_TOTAL } from "./Kaya2";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition id="Service" component={Service} durationInFrames={SERVICE_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition id="Kaya2VO" component={Kaya2VO} durationInFrames={KAYA2_A_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition id="Kaya2Music" component={Kaya2Music} durationInFrames={KAYA2_B_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition id="KayaVO" component={KayaVO} durationInFrames={KAYA_A_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition id="KayaMusic" component={KayaMusic} durationInFrames={KAYA_B_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition
        id="Tarla"
        component={Tarla}
        durationInFrames={TARLA_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Istova2"
        component={Istova2}
        durationInFrames={ISTOVA2_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Istova"
        component={Istova}
        durationInFrames={ISTOVA_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Batisehir"
        component={Batisehir}
        durationInFrames={BATISEHIR_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Kumburgaz"
        component={Kumburgaz}
        durationInFrames={KUMBURGAZ_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="OnurPark"
        component={OnurPark}
        durationInFrames={ONUR_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BagcilarTeaser"
        component={BagcilarTeaser}
        durationInFrames={TEASER_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Bagcilar"
        component={Bagcilar}
        durationInFrames={BAGCILAR_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Gunesli"
        component={Gunesli}
        durationInFrames={GUNESLI_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dukkan"
        component={Dukkan}
        durationInFrames={DUKKAN_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="EyupSultan"
        component={Eyup}
        durationInFrames={EYUP_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LuksOfis"
        component={LuksOfis}
        durationInFrames={LUKS_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ArnavutkoyIsMerkezi"
        component={Arnavutkoy}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
