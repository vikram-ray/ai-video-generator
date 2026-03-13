import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface SceneCardProps {
  text: string;
  accentColor?: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

export const SceneCard: React.FC<SceneCardProps> = ({
  text,
  accentColor = "#76b900",
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ENTER_DURATION = 18;
  const LINE_DELAY = ENTER_DURATION;
  const LINE_DURATION = 22;
  const EXIT_START = durationInFrames - 12;

  // Text entrance — spring slide up from 40px
  const textY = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.8 },
    from: 48,
    to: 0,
    durationInFrames: ENTER_DURATION + 10,
  });

  const textOpacity = interpolate(frame, [0, ENTER_DURATION], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Exit — slide up and fade out
  const exitOpacity = interpolate(
    frame,
    [EXIT_START, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const exitY = interpolate(
    frame,
    [EXIT_START, durationInFrames],
    [0, -24],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const combinedOpacity = Math.min(textOpacity, exitOpacity);
  const combinedY = textY + exitY;

  // Accent line wipe — width 0 → 100% after text appears
  const lineWidth = interpolate(
    frame,
    [LINE_DELAY, LINE_DELAY + LINE_DURATION],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const lineOpacity = interpolate(
    frame,
    [EXIT_START, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene counter badge — fades in with text
  const badgeOpacity = interpolate(frame, [0, ENTER_DURATION + 6], [0, 0.7], {
    extrapolateRight: "clamp",
  });

  const badgeExitOpacity = interpolate(
    frame,
    [EXIT_START, durationInFrames],
    [0.7, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 72px",
      }}
    >
      {/* Scene counter — top right */}
      <div
        style={{
          position: "absolute",
          top: 72,
          right: 72,
          opacity: Math.min(badgeOpacity, badgeExitOpacity),
          fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "3px",
          color: accentColor,
        }}
      >
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      {/* Main text block */}
      <div
        style={{
          opacity: combinedOpacity,
          transform: `translateY(${combinedY}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          width: "100%",
        }}
      >
        {/* Text */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 1.25,
            letterSpacing: "-1.5px",
            textShadow: "0 4px 32px rgba(0,0,0,0.5)",
          }}
        >
          {text}
        </div>

        {/* Accent line wipe */}
        <div
          style={{
            width: "100%",
            height: 4,
            borderRadius: 2,
            overflow: "hidden",
            opacity: lineOpacity,
          }}
        >
          <div
            style={{
              width: `${lineWidth}%`,
              height: "100%",
              backgroundColor: accentColor,
              borderRadius: 2,
              boxShadow: `0 0 16px ${accentColor}99`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
