import { Composition } from "remotion";
import { NvidiaVideo } from "./Video";
import { nvidiaScript, getTotalFrames } from "./data/nvidia-script";

const FPS = 30;
const TITLE_FRAMES = FPS * 3;
const END_FRAMES = FPS * 3;
const totalFrames = TITLE_FRAMES + getTotalFrames(nvidiaScript) + END_FRAMES;

export const Root: React.FC = () => {
  return (
    <Composition
      id="NvidiaVideo"
      component={NvidiaVideo}
      durationInFrames={totalFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
