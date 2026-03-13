/**
 * TypewriterBlock — text appears character by character in a terminal/code style.
 * Left-aligned with a blinking cursor and a glowing left border.
 */
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

interface Props {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

export const TypewriterBlock: React.FC<Props> = ({
  text,
  accentColor,
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Reveal chars over first 60% of scene duration
  const revealDuration = Math.floor(durationInFrames * 0.6);
  const charsToShow = Math.floor(interpolate(frame, [0, revealDuration], [0, text.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));

  const visibleText = text.slice(0, charsToShow);

  // Cursor blink: every 15 frames
  const cursorVisible = Math.floor(frame / 15) % 2 === 0;

  const containerOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Left border grows down
  const borderHeight = interpolate(frame, [0, 20], [0, 100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const pad = (n: number) => String(n).padStart(2, "0");

  // Slide in from left
  const slideX = interpolate(frame, [0, 18], [-40, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      justifyContent: "center",
      padding: "0 80px",
      opacity: Math.min(containerOpacity, exitOpacity),
    }}>
      {/* Counter */}
      <div style={{
        position: "absolute", top: 72, right: 72,
        fontFamily: "'Inter', sans-serif", fontSize: 26, fontWeight: 700,
        color: accentColor, letterSpacing: "3px",
      }}>
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      {/* Label */}
      <div style={{
        fontFamily: "'Courier New', monospace",
        fontSize: 22,
        color: accentColor,
        letterSpacing: "4px",
        textTransform: "uppercase",
        marginBottom: 24,
        transform: `translateX(${slideX}px)`,
      }}>
        // fact_{pad(sceneIndex + 1)}
      </div>

      {/* Left accent border */}
      <div style={{
        position: "absolute",
        left: 64,
        top: "50%",
        transform: "translateY(-50%)",
        width: 5,
        height: `${borderHeight}%`,
        maxHeight: 240,
        backgroundColor: accentColor,
        borderRadius: 3,
        boxShadow: `0 0 24px ${accentColor}`,
      }} />

      {/* Text */}
      <div style={{
        paddingLeft: 28,
        transform: `translateX(${slideX}px)`,
      }}>
        <span style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 68,
          fontWeight: 800,
          color: "#ffffff",
          lineHeight: 1.3,
          letterSpacing: "-1px",
          textShadow: "0 4px 32px rgba(0,0,0,0.5)",
        }}>
          {visibleText}
        </span>
        {charsToShow < text.length && (
          <span style={{
            display: "inline-block",
            width: 4,
            height: 68,
            backgroundColor: accentColor,
            marginLeft: 4,
            verticalAlign: "middle",
            opacity: cursorVisible ? 1 : 0,
            boxShadow: `0 0 12px ${accentColor}`,
          }} />
        )}
      </div>
    </div>
  );
};
