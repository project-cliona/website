import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { fontFamily } from "./theme";
import { Background, SceneFade } from "./components/ui";
import { Music } from "./components/Music";
import { SCENE_COMPONENTS } from "./scenes";
import { SCENES } from "./timeline";

export function FeaturesVideo() {
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Background />
      <Music />
      {SCENES.map((s) => {
        const Scene = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.start} durationInFrames={s.frames} name={s.id}>
            <SceneFade frames={s.frames}>
              <Scene scene={s} />
            </SceneFade>
            <Sequence from={s.voStart} layout="none" name={`vo:${s.id}`}>
              <Audio src={staticFile(`vo/${s.id}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}
