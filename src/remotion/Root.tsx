import { Composition } from "remotion";
import { DURATION_FRAMES, FPS } from "./constants";
import { PopuliqueProcessVideo } from "./PopuliqueProcessVideo";

export function RemotionRoot() {
  return (
    <Composition
      id="PopuliqueProcess"
      component={PopuliqueProcessVideo}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
}
