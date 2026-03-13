import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { GradientBackground } from "./components/GradientBackground";
import { SceneLayout } from "./components/SceneLayout";
import { nvidiaScript, getSceneStartFrame, getTotalFrames } from "./data/nvidia-script";

const TitleCard: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Sequence durationInFrames={fps * 3}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 16,
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: nvidiaScript.accentColor,
            fontFamily: "'Inter', sans-serif",
            letterSpacing: "4px",
            textTransform: "uppercase",
            opacity: 0.9,
          }}
        >
          The Story of
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 900,
            color: "#ffffff",
            fontFamily: "'Inter', sans-serif",
            textAlign: "center",
            lineHeight: 1.15,
            letterSpacing: "-2px",
            textShadow: `0 0 60px ${nvidiaScript.accentColor}66`,
          }}
        >
          {nvidiaScript.title}
        </div>
        <div
          style={{
            width: 80,
            height: 4,
            backgroundColor: nvidiaScript.accentColor,
            borderRadius: 2,
            marginTop: 16,
          }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

export const NvidiaVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const titleDuration = fps * 3;
  const totalSceneFrames = getTotalFrames(nvidiaScript);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a1a" }}>
      <GradientBackground />

      <Audio
        src={staticFile("audio/voiceover.mp3")}
        volume={1}
      />

      {/* Title card for first 3 seconds */}
      <TitleCard />

      {/* Scenes start after title */}
      {nvidiaScript.scenes.map((scene, i) => {
        const sceneStart = titleDuration + getSceneStartFrame(nvidiaScript, i);
        return (
          <Sequence
            key={i}
            from={sceneStart}
            durationInFrames={scene.durationInFrames}
          >
            <AbsoluteFill>
              <SceneLayout
                text={scene.text}
                accentColor={nvidiaScript.accentColor}
                sceneIndex={i}
                totalScenes={nvidiaScript.scenes.length}
                durationInFrames={scene.durationInFrames}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* End card */}
      <Sequence from={titleDuration + totalSceneFrames} durationInFrames={fps * 3}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: "#ffffff",
              fontFamily: "'Inter', sans-serif",
              textAlign: "center",
            }}
          >
            Follow for more
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: nvidiaScript.accentColor,
              fontFamily: "'Inter', sans-serif",
            }}
          >
            stories like this
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
