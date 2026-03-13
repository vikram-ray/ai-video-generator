/**
 * SplitReveal — text splits in from top and bottom halves meeting in center.
 * A large glowing number fills the background as a watermark.
 */
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface Props {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

export const SplitReveal: React.FC<Props> = ({
  text,
  accentColor,
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = text.split(" ");
  const half = Math.ceil(words.length / 2);
  const topLine = words.slice(0, half).join(" ");
  const bottomLine = words.slice(half).join(" ");

  const topY = spring({ frame, fps, config: { damping: 20, stiffness: 180 }, from: -80, to: 0, durationInFrames: 22 });
  const bottomY = spring({ frame, fps, config: { damping: 20, stiffness: 180 }, from: 80, to: 0, durationInFrames: 22 });
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Watermark number
  const numOpacity = interpolate(frame, [0, 20], [0, 0.06], { extrapolateRight: "clamp" });

  // Accent bar that grows from center outward
  const barScale = interpolate(frame, [15, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {/* Giant watermark number */}
      <div style={{
        position: "absolute",
        fontSize: 600,
        fontWeight: 900,
        fontFamily: "'Inter', sans-serif",
        color: accentColor,
        opacity: numOpacity,
        lineHeight: 1,
        userSelect: "none",
        letterSpacing: "-20px",
      }}>
        {pad(sceneIndex + 1)}
      </div>

      {/* Counter */}
      <div style={{
        position: "absolute", top: 72, right: 72,
        fontFamily: "'Inter', sans-serif", fontSize: 26, fontWeight: 700,
        color: accentColor, letterSpacing: "3px", opacity: Math.min(opacity, exitOpacity),
      }}>
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      {/* Top line */}
      <div style={{
        transform: `translateY(${topY}px)`,
        opacity: Math.min(opacity, exitOpacity),
        fontSize: 76,
        fontWeight: 900,
        fontFamily: "'Inter', sans-serif",
        color: "#fff",
        textAlign: "center",
        lineHeight: 1.2,
        letterSpacing: "-2px",
        padding: "0 64px",
        textShadow: "0 4px 40px rgba(0,0,0,0.6)",
      }}>
        {topLine}
      </div>

      {/* Accent divider */}
      <div style={{
        width: "60%",
        height: 3,
        margin: "20px 0",
        background: accentColor,
        transform: `scaleX(${barScale})`,
        boxShadow: `0 0 20px ${accentColor}`,
        opacity: exitOpacity,
      }} />

      {/* Bottom line */}
      <div style={{
        transform: `translateY(${bottomY}px)`,
        opacity: Math.min(opacity, exitOpacity),
        fontSize: 76,
        fontWeight: 900,
        fontFamily: "'Inter', sans-serif",
        color: "#fff",
        textAlign: "center",
        lineHeight: 1.2,
        letterSpacing: "-2px",
        padding: "0 64px",
        textShadow: "0 4px 40px rgba(0,0,0,0.6)",
      }}>
        {bottomLine}
      </div>
    </div>
  );
};
