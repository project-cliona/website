import { Composition } from "remotion";
import { FeaturesVideo } from "./Video";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./timeline";

export function Root() {
  return (
    <Composition id="Features" component={FeaturesVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  );
}
